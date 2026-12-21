import { useEffect, useMemo, useState } from 'react';
import { ArrowUpDown, ChevronDown, Clock, Plus, Search, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CATEGORIES } from '../data/catalog';
import { useDemandStore } from '../store/useDemandStore';
import type { Demand, DemandComplexity, DemandStatus } from '../types';

/* ------------------------------------------------------------------ 静态配置 */

const COMPLEXITY_LABEL: Record<DemandComplexity, string> = {
  simple: '简单',
  standard: '中等',
  complex: '复杂',
};

const STATUS_META: Record<DemandStatus, { label: string; chip: string; dot: string }> = {
  pending: {
    label: '待匹配',
    chip: 'border-gold-500/40 bg-gold-500/10 text-gold-200',
    dot: 'bg-gold-400',
  },
  in_progress: {
    label: '进行中',
    chip: 'border-gold-300/35 bg-gold-500/5 text-gold-300',
    dot: 'bg-gold-300',
  },
  completed: {
    label: '已完成',
    chip: 'border-slate-600/50 bg-slate-600/10 text-slate-100/80',
    dot: 'bg-slate-400',
  },
  cancelled: {
    label: '已取消',
    chip: 'border-slate-600/40 text-slate-400',
    dot: 'bg-slate-600',
  },
};

type SortKey = 'latest' | 'budget-desc' | 'budget-asc';

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'latest', label: '最新发布' },
  { value: 'budget-desc', label: '预算从高到低' },
  { value: 'budget-asc', label: '预算从低到高' },
];

/** 分类名 → emoji，直接复用 catalog.ts 的图标，保持一处维护 */
const CATEGORY_ICON = new Map(CATEGORIES.map((category) => [category.name, category.icon] as const));

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** 首屏渲染条数：种子需求共 120 条，分批渲染避免一次性挂载过多卡片 */
const PAGE_SIZE = 20;

/* ------------------------------------------------------------------ 工具函数 */

/** 2026-12-28 → 2026.12.28，避免原生日期串在卡片里过于生硬 */
function formatDeadline(deadline: string): string {
  return deadline.replace(/-/g, '.');
}

/** 距离截止时间的提示文案 */
function deadlineHint(deadline: string): string {
  const target = new Date(`${deadline}T23:59:59`).getTime();
  if (Number.isNaN(target)) return '截止时间待定';

  const days = Math.ceil((target - Date.now()) / MS_PER_DAY);
  if (days < 0) return '已过截止';
  if (days === 0) return '今天截止';
  return `剩 ${days} 天`;
}

/* ------------------------------------------------------------------ 局部组件 */

interface DemandCardProps {
  demand: Demand;
}

