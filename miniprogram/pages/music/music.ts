/**
 * 音乐解析页
 * 搜索网易云歌曲 → 解析直链 → 在线播放
 * 数据源：
 *   搜索  https://w.nfq.dpdns.org/_/backend/api/search?query=xx
 *   详情  https://api.qijieya.cn/meting/?server=netease&type=song&id=xx
 *   歌词  https://w.nfq.dpdns.org/_/backend/api/song/lyric?id=xx
 */

const SEARCH_API = 'https://w.nfq.dpdns.org/_/backend/api/search'
const SONG_API = 'https://api.qijieya.cn/meting/'
const LYRIC_API = 'https://w.nfq.dpdns.org/_/backend/api/song/lyric'

interface SongItem {
  id: number
  name: string
  artists: string[]
  album: string
  duration: number
  picId: number
  platform: string
}

interface PlayerState {
  name: string
  artist: string
  pic: string
  url: string
  playing: boolean
  progress: number
  duration: number
  currentTime: number
  lyricLines: string[]
  lyricIndex: number
  saved: boolean
}

interface DownloadedItem {
  name: string
  artist: string
  savedPath: string
}

Page({
  data: {
    keyword: '',
    searching: false,
    songs: [] as SongItem[],
    searched: false,
    loadingSong: false,
    downloading: false,
    downloadedList: [] as DownloadedItem[],
    player: {
      name: '',
      artist: '',
      pic: '',
      url: '',
      playing: false,
      progress: 0,
      duration: 0,
      currentTime: 0,
      lyricLines: [],
      lyricIndex: 0,
      saved: false,
    } as PlayerState,
  },

  audioCtx: null as WechatMiniprogram.InnerAudioContext | null,
  lyricTimer: 0 as number | undefined,

  onLoad() {
    this.loadDownloaded()
  },

  onShow() {
    this.loadDownloaded()
  },

  /** 读取已下载列表（wx.saveFile 持久化） */
  loadDownloaded() {
    try {
      const list = wx.getStorageSync('wq_music_downloads') as DownloadedItem[]
      if (Array.isArray(list)) {
        this.setData({ downloadedList: list })
      }
    } catch {}
  },

  onUnload() {
    this.stopAudio()
  },

  onInput(e: WechatMiniprogram.Input) {
    this.setData({ keyword: e.detail.value })
  },

  onClear() {
    this.setData({ keyword: '', songs: [], searched: false })
  },

  /** 搜索歌曲 */
  async doSearch() {
    const kw = this.data.keyword.trim()
    if (!kw) {
      wx.showToast({ title: '请输入歌名', icon: 'none' })
      return
    }
    this.setData({ searching: true, searched: false })
    try {
      const res = await new Promise<{ songs: SongItem[] }>((resolve, reject) => {
        wx.request({
          url: `${SEARCH_API}?query=${encodeURIComponent(kw)}`,
          method: 'GET',
          timeout: 15000,
          success: (r) => resolve(r.data as { songs: SongItem[] }),
          fail: reject,
        })
      })
      this.setData({ songs: res.songs || [], searched: true })
    } catch {
      wx.showToast({ title: '搜索失败，请重试', icon: 'none' })
    } finally {
      this.setData({ searching: false })
    }
  },

  /** 选择歌曲 → 解析直链并播放 */
  async pickSong(e: WechatMiniprogram.TouchEvent) {
    const id = e.currentTarget.dataset.id as number
    if (!id) return
    this.setData({ loadingSong: true })
    try {
      // 1. 获取播放直链
      const detail = await new Promise<any>((resolve, reject) => {
        wx.request({
          url: `${SONG_API}?server=netease&type=song&id=${id}`,
          method: 'GET',
          timeout: 15000,
          success: (r) => resolve(r.data),
          fail: reject,
        })
      })
      if (!detail || !detail[0] || !detail[0].url) {
        wx.showToast({ title: '该歌曲暂无法播放', icon: 'none' })
        return
      }
      const d = detail[0]
      this.setData({
        'player.name': d.name || '未知歌曲',
        'player.artist': d.artist || '未知艺术家',
        'player.pic': d.pic || '',
        'player.url': d.url,
        'player.duration': 0,
        'player.currentTime': 0,
        'player.progress': 0,
        'player.lyricLines': [],
        'player.lyricIndex': 0,
        'player.saved': false,
      })

      // 2. 拉取歌词
      this.fetchLyric(id)

      // 3. 播放
      this.playAudio(d.url)
    } catch {
      wx.showToast({ title: '解析失败，请重试', icon: 'none' })
    } finally {
      this.setData({ loadingSong: false })
    }
  },

  /** 拉取歌词并解析为行 */
  async fetchLyric(id: number) {
    try {
      const res = await new Promise<{ lyric: string }>((resolve, reject) => {
        wx.request({
          url: `${LYRIC_API}?id=${id}`,
          method: 'GET',
          timeout: 10000,
          success: (r) => resolve(r.data as { lyric: string }),
          fail: reject,
        })
      })
      const raw = res.lyric || ''
      const lines = raw
        .split('\n')
        .map((l: string) => l.trim())
        .filter((l: string) => l.length > 0)
      this.setData({ 'player.lyricLines': lines })
    } catch {
      // 歌词拉取失败不影响播放
    }
  },

  /** 创建/切换 InnerAudioContext 播放 */
  playAudio(url: string) {
    this.stopAudio()
    const ctx = wx.createInnerAudioContext()
    ctx.src = url
    ctx.autoplay = true
    ctx.onPlay(() => {
      this.setData({ 'player.playing': true })
      this.startLyricSync()
    })
    ctx.onPause(() => {
      this.setData({ 'player.playing': false })
    })
    ctx.onStop(() => {
      this.setData({ 'player.playing': false })
      this.stopLyricSync()
    })
    ctx.onEnded(() => {
      this.setData({ 'player.playing': false, 'player.progress': 0, 'player.currentTime': 0 })
      this.stopLyricSync()
    })
    ctx.onTimeUpdate(() => {
      const dur = ctx.duration || 0
      const cur = ctx.currentTime || 0
      this.setData({
        'player.duration': dur,
        'player.currentTime': cur,
        'player.progress': dur > 0 ? (cur / dur) * 100 : 0,
      })
    })
    ctx.onError(() => {
      wx.showToast({ title: '播放失败', icon: 'none' })
      this.setData({ 'player.playing': false })
    })
    this.audioCtx = ctx
  },

  /** 切换播放/暂停 */
  togglePlay() {
    if (!this.audioCtx) return
    if (this.data.player.playing) {
      this.audioCtx.pause()
    } else {
      this.audioCtx.play()
    }
  },

  /** 下载/复制当前歌曲链接：meting 的 type=url 返回空 HTML 跳转页，downloadFile 无法拿到 mp3，改为复制链接 */
  async downloadSong() {
    if (this.data.player.saved) {
      wx.showToast({ title: '已下载过了', icon: 'none' })
      return
    }
    const url = this.data.player.url
    if (!url) {
      wx.showToast({ title: '没有可下载的歌曲', icon: 'none' })
      return
    }
    // meting 的 type=url 是中转页，downloadFile 拿到的是空 HTML。
    // 直接复制链接到剪贴板，用户在浏览器打开即可下载。
    wx.setClipboardData({
      data: url,
      success: () => {
        this.setData({ 'player.saved': true })
        wx.showModal({
          title: '链接已复制',
          content: 'mp3 链接已复制到剪贴板，打开手机浏览器粘贴即可下载。',
          showCancel: false,
          confirmText: '知道了',
        })
      },
      fail: () => {
        wx.showToast({ title: '复制失败', icon: 'none' })
      },
    })
  },

  /** 播放已下载歌曲（离线，用 savedFilePath 直接当 src） */
  playDownloaded(e: WechatMiniprogram.TouchEvent) {
    const path = e.currentTarget.dataset.path as string
    const name = e.currentTarget.dataset.name as string
    const artist = e.currentTarget.dataset.artist as string
    this.stopAudio()
    this.setData({
      'player.name': name,
      'player.artist': artist,
      'player.pic': '',
      'player.url': '',
      'player.playing': false,
      'player.progress': 0,
      'player.duration': 0,
      'player.currentTime': 0,
      'player.lyricLines': [],
      'player.lyricIndex': 0,
      'player.saved': true,
    })
    // 已下载歌曲直接用本地路径播放
    const ctx = wx.createInnerAudioContext()
    ctx.src = path
    ctx.autoplay = true
    ctx.onPlay(() => {
      this.setData({ 'player.playing': true })
    })
    ctx.onPause(() => {
      this.setData({ 'player.playing': false })
    })
    ctx.onStop(() => {
      this.setData({ 'player.playing': false })
    })
    ctx.onEnded(() => {
      this.setData({ 'player.playing': false, 'player.progress': 0, 'player.currentTime': 0 })
    })
    ctx.onTimeUpdate(() => {
      const dur = ctx.duration || 0
      const cur = ctx.currentTime || 0
      this.setData({
        'player.duration': dur,
        'player.currentTime': cur,
        'player.progress': dur > 0 ? (cur / dur) * 100 : 0,
      })
    })
    ctx.onError(() => {
      wx.showToast({ title: '播放失败', icon: 'none' })
      this.setData({ 'player.playing': false })
    })
    this.audioCtx = ctx
  },

  stopAudio() {
    if (this.audioCtx) {
      try {
        this.audioCtx.stop()
        this.audioCtx.destroy()
      } catch {}
      this.audioCtx = null
    }
    this.stopLyricSync()
  },

  /** 歌词滚动同步 */
  startLyricSync() {
    this.stopLyricSync()
    this.lyricTimer = setInterval(() => {
      const lines = this.data.player.lyricLines
      const cur = this.data.player.currentTime
      // 解析每行的时间戳 [mm:ss.xxx]
      let idx = 0
      for (let i = 0; i < lines.length; i++) {
        const m = lines[i].match(/\[(\d+):(\d+)(?:\.(\d+))?\]/)
        if (m) {
          const t = parseInt(m[1]) * 60 + parseInt(m[2]) + (m[3] ? parseInt(m[3]) / 1000 : 0)
          if (cur >= t) {
            idx = i
          } else {
            break
          }
        }
      }
      if (idx !== this.data.player.lyricIndex) {
        this.setData({ 'player.lyricIndex': idx })
      }
    }, 500)
  },

  stopLyricSync() {
    if (this.lyricTimer) {
      clearInterval(this.lyricTimer)
      this.lyricTimer = 0
    }
  },

  onShareAppMessage() {
    return { title: '无情音乐解析', path: 'pages/music/music' }
  },
})
