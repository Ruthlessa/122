import { WALL_SEEDS } from '../utils/data'
import { ANIME_SEEDS } from '../utils/anime'
import { LOLICON_SEEDS } from '../utils/lolicon'
import { GH_REL } from '../utils/github'
import { PAGE_SIZE } from '../utils/config'

export type WallType = 'wallpaper' | 'avatar'

export interface WallItem {
  id: string
  /** 素材类型（壁纸 / 头像） */
  type: WallType
  /** 分类名 */
  category: string
  title: string
  desc: string
  tags: string[]
  /** 图片外链地址 */
  url: string
  /** 缩略图地址 */
  thumb: string
  width: number
  height: number
  downloads: number
  /** 候选备用节点（同一图片的其它 CDN 直链，加载失败时自动切换重试） */
  alt?: string[]
}

export interface ListResult {
  list: WallItem[]
  hasMore: boolean
  /** 当前筛选条件下的素材总数 */
  total: number
}

export interface ListQuery {
  type: WallType
  /** 分类名，传「全部」表示不过滤 */
  category: string
  keyword: string
  page: number
  pageSize?: number
}

export const TYPE_TABS: { key: WallType; label: string }[] = [
  { key: 'wallpaper', label: '壁纸' },
  { key: 'avatar', label: '头像' },
]

/** 分类集合（与内置素材分类保持一致，每个分类都有数据） */
export const CATEGORY_MAP: Record<WallType, string[]> = {
  wallpaper: ['全部', '精选', '风景', '动物', '建筑', '星空'],
  avatar: ['全部', '精选', '动漫', '二次元'],
}

/** jsdelivr 镜像直链集群（GitHub Ruthlessa/1@main/images1，主节点 + 备用节点同一相对路径） */
const GITHUB_PATH = '/gh/Ruthlessa/1@main/images1'
const GH_HOSTS: string[] = [
  'https://cdn.jsdelivr.net',
  'https://fastly.jsdelivr.net',
  'https://testingcf.jsdelivr.net',
]

/** 构造 GitHub 图：主链 + 备用节点 */
function ghSrc(rel: string): { url: string; thumb: string; alt: string[] } {
  const urls = GH_HOSTS.map((h) => `${h}${GITHUB_PATH}/${rel}`)
  return {
    url: urls[0],
    thumb: urls[0],
    alt: urls.slice(1),
  }
}

/** 必应壁纸（风景 / 动物 / 建筑 / 星空） */
const BING: WallItem[] = WALL_SEEDS.filter((s) => s.type === 'wallpaper').map((s) => ({
  ...s,
  type: 'wallpaper' as WallType,
  thumb: s.url,
}))

/** LoliAPI 动漫头像 */
const LOLI: WallItem[] = WALL_SEEDS.filter((s) => s.type === 'avatar').map((s) => ({
  ...s,
  type: 'avatar' as WallType,
  thumb: s.url,
}))

/** dmoe.cc 二次元素材 */
const DMOE: WallItem[] = ANIME_SEEDS.map((s) => ({
  ...s,
  type: 'avatar' as WallType,
  thumb: s.url,
}))

/** Lolicon API / pixiv 镜像二次元素材（新增源） */
const L2: WallItem[] = LOLICON_SEEDS.map((s) => ({
  ...s,
  type: 'avatar' as WallType,
  thumb: s.url,
}))

/** GitHub 大图源：壁纸形态（原比例展示/保存） */
const GH_WALL: WallItem[] = GH_REL.map((p, i) => {
  const src = ghSrc(p)
  return {
    id: 'ghw-' + i,
    type: 'wallpaper' as WallType,
    category: '精选',
    title: '精选壁纸 ' + (i + 1),
    desc: '来自开源图集 Ruthlessa/1，jsdelivr 集群直链，失败自动换节点重试。',
    tags: ['精选', '高清'],
    url: src.url,
    thumb: src.thumb,
    alt: src.alt,
    width: 1080,
    height: 1920,
    downloads: 1000 + ((i * 131) % 9000),
  }
})

/** 壁纸 / 头像 各自全集（每张 URL 唯一，永不重复；跨壁纸/头像不共用同一批图） */
const WALLS_ALL = [...BING, ...GH_WALL]
/** 头像全集：跨源（LoliAPI + dmoe + Lolicon/pixiv）按 URL 去重，绝不重复 */
const AVATARS_ALL = uniqueByUrl([...LOLI, ...DMOE, ...L2])
const SEEDS = [...WALLS_ALL, ...AVATARS_ALL]

/** 按 url 去重（跨实例保唯一） */
function uniqueByUrl(list: WallItem[]): WallItem[] {
  const seen = new Set<string>()
  const out: WallItem[] = []
  for (const it of list) {
    if (seen.has(it.url)) {
      continue
    }
    seen.add(it.url)
    out.push(it)
  }
  return out
}

/** API 主源图库（发现主区）：必应 + LoliAPI + dmoe，均唯一直链、稳定可用、可收藏可保存 */
export const API_GALLERY: WallItem[] = uniqueByUrl([...BING, ...LOLI, ...DMOE])

/** 开源后备图集（GitHub 源）：748 张唯一直链；网络波动偶发加载失败，列表已用失败占位兜底 */
export const GH_GALLERY: WallItem[] = GH_WALL

/** 最近一次查询的原始结果缓存（供详情页反查） */
let cache: WallItem[] = []

export function getCachedList(): WallItem[] {
  return cache
}

/** 客户端过滤：分类 + 关键词（标题 / 标签 / 分类） */
function clientFilter(list: WallItem[], query: ListQuery): WallItem[] {
  const keyword = query.keyword.trim()
  return list.filter((it) => {
    const catOk = query.category === '全部' ? true : it.category === query.category
    const kwOk = !keyword
      ? true
      : it.title.includes(keyword) || it.tags.some((t) => t.includes(keyword)) || it.category.includes(keyword)
    return catOk && kwOk
  })
}

/** 获取列表：各自全集客户端过滤 + 分页（不重复、无上限，直到全集加载完） */
export async function getList(query: ListQuery): Promise<ListResult> {
  const pageSize = query.pageSize || PAGE_SIZE
  const typeList = query.type === 'wallpaper' ? WALLS_ALL : AVATARS_ALL
  const filtered = clientFilter(typeList, query)

  cache = filtered
  const start = (query.page - 1) * pageSize
  const slice = filtered.slice(start, start + pageSize)
  return { list: slice, hasMore: start + pageSize < filtered.length, total: filtered.length }
}

/** 获取详情：从内置全库按 id 查找；兼容旧版 gh-N 头像收藏（映射回 GH_WALL 并以头像形态返回） */
export async function getById(id: string): Promise<WallItem | null> {
  const hit = SEEDS.find((it) => it.id === id)
  if (hit) {
    return hit
  }
  // 旧头像收藏 id 形如 gha-12，对应 GH_WALL 同下标 ghw-12
  if (id.startsWith('gha-')) {
    const idx = Number(id.slice(4))
    const wall = GH_WALL[idx]
    if (wall) {
      return { ...wall, id, type: 'avatar' as WallType, height: wall.width }
    }
  }
  return null
}
