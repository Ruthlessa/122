/**
 * 内置二次元素材（由 Lolicon API 离线抓取，pixiv 镜像 i.pixiv.re 直链，image 组件不校验域名）
 * 每张 URL 唯一，与现有 BING/LOLI/DMOE/GH 跨源按 url 去重，永不重复。
 */
export interface LoliconSeed {
  id: string
  type: string
  category: string
  title: string
  desc: string
  tags: string[]
  url: string
  width: number
  height: number
  downloads: number
}

export const LOLICON_SEEDS: LoliconSeed[] = [
  { id: 'loli2-1', type: 'avatar', category: '二次元', title: 'Frieren', desc: '来自 Lolicon API，pixiv 精选二次元。', tags: ['二次元', '精选'], url: 'https://i.pixiv.re/img-master/img/2024/06/30/20/14/40/120121653_p0_master1200.jpg', width: 1480, height: 1040, downloads: 520 },
  { id: 'loli2-2', type: 'avatar', category: '二次元', title: 'カリンカリンカリン', desc: '来自 Lolicon API，pixiv 精选二次元。', tags: ['二次元', '精选'], url: 'https://i.pixiv.re/img-master/img/2025/05/15/00/00/24/130411670_p0_master1200.jpg', width: 2888, height: 4384, downloads: 540 },
  { id: 'loli2-3', type: 'avatar', category: '二次元', title: 'マド', desc: '来自 Lolicon API，pixiv 精选二次元。', tags: ['二次元', '精选'], url: 'https://i.pixiv.re/img-master/img/2022/10/23/20/39/07/102175429_p0_master1200.jpg', width: 2300, height: 3971, downloads: 560 },
  { id: 'loli2-4', type: 'avatar', category: '二次元', title: 'アメリア', desc: '来自 Lolicon API，pixiv 精选二次元。', tags: ['二次元', '精选'], url: 'https://i.pixiv.re/img-master/img/2022/01/28/10/46/54/95824648_p0_master1200.jpg', width: 900, height: 1309, downloads: 580 },
  { id: 'loli2-5', type: 'avatar', category: '二次元', title: '是凯尔希', desc: '来自 Lolicon API，pixiv 精选二次元。', tags: ['二次元', '精选'], url: 'https://i.pixiv.re/img-master/img/2025/08/21/00/00/08/134130251_p0_master1200.jpg', width: 2304, height: 1344, downloads: 600 },
  { id: 'loli2-6', type: 'avatar', category: '二次元', title: 'アズールレーンEN版７周年記念イラスト', desc: '来自 Lolicon API，pixiv 精选二次元。', tags: ['二次元', '精选'], url: 'https://i.pixiv.re/img-master/img/2025/08/04/00/00/13/133461068_p0_master1200.jpg', width: 2880, height: 1620, downloads: 620 },
  { id: 'loli2-7', type: 'avatar', category: '二次元', title: 'ハナコ（水着.健全)', desc: '来自 Lolicon API，pixiv 精选二次元。', tags: ['二次元', '精选'], url: 'https://i.pixiv.re/img-master/img/2023/07/25/17/22/39/110226814_p0_master1200.jpg', width: 800, height: 1313, downloads: 640 },
  { id: 'loli2-8', type: 'avatar', category: '二次元', title: 'Muse Dash', desc: '来自 Lolicon API，pixiv 精选二次元。', tags: ['二次元', '精选'], url: 'https://i.pixiv.re/img-master/img/2022/07/28/23/22/36/100063085_p0_master1200.jpg', width: 1920, height: 1080, downloads: 660 },
  { id: 'loli2-9', type: 'avatar', category: '二次元', title: 'ランジェリーフランちゃん', desc: '来自 Lolicon API，pixiv 精选二次元。', tags: ['二次元', '精选'], url: 'https://i.pixiv.re/img-master/img/2022/11/29/00/01/27/103181603_p0_master1200.jpg', width: 848, height: 1200, downloads: 680 },
  { id: 'loli2-10', type: 'avatar', category: '二次元', title: 'Caesar King', desc: '来自 Lolicon API，pixiv 精选二次元。', tags: ['二次元', '精选'], url: 'https://i.pixiv.re/img-master/img/2024/09/26/12/08/01/122781969_p0_master1200.jpg', width: 1800, height: 3224, downloads: 700 },
  { id: 'loli2-11', type: 'avatar', category: '二次元', title: 'ワカモ', desc: '来自 Lolicon API，pixiv 精选二次元。', tags: ['二次元', '精选'], url: 'https://i.pixiv.re/img-master/img/2023/03/26/17/17/31/106578626_p2_master1200.jpg', width: 2535, height: 2075, downloads: 720 },
  { id: 'loli2-12', type: 'avatar', category: '二次元', title: '水おかゆ', desc: '来自 Lolicon API，pixiv 精选二次元。', tags: ['二次元', '精选'], url: 'https://i.pixiv.re/img-master/img/2021/07/20/11/21/55/91369810_p0_master1200.jpg', width: 2413, height: 3935, downloads: 740 },
  { id: 'loli2-13', type: 'avatar', category: '二次元', title: '誘ってくるシオンさん', desc: '来自 Lolicon API，pixiv 精选二次元。', tags: ['二次元', '精选'], url: 'https://i.pixiv.re/img-master/img/2023/12/24/00/01/41/114477982_p0_master1200.jpg', width: 1268, height: 1764, downloads: 760 },
  { id: 'loli2-14', type: 'avatar', category: '二次元', title: 'ハロウィンサキュバス伊吹ちゃん', desc: '来自 Lolicon API，pixiv 精选二次元。', tags: ['二次元', '精选'], url: 'https://i.pixiv.re/img-master/img/2021/10/25/01/05/30/93667107_p0_master1200.jpg', width: 1200, height: 1600, downloads: 780 },
  { id: 'loli2-15', type: 'avatar', category: '二次元', title: 'lio', desc: '来自 Lolicon API，pixiv 精选二次元。', tags: ['二次元', '精选'], url: 'https://i.pixiv.re/img-master/img/2024/07/14/10/43/54/120513768_p0_master1200.jpg', width: 1937, height: 2918, downloads: 800 },
  { id: 'loli2-16', type: 'avatar', category: '二次元', title: '酒呑童子', desc: '来自 Lolicon API，pixiv 精选二次元。', tags: ['二次元', '精选'], url: 'https://i.pixiv.re/img-master/img/2021/12/21/20/24/03/94919694_p0_master1200.jpg', width: 2194, height: 3408, downloads: 820 },
  { id: 'loli2-17', type: 'avatar', category: '二次元', title: 'Honkai The Herta SET 01', desc: '来自 Lolicon API，pixiv 精选二次元。', tags: ['二次元', '精选'], url: 'https://i.pixiv.re/img-master/img/2026/10/17/18/00/21/150955513_p0_master1200.jpg', width: 3400, height: 6000, downloads: 840 },
  { id: 'loli2-18', type: 'avatar', category: '二次元', title: 'おりじなるちゃん', desc: '来自 Lolicon API，pixiv 精选二次元。', tags: ['二次元', '精选'], url: 'https://i.pixiv.re/img-master/img/2018/03/11/22/41/10/67688580_p0_master1200.jpg', width: 2480, height: 3508, downloads: 860 },
  { id: 'loli2-19', type: 'avatar', category: '二次元', title: '陸八魔アル2', desc: '来自 Lolicon API，pixiv 精选二次元。', tags: ['二次元', '精选'], url: 'https://i.pixiv.re/img-master/img/2024/05/29/22/00/15/119164919_p0_master1200.jpg', width: 3104, height: 4837, downloads: 880 },
  { id: 'loli2-20', type: 'avatar', category: '二次元', title: '天城(アズールレーン)', desc: '来自 Lolicon API，pixiv 精选二次元。', tags: ['二次元', '精选'], url: 'https://i.pixiv.re/img-master/img/2023/01/12/18/14/24/104457140_p0_master1200.jpg', width: 1944, height: 1224, downloads: 900 },
]
