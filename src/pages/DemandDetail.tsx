import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CircleDollarSign,
  Clock,
  Copy,
  Layers,
  Tag,
  Timer,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { CaseCard } from '../components/case';
import { CASE_SEEDS } from '../data/seed';
import type { Demand, DemandComplexity, DemandStatus } from '../types';

/* ------------------------------------------------------------------ 本地数据源 */

/** 需求只从 localStorage 只读，写入由发布页负责；键名与 useDemandStore 保持一致 */
const STORAGE_KEY = 'linkcraft_demands_v2';

function readDemands(): Demand[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? (parsed as Demand[]) : [];
  } catch {
    return [];
  }
}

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

/** 分类名 → emoji，与 catalog.ts 的图标保持一致 */
const CATEGORY_ICONS: Record<string, string> = {
  'PPT/演示': '📊',
  视频剪辑: '🎬',
  AIGC创作: '✨',
  平面设计: '🎨',
  '3D建模': '🧊',
  工程设计: '📐',
  动画制作: '🎞️',
  摄影修图: '📷',
  配音音频: '🎙️',
  网页开发: '💻',
  文档数据: '📄',
  翻译润色: '🌐',
};

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/* ------------------------------------------------------------------ 工具函数 */

/** 2026-12-28 → 2026.12.28 */
function formatDate(date: string): string {
  return date.replace(/-/g, '.');
}

