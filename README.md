# LinkCraft 直连工坊

面向校园创作者的 AI 创作需求撮合平台：需求方与设计师直接对接，去中间商、价格透明、直接成交。

## 参赛信息

- 赛事：TRAE AI 全国大学生创造力大赛
- 赛道：赛道二 · 校园生活

## 技术栈

| 层次 | 选型 |
| --- | --- |
| 构建工具 | Vite 5 |
| 视图层 | React 18 + TypeScript 5 |
| 路由 | React Router 6 |
| 样式 | Tailwind CSS v3.4（语义 token：navy / gold / slate / surface） |
| 图标 | lucide-react（本地打包，无外链） |
| 数据 | localStorage 本地持久化，零后端、零联网请求 |

设计方向为「深海军蓝 + 克制金」的高级质感：所有色值集中在 `src/index.css` 的 `:root` CSS 变量，`tailwind.config.js` 只做语义映射，组件内不出现硬编码色值，改主题只需改一处。

## 十二大需求分类与报价

报价规则：建议报价中位价 = 子模块起步价 × 复杂度系数 × 加急系数，展示区间为中位价的 0.9 ~ 1.3 倍。

- 复杂度系数：简单 1.0 / 中等 1.5 / 复杂 2.0
- 加急系数：距截止 3 天以上 1.0 / 1 ~ 3 天 1.5 / 不足 24 小时 2.0

| 分类 | 主要子模块 | 起步价 |
| --- | --- | --- |
| PPT/演示 | AI 生成 PPT、PPT 美化排版、定制高端演示 | 99 元 |
| 视频剪辑 | 短视频剪辑、Vlog 精剪、宣传片混剪后期、字幕特效 | 99 元 |
| AIGC 创作 | AI 绘画插画、AI 视频生成、AI 数字人、AI 配音、AI 音乐、AI 文案脚本 | 79 元 |
| 平面设计 | Logo 海报、UI 界面设计、电商视觉、表情包设计 | 199 元 |
| 3D 建模 | 产品建模、场景角色建模、3D 打印模型 | 199 元 |
| 工程设计 | CAD 制图、机械结构设计、电气建筑图纸 | 299 元 |
| 动画制作 | MG 动画、二维动画、动态图形设计 | 399 元 |
| 摄影修图 | 人像精修、产品摄影、证件照美化 | 29 元 |
| 配音音频 | 配音录制、音频剪辑、BGM 制作 | 99 元 |
| 网页开发 | 落地页制作、小程序开发、H5 页面 | 399 元 |
| 文档数据 | 论文排版、数据分析可视化 | 99 元 |
| 翻译润色 | 文档翻译、论文润色、简历优化 | 79 元 |

## 本地运行

```bash
npm install
npm run dev
```

打开 http://localhost:5173 即可。生产构建：

```bash
npm run build
npm run preview
```

## 页面结构

| 路由 | 说明 |
| --- | --- |
| `/` | 首页：痛点对比、十二大分类入口、服务流程、案例预览、转化入口 |
| `/publish` | 发布需求：三步表单 + 智能报价助手 + 本地规则「AI 优化描述」 |
| `/hall` | 需求大厅：分类筛选、关键词搜索、预算排序、状态展示 |
| `/demand/:id` | 需求详情：预算与截止信息、需求描述、附件、同类案例、接单与复制链接 |
| `/cases` | 成功案例：24 条案例覆盖 12 分类，可筛选/排序，点击查看案例弹窗 |
| `/designers` | 设计师广场：10 位设计师，按技能分类筛选、评分与起步价排序、发起对接 |

## 数据说明

- 需求数据持久化于 localStorage，键名 `linkcraft_demands`，首次访问自动写入 3 条演示需求
- 案例与设计师为静态种子数据，位于 `src/data/seed.ts`：案例 24 条（每类 2 条）、设计师 10 位（技能覆盖 12 类）
- 分类目录与报价系数位于 `src/data/catalog.ts`
- 全站无外部图片、无外链字体、无联网请求，断网可用

## 功能截图

截图占位，放入 `docs/screenshots/` 后即可在下方显示。

| 模块 | 文件 | 说明 |
| --- | --- | --- |
| 首页 | `docs/screenshots/home.png` | 首屏主视觉与分类入口 |
| 发布需求 | `docs/screenshots/publish.png` | 三步表单与智能报价助手 |
| 需求大厅 | `docs/screenshots/hall.png` | 筛选栏与需求卡片 |
| 需求详情 | `docs/screenshots/demand-detail.png` | 预算信息与对接面板 |
| 成功案例 | `docs/screenshots/cases.png` | 24 条案例与详情弹窗 |
| 设计师广场 | `docs/screenshots/designers.png` | 技能筛选与设计师卡片 |

## 目录结构

```
src/
  components/
    case/       案例封面、案例卡片、筛选栏、案例弹窗
    layout/     顶栏、页脚、页面框架
  data/         catalog.ts（分类与报价）、seed.ts（案例与设计师）
  pages/        首页、发布需求、需求大厅、需求详情、成功案例、设计师
  store/        useDemandStore.ts（Context + localStorage 持久化）
  App.tsx       路由表
  index.css     设计系统：token、按钮、卡片、表单、导航
  types.ts      全站共享类型
```

## 开发约定

- 颜色只用 `navy / gold / slate / surface` 语义类，不写十六进制色值
- 图标统一使用 lucide-react，封面只允许 emoji 或 CSS 渐变
- 所有列表具备空状态（emoji + 一句引导 + 可执行按钮）
- 按钮具备 hover、active 与 loading 反馈，尊重 `prefers-reduced-motion`
