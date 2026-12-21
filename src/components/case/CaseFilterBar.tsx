import { ArrowUpDown, ChevronDown, Search, X } from 'lucide-react';

/** 分类标签：name 需与 catalog.ts 的分类名一致，icon 用 emoji */
export interface CategoryTab {
  name: string;
  icon: string;
}

export interface SortOption {
  value: string;
  label: string;
}

interface CaseFilterBarProps {
  tabs: readonly CategoryTab[];
  /** 当前分类，'all' 表示全部 */
  category: string;
  onCategoryChange: (value: string) => void;
  keyword: string;
  onKeywordChange: (value: string) => void;
  sort: string;
  onSortChange: (value: string) => void;
  sortOptions: readonly SortOption[];
  searchPlaceholder?: string;
  searchLabel?: string;
}

/**
 * 案例筛选栏：搜索框 + 排序下拉 + 分类胶囊。
 * 只负责控件与回调，筛选结果由页面自行计算，方便和需求大厅保持一致的交互手感。
 */
export default function CaseFilterBar({
  tabs,
  category,
  onCategoryChange,
  keyword,
  onKeywordChange,
  sort,
  onSortChange,
  sortOptions,
  searchPlaceholder = '搜索案例标题或亮点',
  searchLabel = '搜索案例',
}: CaseFilterBarProps) {
  const pillBase =
    'inline-flex items-center gap-1.5 rounded-pill border px-3 py-1.5 text-xs transition-colors';
  const pillIdle =
    'border-slate-600/40 bg-navy-900/40 text-slate-400 hover:border-gold-500/40 hover:text-gold-300';
  const pillActive = 'border-gold-400/70 bg-gold-500/15 text-gold-200';

  return (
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
            placeholder={searchPlaceholder}
            aria-label={searchLabel}
            value={keyword}
            onChange={(event) => onKeywordChange(event.target.value)}
          />
          {keyword && (
            <button
              type="button"
              aria-label="清空搜索"
              onClick={() => onKeywordChange('')}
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
            onChange={(event) => onSortChange(event.target.value)}
          >
            {sortOptions.map((option) => (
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
          onClick={() => onCategoryChange('all')}
          className={`${pillBase} ${category === 'all' ? pillActive : pillIdle}`}
        >
          全部
        </button>

        {tabs.map((tab) => {
          const isActive = category === tab.name;
          return (
            <button
              key={tab.name}
              type="button"
              aria-pressed={isActive}
              onClick={() => onCategoryChange(tab.name)}
              className={`${pillBase} ${isActive ? pillActive : pillIdle}`}
            >
              <span aria-hidden="true">{tab.icon}</span>
              {tab.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
