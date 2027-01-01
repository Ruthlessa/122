import { getById, getList, WallItem, WallType } from '../../services/wall'
import { saveFromCanvas } from '../../utils/save-image'

/** 收藏本地缓存 key */
const FAV_KEY = 'wq_favs'

Page({
  data: {
    item: null as WallItem | null,
    recommend: [] as WallItem[],
    ready: false,
    /** 保存形状：壁纸原比例，头像居中方形裁切 */
    saveMode: 'wallpaper' as WallType,
    /** 是否已收藏 */
    fav: false,
    /** 内置素材标记（用于展示宽×高） */
    builtin: false,
  },

  itemId: '',
  current: null as WallItem | null,
  saveCanvas: null as WechatMiniprogram.Canvas | null,

  async onLoad(query: Record<string, string | undefined>) {
    this.itemId = query.id || ''
    if (!this.itemId) {
      wx.showToast({ title: '参数错误', icon: 'none' })
      return
    }
    this.setData({ saveMode: query.type === 'avatar' ? 'avatar' : 'wallpaper', fav: false })

    try {
      const item = await getById(this.itemId)
      if (!item) {
        wx.showToast({ title: '内容不存在', icon: 'none' })
        return
      }
      this.current = item
      const favs = wx.getStorageSync(FAV_KEY) || {}
      this.setData({ item, ready: true, fav: !!favs[item.id], builtin: true })
      this.loadRecommend()
    } catch {
      wx.showToast({ title: '加载失败，请重试', icon: 'none' })
    }
  },

  onReady() {
    wx.createSelectorQuery()
      .in(this)
      .select('#saveCanvas')
      .fields({ node: true, size: true })
      .exec((res) => {
        if (res && res[0] && res[0].node) {
          this.saveCanvas = res[0].node as WechatMiniprogram.Canvas
        }
      })
  },

  /** 大图加载失败提示（github 图源偶发不可用时给出明确反馈） */
  onHeroImgError() {
    wx.showToast({ title: '图片加载失败，请重试', icon: 'none' })
  },

  /** 收藏 / 取消收藏 */
  onToggleFav() {
    const cur = this.current
    if (!cur) {
      return
    }
    if (this.data.fav) {
      this.unfav(cur.id)
    } else {
      this.fav(cur)
    }
  },

  fav(item: WallItem) {
    const favs = wx.getStorageSync(FAV_KEY) || {}
    favs[item.id] = item
    wx.setStorageSync(FAV_KEY, favs)
    this.setData({ fav: true })
    wx.showToast({ title: '收藏成功', icon: 'success' })
  },

  unfav(id: string) {
    const favs = wx.getStorageSync(FAV_KEY) || {}
    if (favs[id]) {
      delete favs[id]
      wx.setStorageSync(FAV_KEY, favs)
    }
    this.setData({ fav: false })
    wx.showToast({ title: '已取消收藏', icon: 'none' })
  },

  /** 加载同类推荐：同类型 + 同分类（同分类为确定性内置图，可继续收藏） */
  async loadRecommend() {
    const cur = this.current
    if (!cur) {
      return
    }
    try {
      const res = await getList({
        type: this.data.saveMode,
        category: cur.category,
        keyword: '',
        page: 1,
        pageSize: 12,
      })
      this.setData({ recommend: res.list.filter((it) => it.id !== cur.id) })
    } catch {
      // 推荐加载失败不影响主内容展示
    }
  },

  /** 点击大图：全屏预览（支持左右滑动） */
  onHeroTap() {
    const cur = this.current
    if (!cur) {
      return
    }
    const urls = [cur.url, ...this.data.recommend.map((r) => r.url)]
    wx.previewImage({ current: cur.url, urls })
  },

  /** 点击推荐图：切换当前查看对象（内置图，可收藏） */
  onPickRec(e: WechatMiniprogram.TouchEvent) {
    const id = e.currentTarget.dataset.id as string
    const next = this.data.recommend.find((it) => it.id === id)
    if (!next) {
      return
    }
    this.current = next
    const favs = wx.getStorageSync(FAV_KEY) || {}
    this.setData({ item: next, fav: !!favs[next.id], builtin: true })
    this.loadRecommend()
  },

  async onSave() {
    const cur = this.current
    if (!cur) {
      return
    }
    if (!this.saveCanvas) {
      wx.showToast({ title: '保存功能就绪中，请稍后再试', icon: 'none' })
      return
    }
    wx.showLoading({ title: '保存中', mask: true })
    try {
      await saveFromCanvas(this.saveCanvas, cur.url, this.data.saveMode === 'avatar')
      wx.hideLoading()
      wx.showToast({ title: '已保存到相册', icon: 'success' })
    } catch {
      wx.hideLoading()
      // 授权拒绝时内部已弹窗引导，其余失败已 toast 提示
    }
  },

  onShareAppMessage() {
    return {
      title: this.current ? this.current.title : '无情壁纸头像',
      path: `pages/detail/detail?id=${this.itemId}&type=${this.data.saveMode}`,
    }
  },
})
