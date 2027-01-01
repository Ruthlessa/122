import { ALBUM_AUTH_TIP } from './config'

type Canvas2D = WechatMiniprogram.Canvas

interface CanvasImage {
  src: string
  width: number
  height: number
  onload: (() => void) | null
  onerror: (() => void) | null
}

/**
 * 用 canvas 2d 绘制图片后保存到相册（不依赖 downloadFile 白名单）。
 * @param canvas 页面中 type="2d" 的隐藏画布节点
 * @param src 图片地址（外链或包内路径均可，canvas.createImage 不校验服务器域名）
 * @param square true 时居中裁切成正方形（头像），false 保存原比例
 */
export function saveFromCanvas(canvas: Canvas2D, src: string, square: boolean): Promise<void> {
  return new Promise((resolve, reject) => {
    const ctx = canvas.getContext('2d') as unknown as {
      drawImage: (img: CanvasImage, sx: number, sy: number, sw: number, sh: number, dx: number, dy: number, dw: number, dh: number) => void
    }
    const img = canvas.createImage() as unknown as CanvasImage

    img.onload = () => {
      const iw = img.width || 1080
      const ih = img.height || 1080
      let cw = iw
      let ch = ih
      let sx = 0
      let sy = 0
      let sw = iw
      let sh = ih
      if (square) {
        const s = Math.min(iw, ih)
        cw = s
        ch = s
        sx = (iw - s) / 2
        sy = (ih - s) / 2
        sw = s
        sh = s
      }
      canvas.width = cw
      canvas.height = ch
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch)
      wx.canvasToTempFilePath({
        canvas,
        success: (res) => {
          wx.saveImageToPhotosAlbum({
            filePath: res.tempFilePath,
            success: () => resolve(),
            fail: (err) => handleAlbumAuthFail(err, resolve, reject),
          })
        },
        fail: () => reject(new Error('生成图片失败')),
      })
    }

    img.onerror = () => reject(new Error('图片加载失败'))
    img.src = src
  })
}

/** 保存相册失败：授权被拒时引导用户去设置页开启，否则提示失败 */
function handleAlbumAuthFail(
  err: WechatMiniprogram.GeneralCallbackResult,
  resolve: () => void,
  reject: (reason?: unknown) => void,
) {
  const msg = err.errMsg || ''
  if (msg.includes('auth deny') || msg.includes('authorize')) {
    wx.showModal({
      title: '需要相册权限',
      content: ALBUM_AUTH_TIP,
      confirmText: '去设置',
      success: (res) => {
        if (res.confirm) {
          wx.openSetting({
            success: () => reject(new Error('请在设置中开启相册权限')),
          })
        } else {
          reject(new Error('用户取消授权'))
        }
      },
    })
    return
  }
  wx.showToast({ title: '保存失败，请重试', icon: 'none' })
  reject(err)
}
