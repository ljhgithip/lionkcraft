import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  Box,
  Camera,
  Clapperboard,
  Code2,
  FileText,
  Film,
  Languages,
  Mic,
  Palette,
  Presentation,
  Ruler,
  Sparkles,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { CaseItem, Category } from '../types';

/* ------------------------------------------------------------------ 静态数据 */

/** 分类数据的复用 Category 语义，仅把 icon 从 emoji 换成 lucide 图标组件 */
type HomeCategory = Omit<Category, 'icon'> & { icon: LucideIcon };

const CATEGORIES: HomeCategory[] = [
  {
    id: 'ppt',
    name: 'PPT/演示',
    icon: Presentation,
    description: '路演、汇报与发布会级演示，含动效图表。',
    subModules: [
      { name: '商业路演', basePrice: 800 },
      { name: '发布会主视觉', basePrice: 1200 },
    ],
  },
  {
    id: 'video',
    name: '视频剪辑',
    icon: Clapperboard,
    description: '短视频、宣传片剪辑与节奏包装。',
    subModules: [
      { name: '短视频剪辑', basePrice: 600 },
      { name: '宣传片包装', basePrice: 1800 },
    ],
  },
  {
    id: 'aigc',
    name: 'AIGC创作',
    icon: Sparkles,
    description: 'AI 绘画、视频与提示词方案快速出稿。',
    subModules: [
      { name: 'AI 商业插画', basePrice: 600 },
      { name: 'AI 短视频', basePrice: 1500 },
    ],
  },
  {
    id: 'graphic',
    name: '平面设计',
    icon: Palette,
    description: '品牌视觉、海报与包装，交付源文件。',
    subModules: [
      { name: '品牌视觉', basePrice: 2600 },
      { name: '海报/包装', basePrice: 900 },
    ],
  },
  {
    id: 'modeling',
    name: '3D建模',
    icon: Box,
    description: '产品渲染、场景建模与三维演示。',
    subModules: [
      { name: '产品静帧渲染', basePrice: 1800 },
      { name: '场景动画', basePrice: 3200 },
    ],
  },
  {
    id: 'engineering',
    name: '工程设计',
    icon: Ruler,
    description: '机械图纸、施工图与工艺方案按规范出图。',
    subModules: [
      { name: '机械结构图', basePrice: 1500 },
      { name: '施工图深化', basePrice: 2000 },
    ],
  },
  {
    id: 'animation',
    name: '动画制作',
    icon: Film,
    description: 'MG 动画、角色动画与动态分镜。',
    subModules: [
      { name: 'MG 动画', basePrice: 1200 },
      { name: '角色动画', basePrice: 2800 },
    ],
  },
  {
    id: 'photo',
    name: '摄影修图',
    icon: Camera,
    description: '商业修图、人像精修与场景合成。',
    subModules: [
      { name: '商业修图', basePrice: 400 },
      { name: '人像精修', basePrice: 800 },
    ],
  },
  {
    id: 'audio',
    name: '配音音频',
    icon: Mic,
    description: '广告配音、有声书与音频后期。',
    subModules: [
      { name: '广告配音', basePrice: 500 },
      { name: '音频后期', basePrice: 1200 },
    ],
  },
  {
    id: 'web',
    name: '网页开发',
    icon: Code2,
    description: '落地页、官网与企业级前端开发。',
    subModules: [
      { name: '落地页开发', basePrice: 2500 },
      { name: '官网定制', basePrice: 6000 },
    ],
  },
  {
    id: 'docs',
    name: '文档数据',
    icon: FileText,
    description: '报告排版、表格建模与数据可视化。',
    subModules: [
      { name: '报告排版', basePrice: 700 },
      { name: '数据可视化', basePrice: 1600 },
    ],
  },
  {
    id: 'translate',
    name: '翻译润色',
    icon: Languages,
    description: '中英互译、专业术语与母语级润色。',
    subModules: [
      { name: '中英互译', basePrice: 300 },
      { name: '母语润色', basePrice: 900 },
    ],
  },
];

const COMPARISON = [
  { label: '价格', middle: '层层加价，预算被稀释', direct: '明码标价，预算直达创作者' },
  { label: '沟通', middle: '需求层层转述，信息损耗', direct: '一对一沟通，需求不失真' },
  { label: '质量', middle: '责任模糊，返工互相推诿', direct: '直接验收，改到满意为止' },
];