function DemandCard({ demand }: DemandCardProps) {
  const statusMeta = STATUS_META[demand.status];

  return (
    <Link
      to={`/demand/${demand.id}`}
      className="card card-hover group flex h-full flex-col"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-pill border border-gold-500/25 bg-gold-500/10 px-2.5 py-1 text-[0.7rem] text-gold-200">
          <span aria-hidden="true">{CATEGORY_ICON.get(demand.category) ?? '📌'}</span>
          {demand.category}
        </span>
        <span
          className={`inline-flex items-center gap-1.5 rounded-pill border px-2.5 py-1 text-[0.7rem] ${statusMeta.chip}`}
        >
          <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${statusMeta.dot}`} />
          {statusMeta.label}
        </span>
      </div>

      <h2 className="mt-4 font-serif text-lg leading-snug text-slate-50 transition-colors group-hover:text-gold-200">
        {demand.title}
      </h2>

      <div className="mt-3 flex flex-wrap gap-2 text-[0.7rem] text-slate-400">
        <span className="rounded-control border border-slate-600/40 px-2 py-1">
          {demand.subModule}
        </span>
        <span className="rounded-control border border-slate-600/40 px-2 py-1">
          复杂度 · {COMPLEXITY_LABEL[demand.complexity]}
        </span>
      </div>

      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-400">
        {demand.description}
      </p>

      <hr className="gold-divider my-4" />

      <div className="mt-auto flex items-end justify-between gap-3">
        <div>
          <p className="text-[0.65rem] tracking-[0.16em] text-slate-400">预算</p>
          <p className="mt-1 font-serif text-xl text-gold-300">
            ¥{demand.budget.toLocaleString('zh-CN')}
          </p>
        </div>
        <div className="text-right text-xs text-slate-400">
          <p className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" aria-hidden="true" />
            {formatDeadline(demand.deadline)} 截止
          </p>
          <p className="mt-1 text-[0.7rem] tracking-[0.08em] text-gold-300/80">
            {deadlineHint(demand.deadline)}
          </p>
        </div>
      </div>
    </Link>
  );
}

/* ------------------------------------------------------------------ 页面 */

export default function DemandHall() {
  const { demands } = useDemandStore();

  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState<SortKey>('latest');
  const [keyword, setKeyword] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const visibleDemands = useMemo(() => {
    const term = keyword.trim().toLowerCase();

    const filtered = demands.filter((demand) => {
      const matchCategory = category === 'all' || demand.category === category;
      const matchKeyword =
        !term ||
        demand.title.toLowerCase().includes(term) ||
        demand.description.toLowerCase().includes(term);
      return matchCategory && matchKeyword;
    });

    if (sort === 'budget-desc') return [...filtered].sort((a, b) => b.budget - a.budget);
    if (sort === 'budget-asc') return [...filtered].sort((a, b) => a.budget - b.budget);
    return filtered;
  }, [demands, category, sort, keyword]);

  const hasFilter = category !== 'all' || keyword.trim() !== '';

  // 筛选条件变化后回到第一页，避免停留在过深的页码上
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [category, sort, keyword]);

  const pagedDemands = visibleDemands.slice(0, visibleCount);

  function resetFilters() {
    setCategory('all');
    setSort('latest');
    setKeyword('');
  }

  return (
    <div className="container-page pb-24 pt-12 md:pt-16">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <span className="badge">需求大厅</span>
          <h1 className="section-title mt-4">需求大厅 · 直接对接，没有中间商</h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            浏览正在招募设计师的需求，看到合适的直接对接发布方；价格公开、状态透明，不经过任何中间环节。
          </p>
        </div>
        <Link to="/publish" className="btn btn-primary shrink-0">
          <Plus className="h-4 w-4" aria-hidden="true" />
          发布需求
        </Link>
      </div>

      {/* ---------------------------------------------------------- 筛选栏 */}
      <div className="card mt-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              className="input-field pl-10 pr-10"
              placeholder="搜索标题或需求描述"
              aria-label="搜索需求"
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
            />
            {keyword && (
              <button
                type="button"
                aria-label="清空搜索"
                onClick={() => setKeyword('')}
                className="absolute right-3 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-pill text-slate-400 transition-colors hover:bg-gold-500/10 hover:text-gold-200"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="relative md:w-56">
            <ArrowUpDown
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
            <select
              className="input-field pl-10 pr-10 [&>option]:bg-navy-800 [&>option]:text-slate-100"
              aria-label="排序方式"
              value={sort}
              onChange={(event) => setSort(event.target.value as SortKey)}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={category === 'all'}
            onClick={() => setCategory('all')}
            className={`rounded-pill border px-3 py-1.5 text-xs transition-colors ${
              category === 'all'
                ? 'border-gold-400/70 bg-gold-500/15 text-gold-200'
                : 'border-slate-600/40 bg-navy-900/40 text-slate-400 hover:border-gold-500/40 hover:text-gold-300'
            }`}
          >
            全部
          </button>
          {CATEGORIES.map((item) => {
            const isActive = category === item.name;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setCategory(item.name)}
                className={`inline-flex items-center gap-1.5 rounded-pill border px-3 py-1.5 text-xs transition-colors ${
                  isActive
                    ? 'border-gold-400/70 bg-gold-500/15 text-gold-200'
                    : 'border-slate-600/40 bg-navy-900/40 text-slate-400 hover:border-gold-500/40 hover:text-gold-300'
                }`}
              >
                <span aria-hidden="true">{item.icon}</span>
                {item.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* ---------------------------------------------------------- 列表 */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
        <p>
          {hasFilter
            ? `筛选出 ${visibleDemands.length} 条 · 共 ${demands.length} 条需求`
            : `共 ${demands.length} 条需求`}
        </p>
        {hasFilter && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-gold-300 transition-colors hover:text-gold-200"
          >
            清空筛选
          </button>
        )}
      </div>

      {visibleDemands.length > 0 ? (
        <>
          <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {pagedDemands.map((demand) => (
              <DemandCard key={demand.id} demand={demand} />
            ))}
          </div>

          {visibleCount < visibleDemands.length && (
            <div className="mt-8 flex flex-col items-center gap-3">
              <p className="text-xs text-slate-400">
                已显示 {pagedDemands.length} / {visibleDemands.length} 条
              </p>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
              >
                加载更多
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="card mt-5 flex flex-col items-center justify-center gap-4 py-16 text-center">
          <span aria-hidden="true" className="text-4xl">
            📭
          </span>
          <p className="font-serif text-lg text-slate-50">
            {hasFilter ? '没有匹配的需求' : '暂无需求，去发布第一条'}
          </p>
          <p className="max-w-sm text-sm leading-relaxed text-slate-400">
            {hasFilter
              ? '换个分类或关键词试试，也可以清空筛选查看全部需求。'
              : '发布需求后，对口设计师会直接响应，不经过任何中间环节。'}
          </p>
          {hasFilter ? (
            <button type="button" className="btn btn-outline" onClick={resetFilters}>
              清空筛选
            </button>
          ) : (
            <Link to="/publish" className="btn btn-primary">
              发布需求
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
