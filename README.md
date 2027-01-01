# 无情壁纸头像（小程序）

> 纯前端微信小程序：高清壁纸 / 二次元头像 / 音乐解析 / 计算器 / 天气，零服务器、零域名配置，一键保存到相册。

## 技术栈

- 微信小程序（TypeScript + SCSS + Skyline / glass-easel）
- 图片直链加载：`<image>` 组件不校验服务器域名
- 保存相册：Canvas 2D 绘制 → 临时文件 → `wx.saveImageToPhotosAlbum`（不走 downloadFile 白名单）
- 收藏 / 用户信息 / 记忆城市：本地 `wx.getStorageSync`

## 页面结构

| 页面 | 路径 | 说明 |
| --- | --- | --- |
| 首页 | `pages/index/index` | 头像网格（主图集 + 开源后备图集），分类 / 搜索 / 展开收起 |
| 详情 | `pages/detail/detail` | 大图预览、收藏、保存到相册、同类推荐 |
| 音乐 | `pages/music/music` | 网易云歌曲搜索 → 解析直链 → 在线播放 + 歌词 |
| 计算器 | `pages/calc/calc` | 基础四则运算 + 高级面板（sin/cos/tan/log/ln/√/x²/1/x/π/e/x^y） |
| 天气 | `pages/weather/weather` | wttr.in 免费 API，当前天气 + 未来 3 天，动态背景 |
| 我的 | `pages/mine/mine` | 头像 / 昵称设置、收藏管理、关于 |

## 数据源

- **必应每日壁纸**：[miniprogram/utils/data.ts](miniprogram/utils/data.ts)（`WALL_SEEDS`）
- **LoliAPI / dmoe / Lolicon（pixiv）**：[miniprogram/utils/data.ts](miniprogram/utils/data.ts)、[miniprogram/utils/anime.ts](miniprogram/utils/anime.ts)、[miniprogram/utils/lolicon.ts](miniprogram/utils/lolicon.ts)
- **开源后备图集（jsdelivr 镜像集群）**：[miniprogram/utils/github.ts](miniprogram/utils/github.ts)（`GH_REL`）
- **音乐搜索 / 直链 / 歌词**：网易云第三方解析 API（见 [miniprogram/pages/music/music.ts](miniprogram/pages/music/music.ts) 顶部注释）
- **天气**：[wttr.in](https://wttr.in)（`?format=j1`）

## 本地开发

1. 微信开发者工具 → 导入本目录
2. `miniprogramRoot` 已指向 `miniprogram/`，appid：`wx7741388867a759bd`
3. TypeScript / Sass 由开发者工具内置编译插件处理

```bash
# 类型检查（可选）
npx tsc --noEmit -p tsconfig.json
```

## 目录速览

```
miniprogram/
├── app.ts / app.json / app.scss        # 全局入口、tabBar、主题
├── pages/                             # 6 个页面（index/detail/music/calc/weather/mine）
├── components/navigation-bar/          # 自定义导航栏（标题 + 返回）
├── services/wall.ts                    # 壁纸/头像数据源聚合 + 客户端过滤
└── utils/
    ├── data.ts                        # 必应 + LoliAPI 内置元数据
    ├── anime.ts / lolicon.ts          # dmoe / pixiv 二次元素材
    ├── github.ts                      # jsdelivr 镜像图集清单
    ├── save-image.ts                  # Canvas 保存到相册
    ├── config.ts / util.ts             # 常量与工具
```

## 版本

- **v1.0.0**：首个可用版本，5 个 tab + 详情页，壁纸 / 头像 / 音乐 / 计算器 / 天气全打通。
