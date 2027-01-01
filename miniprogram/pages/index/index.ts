import { getList, getById, WallItem, GH_GALLERY } from '../../services/wall'
import { saveFromCanvas } from '../../utils/save-image'

/** 收起状态下默认显示的张数 */
const COLLAPSED_COUNT = 24
/** 后备图集收起状态下默认显示的张数 */
const GH_COLLAPSED_COUNT = 24

Page({
  data: {
    categories: ['全部', '动漫', '二次元', '精选'] as string[],
    activeCategory: '全部',
    /** 图片列表是否展开（默认 false：只显示前一批；true：全部铺开） */
    listOpen: false,
    keyword: '',
    dateText: '',
    loading: true,
    empty: false,
    canvasReady: false,
    total: 0,
    /** 主图集当前实际渲染的张数 */
    listShown: 0,
    errMap: {} as Record<string, boolean>,
    list: [] as WallItem[],
    /* 开源后备图集（GitHub 源） */
    ghAll: GH_GALLERY as WallItem[],
    ghList: [] as WallItem[],
    ghTotal: GH_GALLERY.length,
    ghErrMap: {} as Record<string, boolean>,
  },

  /** 全部头像全量池（不受分类/搜索影响，切换时直接在内存过滤） */
  pool: [] as WallItem[],
  searchTimer: 0 as number | undefined,
  saveCanvas: null as WechatMiniprogram.Canvas | null,

  onLoad() {
    const now = new Date()
    this.setData({ dateText: `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日` })
    this.loadAll()
  },

  /** 每次回到首页：列表重置为收起态 */
  onShow() {
    if (this.data.listOpen) {
      this.setData({ listOpen: false })
      this.applyFilter()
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
          this.setData({ canvasReady: true })
        }
      })
  },

  onPullDownRefresh() {
    this.loadAll().then(() => wx.stopPullDownRefresh())
  },

  /** 一次性拉取全部头像（pageSize 给足够大，拿全集），后续分类/搜索全在客户端过滤 */
  async loadAll() {
    this.setData({ loading: true })
    try {
      const res = await getList({
        type: 'avatar',
        category: '全部',
        keyword: '',
        page: 1,
        pageSize: 9999,
      })
      this.pool = res.list
      this.applyFilter()
    } catch {
      this.setData({ loading: false })
      wx.showToast({ title: '加载失败，请下拉重试', icon: 'none' })
    }
  },

  /** 按当前分类 + 关键词在全量池里过滤，并按展开/收起状态决定渲染多少张 */
  applyFilter() {
    const cat = this.data.activeCategory
    const kw = this.data.keyword.trim()
    const matched = this.pool.filter((it) => {
      const catOk = cat === '全部' ? true : it.category === cat
      const kwOk = !kw
        ? true
        : it.title.includes(kw) || it.tags.some((t) => t.includes(kw)) || it.category.includes(kw)
      return catOk && kwOk
    })
    // 主图集：收起只取前一批，展开取全部
    const mainList = this.data.listOpen ? matched : matched.slice(0, COLLAPSED_COUNT)
    // 后备图集：收起只取前一批，展开取全部
    const ghList = this.data.listOpen ? this.data.ghAll : this.data.ghAll.slice(0, GH_COLLAPSED_COUNT)
    this.setData({
      list: mainList,
      total: matched.length,
      listShown: mainList.length,
      ghList,
      empty: matched.length === 0,
      loading: false,
    })
  },

  switchCategory(e: WechatMiniprogram.TouchEvent) {
    const cat = e.currentTarget.dataset.cat as string
    if (cat === this.data.activeCategory) {
      return
    }
    this.setData({ activeCategory: cat })
    this.applyFilter()
  },

  /** 展开 / 收起：收起只显示前一批，展开全部铺开 */
  toggleList() {
    this.setData({ listOpen: !this.data.listOpen })
    this.applyFilter()
  },

  onInput(e: WechatMiniprogram.Input) {
    this.setData({ keyword: e.detail.value })
    if (this.searchTimer) {
      clearTimeout(this.searchTimer)
    }
    this.searchTimer = setTimeout(() => this.applyFilter(), 300)
  },

  onConfirm() {
    if (this.searchTimer) {
      clearTimeout(this.searchTimer)
    }
    this.applyFilter()
  },

  onClear() {
    this.setData({ keyword: '' })
    if (this.searchTimer) {
      clearTimeout(this.searchTimer)
    }
    this.applyFilter()
  },

  onImgError(e: WechatMiniprogram.TouchEvent) {
    const id = e.currentTarget.dataset.id as string
    if (id) {
      this.setData({ ['errMap.' + id]: true })
    }
  },

  onGhImgError(e: WechatMiniprogram.TouchEvent) {
    const id = e.currentTarget.dataset.id as string
    if (id) {
      this.setData({ ['ghErrMap.' + id]: true })
    }
  },

  goDetail(e: WechatMiniprogram.TouchEvent) {
    const id = e.currentTarget.dataset.id as string
    if (!id) {
      return
    }
    wx.navigateTo({ url: `/pages/detail/detail?id=${id}&type=avatar` })
  },

  async saveFromCell(e: WechatMiniprogram.TouchEvent) {
    const id = e.currentTarget.dataset.id as string
    if (!this.data.canvasReady || !this.saveCanvas) {
      wx.showToast({ title: '保存功能就绪中，请稍后再试', icon: 'none' })
      return
    }
    let item = this.data.list.find((it) => it.id === id) || this.data.ghList.find((it) => it.id === id)
    if (!item) {
      const full = await getById(id)
      if (!full) {
        wx.showToast({ title: '图片不可用', icon: 'none' })
        return
      }
      item = full
    }
    wx.showLoading({ title: '保存中', mask: true })
    try {
      await saveFromCanvas(this.saveCanvas, item.url, true)
      wx.hideLoading()
      wx.showToast({ title: '已保存到相册', icon: 'success' })
    } catch {
      wx.hideLoading()
    }
  },

  onShareAppMessage() {
    return {
      title: '无情壁纸头像 - 高清头像精选',
      path: 'pages/index/index',
    }
  },
})
