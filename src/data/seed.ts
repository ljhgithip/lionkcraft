/**
 * 静态种子数据：成功案例 + 设计师档案
 *
 * 约定：
 * - category 严格使用 catalog.ts 中的 12 个分类名（含「PPT/演示」「3D建模」这类写法）
 * - cover 只允许 emoji 或纯 CSS 渐变字符串，禁止任何 http(s) 外链图片
 * - 金额单位：元；days 单位：天
 */

import type { CaseItem, Designer } from '../types';

/* ------------------------------------------------------------------ 成功案例 */

/**
 * 24 条案例，12 个分类每类恰好 2 条。
 * 其中 3 条沿用首页已展示的原文（标题 / 价格 / 周期 / 封面 / 亮点完全一致），
 * 保证首页看到的案例在案例页都能对上。
 */
export const CASE_SEEDS: CaseItem[] = [
  // 锚定首页原文：A 轮融资路演 PPT 全案
  {
    id: 'case-01',
    title: 'A 轮融资路演 PPT 全案',
    category: 'PPT/演示',
    cover: 'linear-gradient(120deg, rgb(var(--color-navy-600)), rgb(var(--color-gold-500) / 0.28))',
    price: 2600,
    days: 3,
    highlight: '3 天交付，客户连下两轮复购',
  },
  {
    id: 'case-02',
    title: '新消费品牌 60 秒竖版广告片',
    category: '视频剪辑',
    cover: '🎬',
    price: 2400,
    days: 4,
    highlight: '卡点重构素材，投放完播率提升三成',
  },
  {
    id: 'case-03',
    title: '国潮插画系列与 AI 短视频素材包',
    category: 'AIGC创作',
    cover: '✨',
    price: 1200,
    days: 2,
    highlight: '一组提示词复用到全渠道物料',
  },
  // 锚定首页原文：新能源品牌发布会主视觉
  {
    id: 'case-04',
    title: '新能源品牌发布会主视觉',
    category: '平面设计',
    cover: 'linear-gradient(135deg, rgb(var(--color-navy-700)), rgb(var(--color-surface-base)))',
    price: 3200,
    days: 5,
    highlight: '一稿通过，现场物料同步交付',
  },
  // 锚定首页原文：智能硬件产品 3D 渲染图
  {
    id: 'case-05',
    title: '智能硬件产品 3D 渲染图',
    category: '3D建模',
    cover: 'linear-gradient(140deg, rgb(var(--color-gold-500) / 0.35), rgb(var(--color-navy-800)))',
    price: 4600,
    days: 7,
    highlight: '替代实拍，节省 60% 拍摄成本',
  },
  {
    id: 'case-06',
    title: '自动化产线机械结构图深化',
    category: '工程设计',
    cover: '📐',
    price: 3600,
    days: 9,
    highlight: '按国标出图，一次通过厂内评审',
  },
  {
    id: 'case-07',
    title: 'SaaS 产品 MG 动画功能演示',
    category: '动画制作',
    cover: '🎞️',
    price: 4200,
    days: 8,
    highlight: '90 秒讲清产品逻辑，官网转化翻倍',
  },
  {
    id: 'case-08',
    title: '轻奢珠宝电商主图与场景图',
    category: '摄影修图',
    cover: '📷',
    price: 1500,
    days: 3,
    highlight: '白底与场景双套，当天上架可用',
  },
  {
    id: 'case-09',
    title: '企业宣传片双语配音与混音',
    category: '配音音频',
    cover: '🎙️',
    price: 900,
    days: 2,
    highlight: '中英双版一次录成，无需二次返工',
  },
  {
    id: 'case-10',
    title: 'B2B 官网落地页整套开发',
    category: '网页开发',
    cover: '💻',
    price: 6800,
    days: 12,
    highlight: '响应式上线，含 SEO 基础配置',
  },
  {
    id: 'case-11',
    title: '年度经营分析报告排版与图表',
    category: '文档数据',
    cover: '📄',
    price: 1100,
    days: 4,
    highlight: '数据重做成图，汇报现场零追问',
  },
  {
    id: 'case-12',
    title: '医疗器械说明书中英互译',
    category: '翻译润色',
    cover: '🌐',
    price: 780,
    days: 3,
    highlight: '术语表统一，母语审校后直接送审',
  },
  // 第二组：每个分类补 1 条，凑成每类 2 条
  {
    id: 'case-13',
    title: '毕业生答辩 PPT 精修',
    category: 'PPT/演示',
    cover: '📊',
    price: 480,
    days: 2,
    highlight: '答辩一次通过',
  },
  {
    id: 'case-14',
    title: '课程录播精剪+字幕',
    category: '视频剪辑',
    cover: '🎬',
    price: 880,
    days: 3,
    highlight: '完课率提升',
  },
  {
    id: 'case-15',
    title: 'AI 数字人客服形象定制',
    category: 'AIGC创作',
    cover: '✨',
    price: 1580,
    days: 4,
    highlight: '已用于官网',
  },
  {
    id: 'case-16',
    title: '咖啡品牌 Logo+包装套装',
    category: '平面设计',
    cover: '🎨',
    price: 1280,
    days: 4,
    highlight: '已上架销售',
  },
  {
    id: 'case-17',
    title: '潮玩手办 3D 打印模型',
    category: '3D建模',
    cover: '🧊',
    price: 680,
    days: 3,
    highlight: '一次打印成功',
  },
  {
    id: 'case-18',
    title: '小型机械臂结构图纸',
    category: '工程设计',
    cover: '📐',
    price: 2400,
    days: 6,
    highlight: '通过课程验收',
  },
  {
    id: 'case-19',
    title: 'MG 动画产品介绍短片',
    category: '动画制作',
    cover: '🎞️',
    price: 1800,
    days: 5,
    highlight: '展会播放',
  },
  {
    id: 'case-20',
    title: '毕业写真精修 15 张',
    category: '摄影修图',
    cover: '📷',
    price: 580,
    days: 2,
    highlight: '客户晒图好评',
  },
  {
    id: 'case-21',
    title: '有声书章节配音',
    category: '配音音频',
    cover: '🎙️',
    price: 920,
    days: 3,
    highlight: '声音温暖获赞',
  },
  {
    id: 'case-22',
    title: '个人作品集网站',
    category: '网页开发',
    cover: '💻',
    price: 1600,
    days: 5,
    highlight: '助力求职成功',
  },
  {
    id: 'case-23',
    title: '毕业论文排版+图表',
    category: '文档数据',
    cover: '📄',
    price: 460,
    days: 2,
    highlight: '格式一次通过',
  },
  {
    id: 'case-24',
    title: '留学申请文书润色',
    category: '翻译润色',
    cover: '🌐',
    price: 560,
    days: 2,
    highlight: '已获 offer',
  },
];

