/**
 * 全站共享类型定义
 *
 * 统一约定：
 * - 所有实体 id 均为 string
 * - 金额统一为 number，单位：元
 * - 日期/时间统一为 ISO 字符串（日期 YYYY-MM-DD，时间含完整时间戳）
 * - 分类、子模块统一按 name 关联，读取方不再存冗余对象
 * - 所有图标/封面只允许 emoji 或 CSS 渐变，禁止外部图片链接
 */

/** 需求复杂度 */
export type DemandComplexity = 'simple' | 'standard' | 'complex';

/** 需求状态：待匹配 / 进行中 / 已完成 / 已取消 */
export type DemandStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';

/** 需求（Demand） */
export interface Demand {
  id: string;
  /** 需求标题 */
  title: string;
  /** 所属分类，对应 Category.name */
  category: string;
  /** 所属子模块，对应 SubModule.name */
  subModule: string;
  /** 需求描述 */
  description: string;
  /** 预算，单位：元 */
  budget: number;
  /** 截止日期，ISO 日期（YYYY-MM-DD） */
  deadline: string;
  /** 期望交付时长，单位：天（自接单起算） */
  deliveryTime: number;
  /** 复杂度 */
  complexity: DemandComplexity;
  /** 当前状态 */
  status: DemandStatus;
  /** 创建时间，ISO 时间戳 */
  createdAt: string;
  /** 附件（本地文件名 / 路径），不存外部链接 */
  attachments: string[];
}

/** 分类下的子模块 */
export interface SubModule {
  /** 子模块名称，被 Demand.subModule 引用 */
  name: string;
  /** 基础报价，单位：元 */
  basePrice: number;
}

/** 分类（Category） */
export interface Category {
  id: string;
  /** 分类名称，被 Demand.category / CaseItem.category 引用 */
  name: string;
  /** 图标，用 emoji 占位，如 "🎨" */
  icon: string;
  /** 分类说明 */
  description: string;
  /** 子模块列表 */
  subModules: SubModule[];
}

/**
 * 案例封面：只允许 emoji 字符或纯 CSS 渐变字符串
 * 例：'🎨' 或 'linear-gradient(135deg, rgb(var(--color-navy-700)), rgb(var(--color-surface-base)))'
 * 禁止 http(s) 外部图片链接
 */
export type CaseCover = string;

/** 成功案例（CaseItem） */
export interface CaseItem {
  id: string;
  /** 案例标题 */
  title: string;
  /** 所属分类，对应 Category.name */
  category: string;
  /** 封面：emoji 或 CSS 渐变占位 */
  cover: CaseCover;
  /** 成交价，单位：元 */
  price: number;
  /** 交付周期，单位：天 */
  days: number;
  /** 案例亮点，一句话概括 */
  highlight: string;
}

/** 设计师（Designer） */
export interface Designer {
  id: string;
  /** 设计师名称 */
  name: string;
  /** 头像占位，用姓名首字母/首字，如 "李" / "LW" */
  avatar: string;
  /** 技能标签 */
  skills: string[];
  /** 评分，0–5，保留一位小数 */
  rating: number;
  /** 已完成订单数 */
  orders: number;
  /** 起步报价，单位：元 */
  price: number;
}
