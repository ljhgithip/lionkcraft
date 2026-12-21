import type { CaseCover as CaseCoverValue } from '../../types';

/** 封面为渐变字符串时的兜底底色，与首页保持同一套 token */
const FALLBACK_COVER =
  'linear-gradient(135deg, rgb(var(--color-navy-700)), rgb(var(--color-surface-base)))';

/** 判断封面是 CSS 渐变还是 emoji 字符 */
export function isGradientCover(cover: CaseCoverValue): boolean {
  return cover.includes('gradient');
}

interface CaseCoverProps {
  cover: CaseCoverValue;
  /** 分类名，展示在左上角角标 */
  category: string;
  /** 高度类，默认 h-44（与首页案例卡一致） */
  className?: string;
}

/**
 * 案例封面：支持 emoji 与纯 CSS 渐变两种形态，均为本地资源，无外部图片。
 */
export default function CaseCover({ cover, category, className = 'h-44' }: CaseCoverProps) {
  const isGradient = isGradientCover(cover);

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${className}`}
      style={{ backgroundImage: isGradient ? cover : FALLBACK_COVER }}
    >
      {!isGradient && (
        <span aria-hidden="true" className="text-5xl">
          {cover}
        </span>
      )}

      {/* 底部压暗，保证角标与下方文字有足够对比 */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to top, rgb(var(--color-slate-900) / 0.7), transparent 60%)',
        }}
      />

      <span className="badge absolute left-4 top-4">{category}</span>
    </div>
  );
}