/* ------------------------------------------------------------------ 设计师 */

/**
 * 10 位设计师，技能标签只取 12 个分类名，且每个分类至少覆盖 1 位。
 * avatar 用姓名首字，配合 navy/gold 圆形底板展示，不引入头像图片。
 */
export const DESIGNER_SEEDS: Designer[] = [
  {
    id: 'designer-01',
    name: '李墨白',
    avatar: '李',
    skills: ['平面设计', 'PPT/演示'],
    rating: 4.9,
    orders: 186,
    price: 199,
  },
  {
    id: 'designer-02',
    name: '王砚清',
    avatar: '王',
    skills: ['视频剪辑', '动画制作'],
    rating: 4.8,
    orders: 142,
    price: 299,
  },
  {
    id: 'designer-03',
    name: '陈亦舟',
    avatar: '陈',
    skills: ['3D建模', '工程设计'],
    rating: 4.9,
    orders: 98,
    price: 499,
  },
  {
    id: 'designer-04',
    name: '周见鹿',
    avatar: '周',
    skills: ['AIGC创作', '平面设计'],
    rating: 4.7,
    orders: 231,
    price: 99,
  },
  {
    id: 'designer-05',
    name: '吴斯远',
    avatar: '吴',
    skills: ['网页开发'],
    rating: 4.8,
    orders: 76,
    price: 599,
  },
  {
    id: 'designer-06',
    name: '郑雨眠',
    avatar: '郑',
    skills: ['摄影修图'],
    rating: 4.9,
    orders: 312,
    price: 49,
  },
  {
    id: 'designer-07',
    name: '孙听澜',
    avatar: '孙',
    skills: ['配音音频', '视频剪辑'],
    rating: 4.6,
    orders: 128,
    price: 99,
  },
  {
    id: 'designer-08',
    name: '冯知白',
    avatar: '冯',
    skills: ['文档数据', '翻译润色'],
    rating: 4.8,
    orders: 89,
    price: 79,
  },
  {
    id: 'designer-09',
    name: '何星野',
    avatar: '何',
    skills: ['动画制作', 'AIGC创作'],
    rating: 4.7,
    orders: 64,
    price: 399,
  },
  {
    id: 'designer-10',
    name: '许北川',
    avatar: '许',
    skills: ['PPT/演示', '工程设计'],
    rating: 4.5,
    orders: 57,
    price: 299,
  },
];
