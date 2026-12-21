/**
 * 全站目录数据与报价规则
 *
 * - CATEGORIES：12 大分类 + 子模块基础报价，字段严格对齐 src/types.ts 的 Category
 * - COMPLEXITY_FACTOR / URGENCY_FACTOR：报价系数
 * - estimatePrice：按「起步价 × 复杂度 × 加急系数」给出建议报价区间
 */

import type { Category, DemandComplexity } from '../types';

/* ------------------------------------------------------------------ 分类目录 */

export const CATEGORIES: Category[] = [
  {
    id: 'ppt',
    name: 'PPT/演示',
    icon: '📊',
    description: '从 AI 出稿到发布会级演示，按页报价、当天可交付。',
    subModules: [
      { name: 'AI生成PPT', basePrice: 99 },
      { name: 'PPT美化排版', basePrice: 199 },
      { name: '定制高端演示', basePrice: 599 },
    ],
  },
  {
    id: 'video',
    name: '视频剪辑',
    icon: '🎬',
    description: '短视频、Vlog 与宣传片剪辑，节奏包装与字幕特效一次做完。',
    subModules: [
      { name: '短视频剪辑', basePrice: 199 },
      { name: 'Vlog精剪', basePrice: 299 },
      { name: '宣传片混剪后期', basePrice: 899 },
      { name: '字幕特效', basePrice: 99 },
    ],
  },
  {
    id: 'aigc',
    name: 'AIGC创作',
    icon: '✨',
    description: '用 AI 快速产出插画、视频与数字人素材，成本低、出稿快。',
    subModules: [
      { name: 'AI绘画插画', basePrice: 99 },
      { name: 'AI视频生成', basePrice: 299 },
      { name: 'AI数字人', basePrice: 499 },
      { name: 'AI配音', basePrice: 79 },
      { name: 'AI音乐', basePrice: 199 },
      { name: 'AI文案脚本', basePrice: 79 },
    ],
  },
  {
    id: 'graphic',
    name: '平面设计',
    icon: '🎨',
    description: 'Logo、海报、UI 与电商视觉，统一交付可编辑源文件。',
    subModules: [
      { name: 'Logo海报', basePrice: 199 },
      { name: 'UI界面设计', basePrice: 699 },
      { name: '电商视觉', basePrice: 399 },
      { name: '表情包设计', basePrice: 299 },
    ],
  },
  {
    id: 'modeling',
    name: '3D建模',
    icon: '🧊',
    description: '产品与场景三维建模，支持渲染出图与 3D 打印文件。',
    subModules: [
      { name: '产品建模', basePrice: 499 },
      { name: '场景角色建模', basePrice: 899 },
      { name: '3D打印模型', basePrice: 199 },
    ],
  },
  {
    id: 'engineering',
    name: '工程设计',
    icon: '📐',
    description: 'CAD 制图、机械结构与电气建筑图纸，按行业规范出图。',
    subModules: [
      { name: 'CAD制图', basePrice: 299 },
      { name: '机械结构设计', basePrice: 899 },
      { name: '电气建筑图纸', basePrice: 799 },
    ],
  },
  {
    id: 'animation',
    name: '动画制作',
    icon: '🎞️',
    description: 'MG、二维动画与动态图形，适合品牌宣传与科普讲解。',
    subModules: [
      { name: 'MG动画', basePrice: 699 },
      { name: '二维动画', basePrice: 899 },
      { name: '动态图形设计', basePrice: 399 },
    ],
  },
  {
    id: 'photo',
    name: '摄影修图',
    icon: '📷',
    description: '人像精修、产品摄影与证件照美化，按张计费不打包。',
    subModules: [
      { name: '人像精修', basePrice: 49 },
      { name: '产品摄影', basePrice: 199 },
      { name: '证件照美化', basePrice: 29 },
    ],
  },
  {
    id: 'audio',
    name: '配音音频',
    icon: '🎙️',
    description: '配音录制、音频剪辑与 BGM 制作，交付可直接使用的音频。',
    subModules: [
      { name: '配音录制', basePrice: 99 },
      { name: '音频剪辑', basePrice: 149 },
      { name: 'BGM制作', basePrice: 299 },
    ],
  },
  {
    id: 'web',
    name: '网页开发',
    icon: '💻',
    description: '落地页、小程序与 H5 开发，含响应式适配与上线支持。',
    subModules: [
      { name: '落地页制作', basePrice: 599 },
      { name: '小程序开发', basePrice: 1999 },
      { name: 'H5页面', basePrice: 399 },
    ],
  },
  {
    id: 'docs',
    name: '文档数据',
    icon: '📄',
    description: '论文排版与数据分析可视化，图表报告一次成型。',
    subModules: [
      { name: '论文排版', basePrice: 99 },
      { name: '数据分析可视化', basePrice: 299 },
    ],
  },
  {
    id: 'translate',
    name: '翻译润色',
    icon: '🌐',
    description: '文档翻译、论文润色与简历优化，人工校对保证表达准确。',
    subModules: [
      { name: '文档翻译', basePrice: 99 },
      { name: '论文润色', basePrice: 199 },
      { name: '简历优化', basePrice: 79 },
    ],
  },
];

/* ------------------------------------------------------------------ 报价系数 */

/** 复杂度系数：简单 1.0 / 中等 1.5 / 复杂 2.0 */
export const COMPLEXITY_FACTOR: Record<DemandComplexity, number> = {
  simple: 1.0,
  standard: 1.5,
  complex: 2.0,
};

/** 加急系数：距截止时间越近，报价越高 */
export const URGENCY_FACTOR = {
  /** 距截止 > 3 天 */
  standard: 1.0,
  /** 距截止 1–3 天 */
  tight: 1.5,
  /** 距截止不足 24 小时 */
  rush: 2.0,
} as const;

/** 建议报价区间，单位：元 */
export interface PriceRange {
  min: number;
  max: number;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** 区间倍率：中位价上下浮动，0.9 ~ 1.3 倍 */
const RANGE_MIN_RATIO = 0.9;
const RANGE_MAX_RATIO = 1.3;

/** 按截止时间推算加急系数 */
function getUrgencyFactor(deadline: string): number {
  const remain = new Date(deadline).getTime() - Date.now();

  if (remain < MS_PER_DAY) return URGENCY_FACTOR.rush;
  if (remain <= 3 * MS_PER_DAY) return URGENCY_FACTOR.tight;
  return URGENCY_FACTOR.standard;
}

/**
 * 估算建议报价区间
 *
 * 中位价 = 子模块起步价 × 复杂度系数 × 加急系数
 * 返回区间 = 中位价 × 0.9 ~ 中位价 × 1.3，单位：元，取整
 *
 * @param subModuleBasePrice 子模块基础报价（SubModule.basePrice）
 * @param complexity 需求复杂度（Demand.complexity）
 * @param deadline 截止日期，ISO 日期字符串（Demand.deadline）
 */
export function estimatePrice(
  subModuleBasePrice: number,
  complexity: DemandComplexity,
  deadline: string,
): PriceRange {
  const mid = subModuleBasePrice * COMPLEXITY_FACTOR[complexity] * getUrgencyFactor(deadline);

  return {
    min: Math.round(mid * RANGE_MIN_RATIO),
    max: Math.round(mid * RANGE_MAX_RATIO),
  };
}
