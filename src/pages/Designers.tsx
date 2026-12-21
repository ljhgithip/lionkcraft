import { useEffect, useState } from 'react';
import { Check, Plus, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CaseFilterBar } from '../components/case';
import { DESIGNER_SEEDS } from '../data/seed';
import type { Designer } from '../types';

/* ------------------------------------------------------------------ 静态配置 */

/** 技能标签取自 catalog.ts 的 12 个分类名，页内内置，不依赖外部目录文件 */
const CATEGORY_TABS = [
  { name: 'PPT/演示', icon: '📊' },
  { name: '视频剪辑', icon: '🎬' },
  { name: 'AIGC创作', icon: '✨' },
  { name: '平面设计', icon: '🎨' },
  { name: '3D建模', icon: '🧊' },
  { name: '工程设计', icon: '📐' },
  { name: '动画制作', icon: '🎞️' },
  { name: '摄影修图', icon: '📷' },
  { name: '配音音频', icon: '🎙️' },
  { name: '网页开发', icon: '💻' },
  { name: '文档数据', icon: '📄' },
  { name: '翻译润色', icon: '🌐' },
];

const CATEGORY_ICON_MAP = new Map(CATEGORY_TABS.map((tab) => [tab.name, tab.icon] as const));

type SortKey = 'rating' | 'orders' | 'price-asc';

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'rating', label: '评分最高优先' },
  { value: 'orders', label: '接单量最多' },
  { value: 'price-asc', label: '起步价从低到高' },
];

/* ------------------------------------------------------------------ 局部组件 */

interface DesignerCardProps {
  designer: Designer;
}

function DesignerCard({ designer }: DesignerCardProps) {
  const [state, setState] = useState<'idle' | 'loading' | 'sent'>('idle');

  // 对接反馈：本地模拟提交，1.1s 后给出结果
  useEffect(() => {
    if (state !== 'loading') return;
    const timer = window.setTimeout(() => setState('sent'), 1100);
    return () => window.clearTimeout(timer);
  }, [state]);

  return (
    <article className="card card-hover flex h-full flex-col">
      <div className="flex items-start gap-4">
        <span
          aria-hidden="true"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-pill border border-gold-500/40 bg-navy-800 font-serif text-lg text-gold-200"
        >
          {designer.avatar}
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="font-serif text-lg text-slate-50">{designer.name}</h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1 text-gold-300">
              <Star className="h-3.5 w-3.5 fill-gold-400 text-gold-400" aria-hidden="true" />
              {designer.rating.toFixed(1)}
            </span>
            <span>已完成 {designer.orders} 单</span>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {designer.skills.map((skill) => (
          <span
            key={skill}
            className="inline-flex items-center gap-1.5 rounded-pill border border-slate-600/40 bg-navy-900/40 px-2.5 py-1 text-[0.7rem] text-slate-100/80"
          >
            <span aria-hidden="true">{CATEGORY_ICON_MAP.get(skill) ?? '📌'}</span>
            {skill}
          </span>
        ))}
      </div>

      <hr className="gold-divider my-4" />

      <div className="mt-auto">
        <div className="flex items-end justify-between gap-3">
          <span className="text-xs text-slate-400">起步报价</span>
          <span className="font-serif text-lg text-gold-300">
            ¥{designer.price.toLocaleString('zh-CN')}
          </span>
        </div>

        {state === 'sent' ? (
          <button type="button" className="btn btn-outline mt-3 w-full" disabled aria-disabled="true">
            <Check className="h-4 w-4" aria-hidden="true" />
            已发送对接申请
          </button>
        ) : (
          <button
            type="button"
            className={`btn btn-primary mt-3 w-full ${state === 'loading' ? 'is-loading' : ''}`}
            onClick={() => setState('loading')}
            disabled={state === 'loading'}
            aria-disabled={state === 'loading'}
          >
            发起对接
          </button>
        )}
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ 页面 */

export default function Designers() {
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState<SortKey>('rating');
  const [keyword, setKeyword] = useState('');

  const visibleDesigners = DESIGNER_SEEDS.filter((designer) => {
    const term = keyword.trim().toLowerCase();
    const matchCategory = category === 'all' || designer.skills.includes(category);
    const matchKeyword =
      !term ||
      designer.name.toLowerCase().includes(term) ||
      designer.skills.some((skill) => skill.toLowerCase().includes(term));
    return matchCategory && matchKeyword;
  });

  const sortedDesigners = [...visibleDesigners].sort((a, b) => {
    if (sort === 'orders') return b.orders - a.orders;
    if (sort === 'price-asc') return a.price - b.price;
    return b.rating - a.rating;
  });

  const avgRating =
    DESIGNER_SEEDS.reduce((sum, designer) => sum + designer.rating, 0) / DESIGNER_SEEDS.length;

  const hasFilter = category !== 'all' || keyword.trim() !== '';

  function resetFilters() {
    setCategory('all');
    setSort('rating');
    setKeyword('');
  }

  return (
    <div className="container-page pb-24 pt-12 md:pt-16">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <span className="badge">设计师</span>
          <h1 className="section-title mt-4">对口设计师，直接聊、直接交付</h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            10 位设计师覆盖十二大分类，评分与接单量全部公开，对接不经过任何中间人。
          </p>
        </div>
        <Link to="/publish" className="btn btn-primary shrink-0">
          <Plus className="h-4 w-4" aria-hidden="true" />
          发布需求等报价
        </Link>
      </div>

      {/* ---------------------------------------------------------- 筛选栏 */}
      <CaseFilterBar
        tabs={CATEGORY_TABS}
        category={category}
        onCategoryChange={setCategory}
        keyword={keyword}
        onKeywordChange={setKeyword}
        sort={sort}
        onSortChange={(value) => setSort(value as SortKey)}
        sortOptions={SORT_OPTIONS}
        searchPlaceholder="搜索设计师姓名或技能"
        searchLabel="搜索设计师"
      />

      {/* ---------------------------------------------------------- 列表 */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
        <p>
          {hasFilter
            ? `筛选出 ${sortedDesigners.length} 位 · 共 ${DESIGNER_SEEDS.length} 位设计师`
            : `共 ${DESIGNER_SEEDS.length} 位设计师 · 平均评分 ${avgRating.toFixed(
                1,
              )} · 覆盖 12 个分类`}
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

      {sortedDesigners.length > 0 ? (
        <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {sortedDesigners.map((designer) => (
            <DesignerCard key={designer.id} designer={designer} />
          ))}
        </div>
      ) : (
        <div className="card mt-5 flex flex-col items-center justify-center gap-4 py-16 text-center">
          <span aria-hidden="true" className="text-4xl">
            📭
          </span>
          <p className="font-serif text-lg text-slate-50">没有匹配的设计师</p>
          <p className="max-w-sm text-sm leading-relaxed text-slate-400">
            该技能暂时没有在架设计师，换个分类看看，或直接发布需求等人来对接。
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button type="button" className="btn btn-outline" onClick={resetFilters}>
              清空筛选
            </button>
            <Link to="/publish" className="btn btn-primary">
              发布需求
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
