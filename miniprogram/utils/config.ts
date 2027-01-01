/**
 * 「无情壁纸头像」小程序全局配置（纯前端 · 零新增域名）
 *
 * 实现方式：
 *  1. 素材元数据内置在 utils/data.ts（公开 API 的元数据快照，图片地址为外链 URL）
 *  2. 图片展示用 <image> 组件直接加载外链图片 —— image 不校验服务器域名
 *  3. 保存相册用 canvas 2d 绘制后转临时文件再保存 —— 不经过 downloadFile 白名单
 *
 * 因此无需新增任何 request / uploadFile / downloadFile 合法域名；
 * 后台现有已备案域名原样保留即可。
 */

/** 分页大小 */
export const PAGE_SIZE = 8

/** 保存相册时提示用户开启授权的文案 */
export const ALBUM_AUTH_TIP =
  '「无情壁纸头像」需要相册权限才能把壁纸/头像保存到你的手机，请在设置中开启'