const STEPS = [
  { step: '01', title: '发布需求', description: '选分类、填预算与交付时间，2 分钟发布。' },
  { step: '02', title: '智能报价', description: '按子模块基础价即时估算，预算心里有数。' },
  { step: '03', title: '设计师接单', description: '对口设计师直接响应，跳过中间环节。' },
  { step: '04', title: '直接交付', description: '一对一验收交付，平台不抽中间费。' },
];

const STATS = [
  { target: 0, suffix: '', label: '中间商抽成' },
  { target: 12, suffix: '', label: '大需求分类' },
  { target: 24, suffix: 'h', label: '极速响应' },
];

// 静态占位，等 seed 数据就绪后替换
const CASES: CaseItem[] = [
  {
    id: 'case-1',
    title: '新能源品牌发布会主视觉',
    category: '平面设计',
    cover: 'linear-gradient(135deg, rgb(var(--color-navy-700)), rgb(var(--color-surface-base)))',
    price: 3200,
    days: 5,
    highlight: '一稿通过，现场物料同步交付',
  },
  {
    id: 'case-2',
    title: '智能硬件产品 3D 渲染图',
    category: '3D建模',
    cover: 'linear-gradient(140deg, rgb(var(--color-gold-500) / 0.35), rgb(var(--color-navy-800)))',
    price: 4600,
    days: 7,
    highlight: '替代实拍，节省 60% 拍摄成本',
  },
  {
    id: 'case-3',
    title: 'A 轮融资路演 PPT 全案',
    category: 'PPT/演示',
    cover: 'linear-gradient(120deg, rgb(var(--color-navy-600)), rgb(var(--color-gold-500) / 0.28))',
    price: 2600,
    days: 3,
    highlight: '3 天交付，客户连下两轮复购',
  },
];

/* ------------------------------------------------------------------ 局部组件 */

interface SectionHeadProps {
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
}

