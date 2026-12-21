import { useEffect, useMemo, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  CircleDollarSign,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { CATEGORIES, estimatePrice } from '../data/catalog';
import { useDemandStore } from '../store/useDemandStore';
import type { DemandComplexity } from '../types';

/* ------------------------------------------------------------------ 静态配置 */

const STEPS = [
  { id: 1, title: '需求信息', caption: '标题与分类' },
  { id: 2, title: '需求详情', caption: '描述与时间' },
  { id: 3, title: '预算附件', caption: '报价与提交' },
];

const COMPLEXITY_LABEL: Record<DemandComplexity, string> = {
  simple: '简单',
  standard: '中等',
  complex: '复杂',
};

const COMPLEXITY_OPTIONS: { value: DemandComplexity; label: string; description: string }[] = [
  { value: 'simple', label: '简单', description: '需求明确，一次性成型' },
  { value: 'standard', label: '中等', description: '需要少量方向调整' },
  { value: 'complex', label: '复杂', description: '多轮打磨或长周期交付' },
];

interface FormState {
  title: string;
  category: string;
  subModule: string;
  description: string;
  complexity: DemandComplexity;
  deliveryTime: string;
  deadline: string;
  budget: string;
  attachmentNote: string;
}

type FieldKey = keyof Omit<FormState, 'complexity' | 'attachmentNote'>;
type FormErrors = Partial<Record<FieldKey, string>>;

/** 每一步需要校验的字段，用于分步推进与提交时定位到出错步骤 */
const STEP_FIELDS: FieldKey[][] = [
  ['title', 'category', 'subModule'],
  ['description', 'deliveryTime', 'deadline'],
  ['budget'],
];

/* ------------------------------------------------------------------ 工具函数 */

/** 本地时区的今天（YYYY-MM-DD），避免 toISOString 的 UTC 偏移 */
function todayISO(): string {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function pickErrors(source: FormErrors, keys: FieldKey[]): FormErrors {
  const scoped: FormErrors = {};
  keys.forEach((key) => {
    if (source[key]) scoped[key] = source[key];
  });
  return scoped;
}

/**
 * 本地规则的「AI 需求优化」：不联网、不调用模型，
 * 只把零散描述整理成分段结构，并补上交付格式 / 风格 / 数量等提示词。
 */
function buildOptimizedDescription(
  raw: string,
  categoryName: string,
  subModuleName: string,
  complexity: DemandComplexity,
  deliveryTime: string,
): string {
  const base = raw.trim().replace(/\n{3,}/g, '\n\n');
  const subject = subModuleName ? `${categoryName} · ${subModuleName}` : categoryName || '设计交付';
  const days = Number(deliveryTime) > 0 ? `${deliveryTime} 天` : '按截止时间交付';

  return [
    '【需求概述】',
    base,
    '',
    '【交付要求】',
    `- 交付物：${subject} 成品 + 可编辑源文件`,
    '- 交付格式：源文件 + 通用格式（图片 PNG / PDF，视频 MP4，文档 PDF / DOCX）',
    '- 风格方向：贴合该分类的主流商业风格，正式干净，避免过度装饰',
    '- 修改轮次：含 2 轮免费修改，超出部分另行沟通',
    '',
    '【数量与规格】',
    '- 数量：默认 1 套，如需多版本 / 多尺寸请在概述中注明',
    '- 规格：尺寸、时长或页数按实际使用场景提供，未注明时按常用规格交付',
    '',
    '【时间与验收】',
    `- 期望交付：${days}`,
    `- 复杂度定位：${COMPLEXITY_LABEL[complexity]}`,
    '- 验收标准：关键信息无错漏、可直接对外发布，初稿提前 24 小时确认',
    '',
    '【参考与备注】',
    '- 参考素材：如有品牌 VI、往期作品或竞品参考，请在附件说明中补充',
  ].join('\n');
}

/* ------------------------------------------------------------------ 局部组件 */

interface FieldProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
  action?: ReactNode;
}

function Field({ id, label, required, hint, error, children, action }: FieldProps) {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm text-slate-100">
          {label}
          {required && (
            <span aria-hidden="true" className="ml-1 text-gold-400">
              *
            </span>
          )}
        </label>
        {action}
        {!action && hint && <span className="text-xs text-slate-400">{hint}</span>}
      </div>
      <div className="mt-2">{children}</div>
      {error && (
        <p className="mt-2 flex items-center gap-1.5 text-xs text-gold-300">
          <span aria-hidden="true">·</span>
          {error}
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ 页面 */

export default function PublishDemand() {
  const navigate = useNavigate();
  const { addDemand } = useDemandStore();

  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [form, setForm] = useState<FormState>({
    title: '',
    category: '',
    subModule: '',
    description: '',
    complexity: 'standard',
    deliveryTime: '',
    deadline: '',
    budget: '',
    attachmentNote: '',
  });

  const selectedCategory = CATEGORIES.find((item) => item.name === form.category);
  const selectedSubModule = selectedCategory?.subModules.find((item) => item.name === form.subModule);

  /** 智能报价：分类 / 子模块 / 复杂度 / 截止日期齐备即可估算 */
  const estimate = useMemo(() => {
    if (!selectedSubModule || !form.deadline) return null;
    return estimatePrice(selectedSubModule.basePrice, form.complexity, form.deadline);
  }, [selectedSubModule, form.complexity, form.deadline]);

  // 提交成功后的跳转（留出提示展示时间）
  useEffect(() => {
    if (!submitted) return;
    const timer = window.setTimeout(() => navigate('/hall'), 1500);
    return () => window.clearTimeout(timer);
  }, [submitted, navigate]);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function clearErrors(keys: FieldKey[]) {
    setErrors((prev) => {
      const next = { ...prev };
      keys.forEach((key) => {
        delete next[key];
      });
      return next;
    });
  }

  function validate(): FormErrors {
    const next: FormErrors = {};

    if (!form.title.trim()) next.title = '请填写需求标题';
    else if (form.title.trim().length < 6) next.title = '标题至少 6 个字，便于设计师快速判断';

    if (!form.category) next.category = '请选择一级分类';
    if (!form.subModule) next.subModule = '请选择子模块';

    if (!form.description.trim()) next.description = '请描述你的需求内容';
    else if (form.description.trim().length < 20) next.description = '描述建议不少于 20 字，减少来回确认';

    const days = Number(form.deliveryTime);
    if (!form.deliveryTime.trim() || !Number.isFinite(days) || days <= 0) {
      next.deliveryTime = '请填写期望交付天数';
    }

    if (!form.deadline) next.deadline = '请选择截止日期';
    else if (form.deadline < todayISO()) next.deadline = '截止日期不能早于今天';

    const budget = Number(form.budget);
    if (!form.budget.trim() || !Number.isFinite(budget) || budget <= 0) {
      next.budget = '请填写预算金额';
    }

    return next;
  }

  function handleNext() {
    const scoped = pickErrors(validate(), STEP_FIELDS[step - 1]);
    if (Object.keys(scoped).length > 0) {
      setErrors(scoped);
      return;
    }
    setErrors({});
    setStep((prev) => Math.min(prev + 1, STEPS.length));
  }

  function handleBack() {
    setErrors({});
    setStep((prev) => Math.max(prev - 1, 1));
  }

  function handleCategoryChange(value: string) {
    setForm((prev) => ({ ...prev, category: value, subModule: '' }));
    clearErrors(['category', 'subModule']);
  }

  function handleOptimize() {
    if (!form.description.trim()) {
      setErrors((prev) => ({ ...prev, description: '先写几句原始需求，再交给 AI 整理' }));
      return;
    }

    update(
      'description',
      buildOptimizedDescription(
        form.description,
        form.category || '所选分类',
        form.subModule,
        form.complexity,
        form.deliveryTime,
      ),
    );
    clearErrors(['description']);
  }

  function handleFillBudget() {
    if (!estimate) return;
    update('budget', String(Math.round((estimate.min + estimate.max) / 2)));
    clearErrors(['budget']);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // 前两步按回车等同于「下一步」，避免跳过填写
    if (step < STEPS.length) {
      handleNext();
      return;
    }

    const all = validate();
    if (Object.keys(all).length > 0) {
      setErrors(all);
      const firstStep = STEP_FIELDS.findIndex((fields) => fields.some((key) => all[key]));
      if (firstStep >= 0) setStep(firstStep + 1);
      return;
    }

    addDemand({
      title: form.title.trim(),
      category: form.category,
      subModule: form.subModule,
      description: form.description.trim(),
      budget: Number(form.budget),
      deadline: form.deadline,
      deliveryTime: Number(form.deliveryTime),
      complexity: form.complexity,
      status: 'pending',
      attachments: form.attachmentNote.trim() ? [form.attachmentNote.trim()] : [],
    });

    setSubmitted(true);
  }

  return (
    <div className="container-page pb-24 pt-12 md:pt-16">
      <div className="max-w-2xl">
        <span className="badge">发布需求 · 2 分钟</span>
        <h1 className="section-title mt-4">把需求说清楚，剩下的交给对口设计师</h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-400">
          选分类、填预算与截止时间，系统会按子模块基础价给出建议报价区间；提交后需求直接进入大厅，无中间环节。
        </p>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:gap-8">
        {/* ------------------------------------------------------ 表单主体 */}
        <form onSubmit={handleSubmit} noValidate>
          <ol className="grid grid-cols-3 gap-2 sm:gap-3">
            {STEPS.map((item) => {
              const isActive = item.id === step;
              const isDone = item.id < step;
              return (
                <li
                  key={item.id}
                  aria-current={isActive ? 'step' : undefined}
                  className={`rounded-card border px-3 py-3 transition-colors sm:px-4 ${
                    isActive
                      ? 'border-gold-500/60 bg-gold-500/10'
                      : 'border-slate-600/40 bg-navy-900/30'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-pill border text-xs ${
                        isActive || isDone
                          ? 'border-gold-400/70 bg-gold-500/15 text-gold-200'
                          : 'border-slate-600/60 text-slate-400'
                      }`}
                    >
                      {isDone ? <Check className="h-3.5 w-3.5" /> : item.id}
                    </span>
                    <span
                      className={`truncate text-xs sm:text-sm ${
                        isActive ? 'text-gold-200' : 'text-slate-100/80'
                      }`}
                    >
                      {item.title}
                    </span>
                  </div>
                  <p className="mt-1.5 hidden text-xs text-slate-400 sm:block">{item.caption}</p>
                </li>
              );
            })}
          </ol>

          <div className="card mt-5 space-y-6">
            {/* 步骤 1：需求信息 */}
            {step === 1 && (
              <>
                <Field id="title" label="需求标题" required error={errors.title} hint="一句话说清要做什么">
                  <input
                    id="title"
                    type="text"
                    className="input-field"
                    placeholder="例：品牌年会主视觉 & 20 页演示文稿"
                    maxLength={40}
                    value={form.title}
                    onChange={(event) => {
                      update('title', event.target.value);
                      clearErrors(['title']);
                    }}
                    aria-invalid={Boolean(errors.title)}
                  />
                </Field>

                <div className="grid gap-6 sm:grid-cols-2">
                  <Field id="category" label="一级分类" required error={errors.category}>
                    <div className="relative">
                      <select
                        id="category"
                        className="input-field pr-10 [&>option]:bg-navy-800 [&>option]:text-slate-100"
                        value={form.category}
                        onChange={(event) => handleCategoryChange(event.target.value)}
                        aria-invalid={Boolean(errors.category)}
                      >
                        <option value="">请选择分类</option>
                        {CATEGORIES.map((category) => (
                          <option key={category.id} value={category.name}>
                            {category.icon} {category.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        aria-hidden="true"
                        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      />
                    </div>
                  </Field>

                  <Field id="subModule" label="子模块" required error={errors.subModule}>
                    <div className="relative">
                      <select
                        id="subModule"
                        className="input-field pr-10 [&>option]:bg-navy-800 [&>option]:text-slate-100"
                        value={form.subModule}
                        onChange={(event) => {
                          update('subModule', event.target.value);
                          clearErrors(['subModule']);
                        }}
                        disabled={!selectedCategory}
                        aria-invalid={Boolean(errors.subModule)}
                      >
                        <option value="">
                          {selectedCategory ? '请选择子模块' : '请先选择分类'}
                        </option>
                        {selectedCategory?.subModules.map((subModule) => (
                          <option key={subModule.name} value={subModule.name}>
                            {subModule.name}（¥{subModule.basePrice} 起）
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        aria-hidden="true"
                        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      />
                    </div>
                  </Field>
                </div>

                <Field id="complexity" label="复杂度" required hint="影响报价系数">
                  <div id="complexity" role="radiogroup" aria-label="复杂度" className="grid gap-3 sm:grid-cols-3">
                    {COMPLEXITY_OPTIONS.map((option) => (
                      <label key={option.value} className="cursor-pointer">
                        <input
                          type="radio"
                          name="complexity"
                          value={option.value}
                          checked={form.complexity === option.value}
                          onChange={() => update('complexity', option.value)}
                          className="peer sr-only"
                        />
                        <span className="flex h-full flex-col gap-1 rounded-control border border-slate-600/55 bg-navy-900/40 p-4 text-slate-100 transition-colors peer-checked:border-gold-500/70 peer-checked:bg-gold-500/10 peer-checked:text-gold-200 peer-checked:shadow-inset-gold peer-focus-visible:ring-2 peer-focus-visible:ring-gold-400/60">
                          <span className="text-sm font-medium">{option.label}</span>
                          <span className="text-xs leading-relaxed text-slate-400">
                            {option.description}
                          </span>
                        </span>
                      </label>
                    ))}
                  </div>
                </Field>
              </>
            )}

            {/* 步骤 2：需求详情 */}
            {step === 2 && (
              <>
                <Field
                  id="description"
                  label="需求详细描述"
                  required
                  error={errors.description}
                  action={
                    <span className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleOptimize}
                        className="btn btn-outline h-8 gap-1.5 px-3 text-[0.7rem] tracking-normal"
                      >
                        <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                        AI 优化描述
                      </button>
                      <span className="badge">AI 辅助</span>
                    </span>
                  }
                >
                  <textarea
                    id="description"
                    className="input-field"
                    rows={9}
                    maxLength={1200}
                    placeholder="说明使用场景、交付物、风格偏好与参考资料，越具体越容易一次做对。"
                    value={form.description}
                    onChange={(event) => {
                      update('description', event.target.value);
                      clearErrors(['description']);
                    }}
                    aria-invalid={Boolean(errors.description)}
                  />
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
                    <span>本地规则整理，不联网、不消耗额度</span>
                    <span>{form.description.length} / 1200</span>
                  </div>
                </Field>

                <div className="grid gap-6 sm:grid-cols-2">
                  <Field
                    id="deliveryTime"
                    label="期望交付时间"
                    required
                    error={errors.deliveryTime}
                    hint="自接单起算"
                  >
                    <div className="relative">
                      <input
                        id="deliveryTime"
                        type="number"
                        min={1}
                        max={90}
                        inputMode="numeric"
                        className="input-field pr-10"
                        placeholder="7"
                        value={form.deliveryTime}
                        onChange={(event) => {
                          update('deliveryTime', event.target.value);
                          clearErrors(['deliveryTime']);
                        }}
                        aria-invalid={Boolean(errors.deliveryTime)}
                      />
                      <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                        天
                      </span>
                    </div>
                  </Field>

                  <Field id="deadline" label="截止时间" required error={errors.deadline}>
                    <input
                      id="deadline"
                      type="date"
                      min={todayISO()}
                      className="input-field"
                      value={form.deadline}
                      onChange={(event) => {
                        update('deadline', event.target.value);
                        clearErrors(['deadline']);
                      }}
                      aria-invalid={Boolean(errors.deadline)}
                    />
                  </Field>
                </div>
              </>
            )}

            {/* 步骤 3：预算与附件 */}
            {step === 3 && (
              <>
                <Field
                  id="budget"
                  label="预算报价"
                  required
                  error={errors.budget}
                  hint={estimate ? '可直接采用建议区间中位数' : '金额为税前，单位元'}
                >
                  <div className="relative">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-gold-300"
                    >
                      ¥
                    </span>
                    <input
                      id="budget"
                      type="number"
                      min={1}
                      step={1}
                      inputMode="numeric"
                      className="input-field pl-9"
                      placeholder="800"
                      value={form.budget}
                      onChange={(event) => {
                        update('budget', event.target.value);
                        clearErrors(['budget']);
                      }}
                      aria-invalid={Boolean(errors.budget)}
                    />
                  </div>
                  {estimate && (
                    <button
                      type="button"
                      onClick={handleFillBudget}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs text-gold-300 transition-colors hover:text-gold-200"
                    >
                      <CircleDollarSign className="h-3.5 w-3.5" aria-hidden="true" />
                      一键填入建议预算 ¥{Math.round((estimate.min + estimate.max) / 2).toLocaleString('zh-CN')}
                    </button>
                  )}
                </Field>

                <Field
                  id="attachmentNote"
                  label="附件 / 参考说明"
                  hint="选填，仅记录文件名或参考描述"
                >
                  <input
                    id="attachmentNote"
                    type="text"
                    className="input-field"
                    placeholder="例：品牌VI.pdf、竞品参考见需求描述"
                    maxLength={80}
                    value={form.attachmentNote}
                    onChange={(event) => update('attachmentNote', event.target.value)}
                  />
                </Field>

                <hr className="gold-divider" />

                <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-gold-300" aria-hidden="true" />
                    提交后进入需求大厅，状态为「待匹配」
                  </span>
                  <span>{form.category || '未选分类'}{form.subModule ? ` · ${form.subModule}` : ''}</span>
                </div>
              </>
            )}

            {/* 步骤切换 */}
            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                className="btn btn-outline"
                onClick={handleBack}
                disabled={step === 1}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                上一步
              </button>

              {step < STEPS.length ? (
                <button type="button" className="btn btn-primary" onClick={handleNext}>
                  下一步
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button type="submit" className="btn btn-primary">
                  提交需求
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </form>

        {/* ------------------------------------------------------ 报价助手 */}
        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <div className="card">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-serif text-lg text-slate-50">智能报价助手</h2>
              <span className="badge">实时估算</span>
            </div>

            {!selectedSubModule ? (
              <p className="mt-4 text-sm leading-relaxed text-slate-400">
                选择分类与子模块后，这里会按基础价给出建议报价区间。
              </p>
            ) : (
              <>
                <dl className="mt-4 space-y-2 text-xs text-slate-400">
                  <div className="flex items-center justify-between gap-3">
                    <dt>子模块起步价</dt>
                    <dd className="text-slate-100">¥{selectedSubModule.basePrice.toLocaleString('zh-CN')}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt>复杂度系数</dt>
                    <dd className="text-slate-100">
                      {COMPLEXITY_LABEL[form.complexity]} ×
                      {form.complexity === 'simple' ? '1.0' : form.complexity === 'standard' ? '1.5' : '2.0'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt>加急系数</dt>
                    <dd className="text-slate-100">{form.deadline ? '按截止日期计算' : '待选截止日期'}</dd>
                  </div>
                </dl>

                <hr className="gold-divider my-4" />

                {estimate ? (
                  <>
                    <p className="text-xs tracking-[0.16em] text-slate-400">建议报价区间</p>
                    <p className="mt-2 font-serif text-2xl text-gold-300">
                      ¥{estimate.min.toLocaleString('zh-CN')}
                      <span className="mx-1 text-gold-500/70">–</span>
                      ¥{estimate.max.toLocaleString('zh-CN')}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-slate-400">
                      区间为起步价 × 复杂度 × 加急系数后的 0.9 ~ 1.3 倍，最终以双方沟通为准。
                    </p>
                    <button type="button" className="btn btn-outline mt-4 w-full" onClick={handleFillBudget}>
                      一键填入预算
                    </button>
                  </>
                ) : (
                  <p className="text-sm leading-relaxed text-slate-400">
                    再选一下截止日期，就能看到加急后的报价区间。
                  </p>
                )}
              </>
            )}
          </div>

          <div className="card mt-4">
            <h3 className="text-sm font-medium tracking-[0.14em] text-gold-200">发布小提示</h3>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-400">
              <li>· 标题写清「对象 + 交付物」，设计师判断更快</li>
              <li>· 描述里补上数量、尺寸、风格参考，返工更少</li>
              <li>· 预算越接近建议区间，接单响应越快</li>
            </ul>
          </div>
        </aside>
      </div>

      {/* ------------------------------------------------------ 成功提示 */}
      {submitted && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-label="发布成功"
          className="fixed inset-0 z-50 grid place-items-center bg-navy-900/80 px-5 backdrop-blur-sm"
        >
          <div className="card w-full max-w-sm text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-pill border border-gold-400/60 bg-gold-500/15 text-gold-200">
              <Check className="h-7 w-7" aria-hidden="true" />
            </span>
            <h2 className="mt-5 font-serif text-xl text-slate-50">需求已发布</h2>
            <p className="mt-2 text-sm text-slate-400">正在跳转到需求大厅，稍后可查看响应情况。</p>
          </div>
        </div>
      )}
    </div>
  );
}
