import { WallItem } from '../../services/wall'

const FAV_KEY = 'wq_favs'
const USER_KEY = 'wq_user'

interface UserInfo {
  avatar: string
  nick: string
}

Page({
  data: {
    user: { avatar: '', nick: '' } as UserInfo,
    favs: [] as WallItem[],
  },

  onShow() {
    this.loadUser()
    this.loadFavs()
  },

  loadUser() {
    const u = (wx.getStorageSync(USER_KEY) || {}) as UserInfo
    this.setData({ user: { avatar: u.avatar || '', nick: u.nick || '' } })
  },

  loadFavs() {
    const favs = (wx.getStorageSync(FAV_KEY) || {}) as Record<string, WallItem>
    this.setData({ favs: Object.values(favs) as WallItem[] })
  },

  onChooseAvatar(e: WechatMiniprogram.TouchEvent) {
    const avatar = (e.detail as { avatarUrl: string }).avatarUrl
    const nick = this.data.user.nick
    this.setData({ 'user.avatar': avatar })
    wx.setStorageSync(USER_KEY, { avatar, nick })
  },

  onNickInput(e: WechatMiniprogram.Input) {
    const nick = e.detail.value
    const avatar = this.data.user.avatar
    this.setData({ 'user.nick': nick })
    wx.setStorageSync(USER_KEY, { avatar, nick })
  },

  goDetail(e: WechatMiniprogram.TouchEvent) {
    const id = e.currentTarget.dataset.id as string
    const item = this.data.favs.find((it) => it.id === id)
    wx.navigateTo({ url: `/pages/detail/detail?id=${id}&type=${item ? item.type : 'avatar'}` })
  },

  removeFav(e: WechatMiniprogram.TouchEvent) {
    const id = e.currentTarget.dataset.id as string
    const favs = (wx.getStorageSync(FAV_KEY) || {}) as Record<string, WallItem>
    if (favs[id]) {
      delete favs[id]
      wx.setStorageSync(FAV_KEY, favs)
      this.loadFavs()
      wx.showToast({ title: '已取消收藏', icon: 'none' })
    }
  },

  clearFavs() {
    wx.showModal({
      title: '清空收藏',
      content: '确定要清空全部收藏吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync(FAV_KEY)
          this.loadFavs()
          wx.showToast({ title: '已清空', icon: 'none' })
        }
      },
    })
  },

  onAbout() {
    wx.showModal({
      title: '关于「无情壁纸头像」',
      content:
        '纯前端壁纸/头像小程序：必应高清壁纸 + 二次元精选图库 + 随机无限刷，一键保存相册。零服务器、零域名配置。v1.0.0',
      showCancel: false,
    })
  },

  onShareAppMessage() {
    return {
      title: '无情壁纸头像 - 壁纸头像精选',
      path: 'pages/mine/mine',
    }
  },
})