/** ISO 时间戳 → 2026.12.21 14:05 */
function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '时间未知';

  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())} ${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`;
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

interface InfoItemProps {
  icon: typeof Clock;
  label: string;
  value: string;
  hint?: string;
}

function InfoItem({ icon: Icon, label, value, hint }: InfoItemProps) {
  return (
    <div className="rounded-control border border-slate-600/35 bg-navy-900/35 px-4 py-3">
      <p className="flex items-center gap-1.5 text-[0.7rem] tracking-[0.14em] text-slate-400">
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        {label}
      </p>
      <p className="mt-1.5 font-serif text-base text-slate-50">{value}</p>
      {hint && <p className="mt-1 text-[0.7rem] text-gold-300/80">{hint}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ 页面 */

export default function DemandDetail() {
  const { id } = useParams<{ id: string }>();

  const demand = useMemo(() => {
    if (!id) return undefined;
    return readDemands().find((item) => item.id === id);
  }, [id]);

  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [copyState, setCopyState] = useState<'idle' | 'ok' | 'fail'>('idle');

  // 接单反馈：本地模拟提交，1.1s 后给出结果
  useEffect(() => {
    if (!applying) return;
    const timer = window.setTimeout(() => {
      setApplying(false);
      setApplied(true);
    }, 1100);
    return () => window.clearTimeout(timer);
  }, [applying]);

  // 复制反馈文案 2s 后自动还原
  useEffect(() => {
    if (copyState === 'idle') return;
    const timer = window.setTimeout(() => setCopyState('idle'), 2000);
    return () => window.clearTimeout(timer);
  }, [copyState]);

  const relatedCases = useMemo(() => {
    if (!demand) return [];
    const same = CASE_SEEDS.filter((item) => item.category === demand.category);
    if (same.length >= 3) return same.slice(0, 3);
    const rest = CASE_SEEDS.filter((item) => item.category !== demand.category).slice(
      0,
      3 - same.length,
    );
    return [...same, ...rest];
  }, [demand]);

  function handleCopy() {
    const url = window.location.href;

    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(url)
        .then(() => setCopyState('ok'))
        .catch(() => setCopyState('fail'));
      return;
    }

    setCopyState('fail');
  }

  /* ---------------------------------------------------------------- 未找到 */
  if (!demand) {
    return (
      <div className="container-page pb-24 pt-12 md:pt-16">
        <Link
          to="/hall"
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 transition-colors hover:text-gold-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          返回需求大厅
        </Link>

        <div className="card mt-6 flex flex-col items-center justify-center gap-4 py-20 text-center">
          <span aria-hidden="true" className="text-4xl">
            📭
          </span>
          <p className="font-serif text-lg text-slate-50">这条需求不存在或已被删除</p>
          <p className="max-w-sm text-sm leading-relaxed text-slate-400">
            需求可能已被发布方撤回，去大厅看看还有哪些正在招募设计师。
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/hall" className="btn btn-primary">
              去需求大厅
            </Link>
            <Link to="/publish" className="btn btn-outline">
              发布我的需求
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const statusMeta = STATUS_META[demand.status];
  const categoryIcon = CATEGORY_ICONS[demand.category] ?? '📌';
  const isOpen = demand.status === 'pending';

  return (
    <div className="container-page pb-24 pt-12 md:pt-16">
      <Link
        to="/hall"
        className="inline-flex items-center gap-1.5 text-xs text-slate-400 transition-colors hover:text-gold-200"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        返回需求大厅
      </Link>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:gap-8">
        {/* ------------------------------------------------------ 左侧：需求内容 */}
        <div>
          <div className="card">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-pill border border-gold-500/25 bg-gold-500/10 px-2.5 py-1 text-[0.7rem] text-gold-200">
                <span aria-hidden="true">{categoryIcon}</span>
                {demand.category}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-pill border px-2.5 py-1 text-[0.7rem] ${statusMeta.chip}`}
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${statusMeta.dot}`}
                />
                {statusMeta.label}
              </span>
            </div>

            <h1 className="mt-5 font-serif text-2xl leading-snug text-slate-50 sm:text-3xl">
              {demand.title}
            </h1>

            <div className="mt-4 flex flex-wrap gap-2 text-[0.7rem] text-slate-400">
              <span className="inline-flex items-center gap-1.5 rounded-control border border-slate-600/40 px-2 py-1">
                <Tag className="h-3 w-3" aria-hidden="true" />
                {demand.subModule}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-control border border-slate-600/40 px-2 py-1">
                <Layers className="h-3 w-3" aria-hidden="true" />
                复杂度 · {COMPLEXITY_LABEL[demand.complexity]}
              </span>
            </div>

            <hr className="gold-divider my-6" />

            <div className="grid gap-3 sm:grid-cols-2">
              <InfoItem
                icon={CircleDollarSign}
                label="预算"
                value={`¥${demand.budget.toLocaleString('zh-CN')}`}
                hint="税前，直接支付给设计师"
              />
              <InfoItem
                icon={CalendarDays}
                label="截止时间"
                value={formatDate(demand.deadline)}
                hint={deadlineHint(demand.deadline)}
              />
              <InfoItem
                icon={Timer}
                label="期望交付"
                value={`${demand.deliveryTime} 天`}
                hint="自接单起算"
              />
              <InfoItem
                icon={Clock}
                label="发布时间"
                value={formatDateTime(demand.createdAt)}
                hint={`需求编号 ${demand.id}`}
              />
            </div>
          </div>

          <div className="card mt-5">
            <h2 className="font-serif text-lg text-slate-50">需求描述</h2>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-100/85">
              {demand.description}
            </p>

            <hr className="gold-divider my-5" />

            <p className="text-[0.7rem] tracking-[0.14em] text-slate-400">附件 / 参考说明</p>
            {demand.attachments.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {demand.attachments.map((attachment) => (
                  <span
                    key={attachment}
                    className="inline-flex items-center gap-1.5 rounded-control border border-gold-500/25 bg-gold-500/10 px-2.5 py-1 text-xs text-gold-200"
                  >
                    <Tag className="h-3 w-3" aria-hidden="true" />
                    {attachment}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-400">发布方暂未提供附件，可在对接时索取。</p>
            )}
          </div>

          {/* ---------------------------------------------------- 同类案例 */}
          <section className="mt-8">
            <div className="flex items-end justify-between gap-3">
              <h2 className="section-title text-lg sm:text-xl">同类成交案例</h2>
              <Link
                to="/cases"
                className="text-xs tracking-[0.16em] text-gold-300 transition-colors hover:text-gold-200"
              >
                查看全部案例 →
              </Link>
            </div>
            <div className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {relatedCases.map((caseItem) => (
                <CaseCard key={caseItem.id} caseItem={caseItem} />
              ))}
            </div>
          </section>
        </div>

        {/* ------------------------------------------------------ 右侧：对接面板 */}
        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <div className="card">
            <p className="text-[0.7rem] tracking-[0.16em] text-slate-400">预算</p>
            <p className="mt-2 font-serif text-3xl text-gold-300">
              ¥{demand.budget.toLocaleString('zh-CN')}
            </p>

            <div className="mt-4 flex items-center justify-between gap-3 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Timer className="h-3.5 w-3.5" aria-hidden="true" />
                {formatDate(demand.deadline)} 截止
              </span>
              <span className="text-gold-300/90">{deadlineHint(demand.deadline)}</span>
            </div>

            <hr className="gold-divider my-5" />

            {applied ? (
              <div className="rounded-control border border-gold-500/35 bg-gold-500/10 px-4 py-4 text-center">
                <span className="mx-auto flex h-9 w-9 items-center justify-center rounded-pill border border-gold-400/60 bg-gold-500/15 text-gold-200">
                  <Check className="h-4 w-4" aria-hidden="true" />
                </span>
                <p className="mt-2 text-sm text-gold-200">对接申请已提交</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  发布方确认后会直接与你联系，无需再经过平台。
                </p>
              </div>
            ) : (
              <button
                type="button"
                className={`btn btn-primary w-full ${applying ? 'is-loading' : ''}`}
                onClick={() => setApplying(true)}
                disabled={applying || !isOpen}
                aria-disabled={applying || !isOpen}
              >
                {isOpen ? '我要接单' : '该需求已停止招募'}
              </button>
            )}

            {!applied && !isOpen && (
              <p className="mt-2 text-center text-xs text-slate-400">
                当前状态为「{statusMeta.label}」，无法提交新的对接申请。
              </p>
            )}

            <button type="button" className="btn btn-outline mt-3 w-full" onClick={handleCopy}>
              <Copy className="h-4 w-4" aria-hidden="true" />
              {copyState === 'ok' ? '链接已复制' : copyState === 'fail' ? '复制失败，请手动复制' : '复制需求链接'}
            </button>

            <p className="mt-3 text-center text-[0.7rem] leading-relaxed text-slate-400">
              金额与需求内容公开可见，成交不收取中间费用。
            </p>
          </div>

          <div className="card mt-4">
            <h3 className="text-sm font-medium tracking-[0.14em] text-gold-200">对接小提示</h3>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-400">
              <li>· 先确认交付物与修改轮次，再谈具体报价</li>
              <li>· 对照截止时间倒推排期，加急需提前说明</li>
              <li>· 交付建议分阶段确认，避免最后一次性返工</li>
            </ul>
          </div>

          <Link to="/publish" className="btn btn-outline mt-4 w-full">
            我也有需求，去发布
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </aside>
      </div>
    </div>
  );
}
