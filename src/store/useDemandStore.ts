/**
 * 需求仓库：React Context + Hook
 *
 * - demands 初始值来自 localStorage（key: linkcraft_demands），为空时写入 3 条演示需求
 * - 任何变更都会回写 localStorage，刷新页面不丢
 * - 对外暴露 DemandProvider 与 useDemandStore
 *
 * 注：本文件为 .ts（不含 JSX），Provider 用 createElement 构造。
 */

import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import type { Demand, DemandStatus } from '../types';

const STORAGE_KEY = 'linkcraft_demands';

const HOUR_MS = 60 * 60 * 1000;

/** 新增需求时 id / createdAt 可省略，由仓库补全 */
export type NewDemand = Omit<Demand, 'id' | 'createdAt'> &
  Partial<Pick<Demand, 'id' | 'createdAt'>>;

/* ------------------------------------------------------------------ 演示数据 */

/** 相对今天偏移的日期（YYYY-MM-DD），保证演示数据的截止时间不会过期 */
function dateFromNow(days: number): string {
  return new Date(Date.now() + days * 24 * HOUR_MS).toISOString().slice(0, 10);
}

/** 相对现在偏移的时间戳（ISO） */
function timeFromNow(hours: number): string {
  return new Date(Date.now() - hours * HOUR_MS).toISOString();
}

function createSeedDemands(): Demand[] {
  return [
    {
      id: 'demand-seed-1',
      title: '品牌年会主视觉 & 20 页演示文稿',
      category: 'PPT/演示',
      subModule: '定制高端演示',
      description:
        '需要一套年会主视觉延展到 20 页演示文稿，风格偏稳重，含动效建议与演讲备注，素材我们会提供。',
      budget: 800,
      deadline: dateFromNow(7),
      deliveryTime: 3,
      complexity: 'standard',
      status: 'pending',
      createdAt: timeFromNow(2),
      attachments: [],
    },
    {
      id: 'demand-seed-2',
      title: '新品开箱短视频剪辑 + 字幕特效',
      category: '视频剪辑',
      subModule: '短视频剪辑',
      description:
        '素材约 40 分钟，需要剪成 3 条 60 秒竖版短视频，加动态字幕与节奏卡点，交付无字幕水印版本。',
      budget: 350,
      deadline: dateFromNow(2),
      deliveryTime: 2,
      complexity: 'simple',
      status: 'in_progress',
      createdAt: timeFromNow(26),
      attachments: [],
    },
    {
      id: 'demand-seed-3',
      title: '咖啡品牌 Logo 与电商主图一套',
      category: '平面设计',
      subModule: 'Logo海报',
      description:
        '新品牌需要中文 Logo 一枚，外加 5 张电商主图，希望有手冲与暖色调的感觉，需交付可编辑源文件。',
      budget: 500,
      deadline: dateFromNow(-3),
      deliveryTime: 5,
      complexity: 'standard',
      status: 'completed',
      createdAt: timeFromNow(120),
      attachments: [],
    },
  ];
}

/* ------------------------------------------------------------------ 持久化 */

function readStoredDemands(): Demand[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Demand[]) : [];
  } catch {
    return [];
  }
}

function writeStoredDemands(demands: Demand[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(demands));
}

function createDemandId(): string {
  return `demand-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

/* ------------------------------------------------------------------ Context */

export interface DemandStore {
  /** 全部需求，最新创建的在前 */
  demands: Demand[];
  /** 新增需求，返回补全 id / createdAt 后的完整对象 */
  addDemand: (demand: NewDemand) => Demand;
  /** 按 id 查询，未命中返回 undefined */
  getDemandById: (id: string) => Demand | undefined;
  /** 更新需求状态 */
  updateDemandStatus: (id: string, status: DemandStatus) => void;
}

const DemandContext = createContext<DemandStore | null>(null);

interface DemandProviderProps {
  children: ReactNode;
}

export function DemandProvider({ children }: DemandProviderProps) {
  const [demands, setDemands] = useState<Demand[]>(() => {
    const stored = readStoredDemands();
    if (stored.length > 0) return stored;

    // localStorage 为空：写入演示需求，保证需求大厅首次打开就有内容
    const seed = createSeedDemands();
    writeStoredDemands(seed);
    return seed;
  });

  // 任何变更都回写 localStorage
  useEffect(() => {
    writeStoredDemands(demands);
  }, [demands]);

  const addDemand = useCallback((input: NewDemand): Demand => {
    const created: Demand = {
      ...input,
      id: input.id ?? createDemandId(),
      createdAt: input.createdAt ?? new Date().toISOString(),
    };
    setDemands((prev) => [created, ...prev]);
    return created;
  }, []);

  const getDemandById = useCallback(
    (id: string) => demands.find((demand) => demand.id === id),
    [demands],
  );

  const updateDemandStatus = useCallback((id: string, status: DemandStatus) => {
    setDemands((prev) =>
      prev.map((demand) => (demand.id === id ? { ...demand, status } : demand)),
    );
  }, []);

  const value = useMemo<DemandStore>(
    () => ({ demands, addDemand, getDemandById, updateDemandStatus }),
    [demands, addDemand, getDemandById, updateDemandStatus],
  );

  return createElement(DemandContext.Provider, { value }, children);
}

export function useDemandStore(): DemandStore {
  const store = useContext(DemandContext);
  if (!store) {
    throw new Error('useDemandStore 必须在 <DemandProvider> 内使用');
  }
  return store;
}
