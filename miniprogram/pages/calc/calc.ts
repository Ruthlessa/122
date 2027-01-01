/**
 * 高级计算器 - 纯前端本地运算
 * 基础：加减乘除、百分号、正负号、清除、退格、小数点
 * 高级：sin/cos/tan/log/ln/√/x²/π/e/x^y/1/x
 */

Page({
  data: {
    display: '0',
    buffer: '',
    prevNum: '',
    operator: '',
    justCalculated: false,
    /** 高级面板是否展开 */
    advanced: false,
  },

  /** 切换高级面板 */
  toggleAdvanced() {
    this.setData({ advanced: !this.data.advanced })
  },

  /** 输入数字或小数点 */
  onDigit(e: WechatMiniprogram.TouchEvent) {
    const d = e.currentTarget.dataset.d as string
    const { buffer, justCalculated } = this.data
    if (justCalculated) {
      this.setData({
        display: d,
        buffer: d,
        justCalculated: false,
        operator: '',
        prevNum: '',
      })
      return
    }
    if (d === '.' && buffer.includes('.')) return
    if (d === '0' && buffer === '0') return
    const newBuf = buffer === '0' && d !== '.' ? d : buffer + d
    this.setData({ buffer: newBuf, display: newBuf })
  },

  /** 输入运算符 */
  onOperator(e: WechatMiniprogram.TouchEvent) {
    const op = e.currentTarget.dataset.op as string
    const { buffer, prevNum, operator } = this.data
    if (operator && buffer !== '') {
      const result = this.calc(parseFloat(prevNum), parseFloat(buffer), operator)
      this.setData({
        buffer: String(result),
        prevNum: String(result),
        display: String(result) + op,
        operator: op,
        justCalculated: false,
      })
      return
    }
    this.setData({
      prevNum: buffer,
      buffer: '',
      operator: op,
      display: buffer + op,
    })
  },

  /** 按等号 */
  onEqual() {
    const { buffer, prevNum, operator } = this.data
    if (!operator || buffer === '') return
    const result = this.calc(parseFloat(prevNum), parseFloat(buffer), operator)
    this.setData({
      display: `${prevNum}${operator}${buffer}=${result}`,
      buffer: String(result),
      prevNum: '',
      operator: '',
      justCalculated: true,
    })
  },

  /** 清除全部 */
  onClear() {
    this.setData({ display: '0', buffer: '', prevNum: '', operator: '', justCalculated: false })
  },

  /** 退格 */
  onBackspace() {
    const { buffer, justCalculated } = this.data
    if (justCalculated) { this.onClear(); return }
    const newBuf = buffer.slice(0, -1) || '0'
    this.setData({ buffer: newBuf, display: newBuf })
  },

  /** 正负号 */
  onNegate() {
    const { buffer } = this.data
    if (!buffer || buffer === '0') return
    const newBuf = buffer.startsWith('-') ? buffer.slice(1) : '-' + buffer
    this.setData({ buffer: newBuf, display: newBuf })
  },

  /** 百分号 */
  onPercent() {
    const { buffer } = this.data
    if (!buffer) return
    const result = parseFloat(buffer) / 100
    this.setData({ buffer: String(result), display: String(result) })
  },

  /** 高级单目运算：sin/cos/tan/log/ln/sqrt/square/inverse */
  onAdvanced(e: WechatMiniprogram.TouchEvent) {
    const fn = e.currentTarget.dataset.fn as string
    const { buffer } = this.data
    const val = parseFloat(buffer || '0')
    let result = val
    switch (fn) {
      case 'sin': result = Math.sin(val * Math.PI / 180); break
      case 'cos': result = Math.cos(val * Math.PI / 180); break
      case 'tan': result = Math.tan(val * Math.PI / 180); break
      case 'log': result = Math.log10(val); break
      case 'ln': result = Math.log(val); break
      case 'sqrt': result = Math.sqrt(val); break
      case 'square': result = val * val; break
      case 'inverse': result = val === 0 ? 0 : 1 / val; break
    }
    // 处理 NaN / Infinity
    if (isNaN(result) || !isFinite(result)) result = 0
    this.setData({
      buffer: String(result),
      display: String(result),
      justCalculated: true,
    })
  },

  /** 插入常数 π / e */
  onConst(e: WechatMiniprogram.TouchEvent) {
    const c = e.currentTarget.dataset.c as string
    const val = c === 'pi' ? Math.PI : Math.E
    this.setData({ buffer: String(val), display: String(val), justCalculated: false })
  },

  /** 核心计算 */
  calc(a: number, b: number, op: string): number {
    switch (op) {
      case '+': return a + b
      case '-': return a - b
      case '×': return a * b
      case '÷': return b === 0 ? 0 : a / b
      case '^': return Math.pow(a, b)
      default: return b
    }
  },
})