function SectionHead({ eyebrow, title, description, action }: SectionHeadProps) {
  return (
    <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <span className="text-xs font-medium tracking-[0.28em] text-gold-300">{eyebrow}</span>
        <h2 className="section-title mt-3">{title}</h2>
        {description && (
          <p className="mt-3 text-sm leading-relaxed text-slate-400">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}

/* ------------------------------------------------------------------ 页面 */

interface StatNumberProps {
  target: number;
  suffix?: string;
}

/** 数字递增：进入视口后用 requestAnimationFrame 从 0 缓动到目标值，不依赖第三方库 */
function StatNumber({ target, suffix = '' }: StatNumberProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (typeof IntersectionObserver === 'undefined' || reduced || target === 0) {
      setValue(target);
      return;
    }

    let frame = 0;
    let started = false;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting || started) return;
        started = true;
        observer.disconnect();

        const duration = 1200;
        const startedAt = performance.now();
        const tick = (now: number) => {
          const progress = Math.min((now - startedAt) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          setValue(Math.round(target * eased));
          if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [target]);

  return (
    <p ref={ref} className="gradient-text font-serif text-4xl leading-none">
      {value}
      {suffix}
    </p>
  );
}

export default function Home() {
  // 区块滚动淡入：进入视口后给 .fade-up 加 .is-visible（动画在 index.css 中定义）
  useEffect(() => {
    const targets = document.querySelectorAll<HTMLElement>('.fade-up');

    if (typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div>
      {/* ---------------------------------------------------------- Hero */}
      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div
            className="animate-glow absolute left-1/2 top-[-8%] h-[520px] w-[760px] -translate-x-1/2 rounded-full"
            style={{ backgroundImage: 'radial-gradient(closest-side, var(--color-glow), transparent 72%)' }}
          />
          <div className="animate-glow absolute -right-24 top-10 h-[420px] w-[420px] rounded-full bg-navy-600/30 blur-[90px]" />
          <div className="animate-glow absolute left-[6%] top-28 h-[300px] w-[300px] rounded-full bg-gold-500/20 blur-[100px]" />
          <div className="absolute left-1/3 top-24 h-[260px] w-[520px] rounded-full bg-gold-200/10 blur-[110px]" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold-400/40 to-transparent" />
        </div>

        <div className="container-page relative grid items-center gap-14 py-16 md:py-24 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div>
            <span className="badge">需求直连 · 无中间环节</span>
            <h1 className="mt-6 font-serif text-[2.1rem] leading-[1.2] text-slate-50 sm:text-5xl lg:text-[3.4rem]">
              让好需求，
              <br />
              <span className="gradient-text whitespace-nowrap">直接遇见</span>好设计师
            </h1>
            <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm tracking-[0.18em] text-slate-400">
              <span>去中间商</span>
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-gold-400" />
              <span>价格透明</span>
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-gold-400" />
              <span>直接对接</span>
            </p>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-400">
              从演示文稿、工程设计到 3D 建模与 AI 创作，按分类与子模块明码标价，
              让预算直达真正做事的创作者。
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link to="/publish" className="btn btn-primary">
                立即发布需求
              </Link>
              <Link to="/hall" className="btn btn-outline">
                浏览需求大厅
              </Link>
            </div>
          </div>

          {/* 插画式需求卡：纯 CSS 图形，无外部图片 */}
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <div className="absolute left-1/2 top-1/2 h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold-500/10 blur-[80px]" />
              <div className="absolute inset-2 rounded-full border border-gold-500/20" />
              <div className="absolute inset-14 rounded-full border border-gold-500/10" />
            </div>

            <div className="card card-hover relative">
              <div className="flex items-center justify-between gap-3">
                <span className="badge">新需求</span>
                <span className="text-xs text-slate-400">刚刚 · 需求大厅</span>
              </div>
              <h2 className="mt-5 font-serif text-xl leading-snug text-slate-50 sm:text-2xl">
                品牌年会主视觉 &amp; 20 页演示文稿
              </h2>
              <p className="mt-2 text-sm text-slate-400">PPT/演示 · 含动效建议 · 3 天交付</p>

              <hr className="gold-divider my-6" />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs tracking-[0.16em] text-slate-400">预算</p>
                  <p className="mt-1 font-serif text-2xl text-gold-300">¥1,800</p>
                </div>
                <div>
                  <p className="text-xs tracking-[0.16em] text-slate-400">已响应</p>
                  <p className="mt-1 font-serif text-2xl text-slate-50">3 位</p>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3">
                <div className="flex -space-x-2">
                  {['李', '王', '陈'].map((initial) => (
                    <span
                      key={initial}
                      className="flex h-8 w-8 items-center justify-center rounded-pill border border-gold-500/40 bg-navy-800 font-serif text-xs text-gold-200"
                    >
                      {initial}
                    </span>
                  ))}
                </div>
                <span className="text-xs tracking-[0.1em] text-gold-300">直接对接中 →</span>
              </div>
            </div>

            <div className="card animate-float absolute -bottom-16 -left-6 hidden w-56 p-4 sm:block">
              <div className="flex items-center gap-2">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-gold-400" />
                <span className="text-xs tracking-[0.16em] text-gold-200">直连成交</span>
              </div>
              <p className="mt-2 font-serif text-base text-slate-50">预算 100% 直达设计师</p>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------ 痛点对比 */}
      <section className="container-page fade-up py-16 md:py-24">
        <SectionHead
          eyebrow="为什么直连"
          title="同样的需求，少一层，就差很多"
          description="中间商赚差价的同时也在损耗需求本身。直连平台把定价、沟通与验收交回你和设计师之间。"
        />

        <div className="relative mt-10 grid gap-6 md:grid-cols-2">
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 z-10 hidden h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-pill border border-gold-500/35 bg-surface-base font-serif text-xs tracking-[0.2em] text-gold-200 md:grid"
          >
            VS
          </div>

          <div className="card border-slate-600/40">
            <p className="text-xs tracking-[0.24em] text-slate-400">经过中间商</p>
            <div className="mt-6 space-y-5">
              {COMPARISON.map((item) => (
                <div key={item.label} className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-pill border border-slate-600/60 text-[0.65rem] text-slate-400"
                  >
                    ✕
                  </span>
                  <div>
                    <p className="text-xs tracking-[0.16em] text-slate-400">{item.label}</p>
                    <p className="mt-1 text-sm text-slate-100/80">{item.middle}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card border-gold-500/40">
            <span className="badge">直连平台</span>
            <div className="mt-6 space-y-5">
              {COMPARISON.map((item) => (
                <div key={item.label} className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-pill border border-gold-500/45 bg-gold-500/10 text-[0.65rem] text-gold-300"
                  >
                    ✓
                  </span>
                  <div>
                    <p className="text-xs tracking-[0.16em] text-gold-300">{item.label}</p>
                    <p className="mt-1 text-sm text-slate-50">{item.direct}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------ 分类入口 */}
      <section className="container-page fade-up py-16 md:py-24">
        <SectionHead
          eyebrow="需求分类"
          title="十二大分类，覆盖最常见的创作需求"
          description="每一类都有明确的子模块与基础报价，发布时就能对上价格区间。"
        />

        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
          {CATEGORIES.map((category) => {
            const Icon = category.icon;
            const minPrice = Math.min(...category.subModules.map((item) => item.basePrice));
            return (
              <Link key={category.id} to="/publish" className="card card-hover group flex h-full flex-col">
                <div className="flex items-start justify-between gap-2">
                  <span className="card-icon flex h-10 w-10 shrink-0 items-center justify-center rounded-control border border-gold-500/25 bg-gold-500/10 text-gold-300 sm:h-12 sm:w-12">
                    <Icon className="h-5 w-5 sm:h-[1.35rem] sm:w-[1.35rem]" strokeWidth={1.7} />
                  </span>
                  <span className="text-[0.65rem] tracking-[0.14em] text-slate-400 sm:text-xs">
                    ¥{minPrice.toLocaleString('zh-CN')} 起
                  </span>
                </div>
                <h3 className="mt-4 font-serif text-base text-slate-50 sm:text-lg">
                  {category.name}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-400 sm:text-sm">
                  {category.description}
                </p>
                <span className="mt-auto pt-5 text-[0.7rem] tracking-[0.14em] text-gold-300 sm:text-xs">
                  发布需求 →
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ------------------------------------------------------ 服务流程 */}
      <section className="container-page fade-up py-16 md:py-24">
        <SectionHead
          eyebrow="服务流程"
          title="四步走完，从发布到交付"
          description="没有销售、没有转包，每一步都发生在你和设计师之间。"
        />

        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((item) => (
            <li key={item.step} className="card h-full">
              <span className="gradient-text font-serif text-2xl tracking-[0.12em]">
                {item.step}
              </span>
              <h3 className="mt-3 font-serif text-lg text-slate-50">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.description}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ------------------------------------------------------ 数据亮点 */}
      <section className="container-page fade-up py-8 md:py-12">
        <div className="card grid divide-y divide-gold-500/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {STATS.map((stat) => (
            <div key={stat.label} className="px-4 py-7 text-center sm:py-2">
              <StatNumber target={stat.target} suffix={stat.suffix} />
              <p className="mt-3 text-xs tracking-[0.24em] text-slate-400">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------ 案例预览 */}
      <section className="container-page fade-up py-16 md:py-24">
        <SectionHead
          eyebrow="成功案例"
          title="真实交付，把结果放在明面上"
          description="以下为近期成交案例，价格与周期均为实际数据。"
          action={
            <Link
              to="/cases"
              className="text-xs tracking-[0.16em] text-gold-300 transition-colors hover:text-gold-200"
            >
              查看全部案例 →
            </Link>
          }
        />

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {CASES.map((caseItem) => {
            const isGradient = caseItem.cover.includes('gradient');
            return (
              <article key={caseItem.id} className="card card-hover flex flex-col overflow-hidden p-0">
                <div
                  className="relative flex h-44 items-center justify-center overflow-hidden"
                  style={
                    isGradient
                      ? { backgroundImage: caseItem.cover }
                      : {
                          backgroundImage:
                            'linear-gradient(135deg, rgb(var(--color-navy-700)), rgb(var(--color-surface-base)))',
                        }
                  }
                >
                  {!isGradient && <span className="text-5xl">{caseItem.cover}</span>}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      backgroundImage:
                        'linear-gradient(to top, rgb(var(--color-slate-900) / 0.7), transparent 60%)',
                    }}
                  />
                  <span className="badge absolute left-4 top-4">{caseItem.category}</span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-serif text-lg leading-snug text-slate-50">
                    {caseItem.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    {caseItem.highlight}
                  </p>
                  <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                    <span className="text-xs text-slate-400">{caseItem.days} 天交付</span>
                    <span className="font-serif text-lg text-gold-300">
                      ¥{caseItem.price.toLocaleString('zh-CN')}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* ---------------------------------------------------------- 底部 CTA */}
      <section className="container-page fade-up pb-10">
        <div className="card relative overflow-hidden px-6 py-14 text-center sm:px-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                'radial-gradient(60% 120% at 50% 0%, rgb(var(--color-gold-500) / 0.18), transparent 70%)',
            }}
          />
          <span className="badge relative">现在开始</span>
          <h2 className="section-title relative mt-5">把需求说清楚，剩下的交给对口设计师</h2>
          <p className="relative mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-400">
            2 分钟发布需求，24 小时内获得报价与匹配建议，成交不经过任何中间环节。
          </p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/publish" className="btn btn-primary">
              立即发布需求
            </Link>
            <Link to="/hall" className="btn btn-outline">
              浏览需求大厅
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
