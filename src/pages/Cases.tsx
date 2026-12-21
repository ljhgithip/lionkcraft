import { useMemo, useState } from 'react';
import { CircleDollarSign, Layers, Plus, Timer } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CaseCard, CaseFilterBar, CaseModal } from '../components/case';
import { CASE_SEEDS } from '../data/seed';
import type { CaseItem } from '../types';

/* ------------------------------------------------------------------ 静态配置 */

/** 分类标签内置在页内，name 与 catalog.ts 的 12 个分类名保持一致 */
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

type SortKey = 'featured' | 'price-desc' | 'price-asc' | 'days-asc';

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'featured', label: '精选排序' },
  { value: 'price-desc', label: '成交价从高到低' },
  { value: 'price-asc', label: '成交价从低到高' },
  { value: 'days-asc', label: '交付最快优先' },
];

/* ------------------------------------------------------------------ 页面 */

export default function Cases() {
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState<SortKey>('featured');
  const [keyword, setKeyword] = useState('');
  const [activeCase, setActiveCase] = useState<CaseItem | null>(null);

  /** 数据概览：成交总额 / 平均交付 / 覆盖分类，直接从同一份 seed 推导 */
  const stats = useMemo(() => {
    const total = CASE_SEEDS.reduce((sum, item) => sum + item.price, 0);
    const avgDays = CASE_SEEDS.reduce((sum, item) => sum + item.days, 0) / CASE_SEEDS.length;
    const categories = new Set(CASE_SEEDS.map((item) => item.category));

    return {
      total,
      avgDays: Math.round(avgDays * 10) / 10,
      categories: categories.size,
    };
  }, []);

  const visibleCases = useMemo(() => {
    const term = keyword.trim().toLowerCase();

    const filtered = CASE_SEEDS.filter((item) => {
      const matchCategory = category === 'all' || item.category === category;
      const matchKeyword =
        !term ||
        item.title.toLowerCase().includes(term) ||
        item.highlight.toLowerCase().includes(term) ||
        item.category.toLowerCase().includes(term);
      return matchCategory && matchKeyword;
    });

    if (sort === 'price-desc') return [...filtered].sort((a, b) => b.price - a.price);
    if (sort === 'price-asc') return [...filtered].sort((a, b) => a.price - b.price);
    if (sort === 'days-asc') return [...filtered].sort((a, b) => a.days - b.days);
    return filtered;
  }, [category, sort, keyword]);

  const hasFilter = category !== 'all' || keyword.trim() !== '' || sort !== 'featured';

  function resetFilters() {
    setCategory('all');
    setSort('featured');
    setKeyword('');
  }

  return (
    <div className="container-page pb-24 pt-12 md:pt-16">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <span className="badge">成功案例</span>
          <h1 className="section-title mt-4">真实交付，把结果放在明面上</h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            以下案例均来自直连成交，价格与交付周期是实际数据，不经过任何中间环节加价。
          </p>
        </div>
        <Link to="/publish" className="btn btn-primary shrink-0">
          <Plus className="h-4 w-4" aria-hidden="true" />
          发布需求
        </Link>
      </div>

      {/* ---------------------------------------------------------- 数据概览 */}
      <div className="card mt-8 grid divide-y divide-gold-500/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="flex items-center justify-center gap-3 px-4 py-6 text-center">
          <CircleDollarSign className="h-5 w-5 shrink-0 text-gold-400" aria-hidden="true" />
          <div className="text-left">
            <p className="gradient-text font-serif text-2xl leading-none">
              ¥{stats.total.toLocaleString('zh-CN')}
            </p>
            <p className="mt-2 text-xs tracking-[0.2em] text-slate-400">累计成交额</p>
          </div>
        </div>
        <div className="flex items-center justify-center gap-3 px-4 py-6 text-center">
          <Timer className="h-5 w-5 shrink-0 text-gold-400" aria-hidden="true" />
          <div className="text-left">
            <p className="gradient-text font-serif text-2xl leading-none">{stats.avgDays} 天</p>
            <p className="mt-2 text-xs tracking-[0.2em] text-slate-400">平均交付周期</p>
          </div>
        </div>
        <div className="flex items-center justify-center gap-3 px-4 py-6 text-center">
          <Layers className="h-5 w-5 shrink-0 text-gold-400" aria-hidden="true" />
          <div className="text-left">
            <p className="gradient-text font-serif text-2xl leading-none">
              {stats.categories} 类
            </p>
            <p className="mt-2 text-xs tracking-[0.2em] text-slate-400">覆盖需求分类</p>
          </div>
        </div>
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
      />

      {/* ---------------------------------------------------------- 列表 */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
        <p>
          {hasFilter
            ? `筛选出 ${visibleCases.length} 条 · 共 ${CASE_SEEDS.length} 条案例`
            : `共 ${CASE_SEEDS.length} 条案例`}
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

      {visibleCases.length > 0 ? (
        <div className="mt-5 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {visibleCases.map((caseItem) => (
            <CaseCard key={caseItem.id} caseItem={caseItem} onOpen={setActiveCase} />
          ))}
        </div>
      ) : (
        <div className="card mt-5 flex flex-col items-center justify-center gap-4 py-16 text-center">
          <span aria-hidden="true" className="text-4xl">
            📭
          </span>
          <p className="font-serif text-lg text-slate-50">没有匹配的案例</p>
          <p className="max-w-sm text-sm leading-relaxed text-slate-400">
            换个分类或关键词试试，也可以清空筛选查看全部 {CASE_SEEDS.length} 条成交案例。
          </p>
          <button type="button" className="btn btn-outline" onClick={resetFilters}>
            清空筛选
          </button>
        </div>
      )}

      {activeCase && <CaseModal caseItem={activeCase} onClose={() => setActiveCase(null)} />}
    </div>
  );
}
