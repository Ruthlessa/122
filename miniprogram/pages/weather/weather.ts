/**
 * 天气页 - 使用 wttr.in 免费 API（无需 key）
 * 默认查询北京，可搜索任意城市
 * 天气描述英文 → 中文 + emoji 映射
 */

const WEATHER_API = 'https://wttr.in'
const CITY_KEY = 'wq_weather_city'

/** 英文天气描述 → { emoji, 中文 } 映射 */
const WEATHER_MAP: Record<string, { emoji: string; zh: string; bg: string }> = {
  'sunny': { emoji: '☀️', zh: '晴', bg: 'bg-sunny' },
  'clear': { emoji: '🌙', zh: '晴夜', bg: 'bg-clear' },
  'partly cloudy': { emoji: '⛅', zh: '多云', bg: 'bg-cloudy' },
  'cloudy': { emoji: '☁️', zh: '阴', bg: 'bg-cloudy' },
  'overcast': { emoji: '☁️', zh: '阴', bg: 'bg-cloudy' },
  'mist': { emoji: '🌫️', zh: '薄雾', bg: 'bg-fog' },
  'fog': { emoji: '🌫️', zh: '雾', bg: 'bg-fog' },
  'smoky haze': { emoji: '🌫️', zh: '霾', bg: 'bg-fog' },
  'haze': { emoji: '🌫️', zh: '霾', bg: 'bg-fog' },
  'light rain': { emoji: '🌦️', zh: '小雨', bg: 'bg-rain' },
  'moderate rain': { emoji: '🌧️', zh: '中雨', bg: 'bg-rain' },
  'heavy rain': { emoji: '🌧️', zh: '大雨', bg: 'bg-rain' },
  'patchy rain': { emoji: '🌦️', zh: '阵雨', bg: 'bg-rain' },
  'light snow': { emoji: '🌨️', zh: '小雪', bg: 'bg-snow' },
  'moderate snow': { emoji: '🌨️', zh: '中雪', bg: 'bg-snow' },
  'heavy snow': { emoji: '❄️', zh: '大雪', bg: 'bg-snow' },
  'sleet': { emoji: '🌨️', zh: '雨夹雪', bg: 'bg-snow' },
  'thunder': { emoji: '⛈️', zh: '雷暴', bg: 'bg-thunder' },
}

/** 把英文天气描述转成 emoji + 中文 + 背景class */
function weatherToEmoji(desc: string): { emoji: string; zh: string; bg: string } {
  const key = desc.toLowerCase().trim()
  for (const k in WEATHER_MAP) {
    if (key.includes(k)) return WEATHER_MAP[k]
  }
  // 模糊匹配
  if (key.includes('rain')) return { emoji: '🌧️', zh: '雨', bg: 'bg-rain' }
  if (key.includes('snow')) return { emoji: '🌨️', zh: '雪', bg: 'bg-snow' }
  if (key.includes('cloud')) return { emoji: '☁️', zh: '多云', bg: 'bg-cloudy' }
  if (key.includes('sun') || key.includes('clear')) return { emoji: '☀️', zh: '晴', bg: 'bg-sunny' }
  return { emoji: '🌡️', zh: desc, bg: 'bg-default' }
}

Page({
  data: {
    city: '北京',
    loading: false,
    error: false,
    /** 当前天气 */
    tempC: '--',
    feelsLike: '--',
    humidity: '--',
    desc: '--',
    weatherEmoji: '🌡️',
    windSpeed: '--',
    pressure: '--',
    visibility: '--',
    uvIndex: '--',
    /** 地区名 */
    areaName: '',
    /** 背景class */
    weatherBg: 'bg-default',
    /** 未来 3 天 */
    forecast: [] as { date: string; dateLabel: string; maxC: string; minC: string; desc: string; emoji: string }[],
  },

  onLoad() {
    // 读取记忆的城市
    const savedCity = wx.getStorageSync(CITY_KEY) || '北京'
    this.setData({ city: savedCity })
    this.fetchWeather(savedCity)
  },

  onInput(e: WechatMiniprogram.Input) {
    this.setData({ city: e.detail.value })
  },

  onSearch() {
    const city = this.data.city.trim()
    if (!city) return
    this.fetchWeather(city)
  },

  async fetchWeather(city: string) {
    this.setData({ loading: true, error: false })
    try {
      const res = await new Promise<any>((resolve, reject) => {
        wx.request({
          url: `${WEATHER_API}/${encodeURIComponent(city)}?format=j1`,
          method: 'GET',
          timeout: 15000,
          success: (r) => resolve(r.data),
          fail: reject,
        })
      })
      const cur = res.current_condition && res.current_condition[0]
      if (!cur) throw new Error('no data')

      // 天气描述 → emoji + 中文
      const rawDesc = (cur.weatherDesc && cur.weatherDesc[0] && cur.weatherDesc[0].value) || ''
      const w = weatherToEmoji(rawDesc)

      // 地区名
      const area = res.nearest_area && res.nearest_area[0]
      const areaName = (area && area.areaName && area.areaName[0] && area.areaName[0].value) || city

      // 未来 3 天预报
      const today = new Date().toISOString().slice(0, 10)
      const forecast = (res.weather || []).slice(0, 3).map((wData: any, i: number) => {
        const dateStr = wData.date || ''
        const rawF = (wData.hourly && wData.hourly[4] && wData.hourly[4].weatherDesc && wData.hourly[4].weatherDesc[0] && wData.hourly[4].weatherDesc[0].value) || ''
        const fw = weatherToEmoji(rawF)
        let label = dateStr.slice(5) // MM-DD
        if (dateStr === today) label = '今天'
        else if (i === 1) label = '明天'
        else if (i === 2) label = '后天'
        return {
          date: dateStr,
          dateLabel: label,
          maxC: wData.maxtempC || '--',
          minC: wData.mintempC || '--',
          desc: fw.zh,
          emoji: fw.emoji,
        }
      })

      this.setData({
        tempC: cur.temp_C || '--',
        feelsLike: cur.FeelsLikeC || '--',
        humidity: cur.humidity || '--',
        desc: w.zh,
        weatherEmoji: w.emoji,
        windSpeed: cur.windspeedKmph || '--',
        pressure: cur.pressure || '--',
        visibility: cur.visibility || '--',
        uvIndex: cur.uvIndex || '--',
        areaName,
        forecast,
        weatherBg: w.bg,
        loading: false,
      })
      // 记忆城市
      wx.setStorageSync(CITY_KEY, city)
    } catch {
      this.setData({ loading: false, error: true })
      wx.showToast({ title: '天气获取失败', icon: 'none' })
    }
  },
})
