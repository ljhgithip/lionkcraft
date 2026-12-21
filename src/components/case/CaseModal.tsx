import { useEffect } from 'react';
import { X } from 'lucide-react';
import CaseCover from './CaseCover';
import type { CaseItem } from '../../types';

interface CaseModalProps {
  caseItem: CaseItem;
  onClose: () => void;
}

/**
 * 案例详情弹窗：点击遮罩、关闭按钮或按 Esc 均可关闭。
 */
export default function CaseModal({ caseItem, onClose }: CaseModalProps) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`案例详情：${caseItem.title}`}
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-navy-900/80 px-5 py-10 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="card w-full max-w-lg overflow-hidden p-0"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="relative">
          <CaseCover cover={caseItem.cover} category={caseItem.category} className="h-40" />
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭案例详情"
            autoFocus
            className="absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-pill border border-gold-500/40 bg-navy-900/70 text-gold-200 transition-colors hover:bg-gold-500/15 hover:text-gold-300"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6">
          <h2 className="font-serif text-xl text-slate-50">{caseItem.title}</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">{caseItem.highlight}</p>

          <hr className="gold-divider my-5" />

          <dl className="grid grid-cols-2 gap-4">
            <div>
              <dt className="text-[0.7rem] tracking-[0.14em] text-slate-400">成交价</dt>
              <dd className="mt-1 font-serif text-xl text-gold-300">
                ¥{caseItem.price.toLocaleString('zh-CN')}
              </dd>
            </div>
            <div>
              <dt className="text-[0.7rem] tracking-[0.14em] text-slate-400">交付周期</dt>
              <dd className="mt-1 font-serif text-xl text-slate-50">{caseItem.days} 天</dd>
            </div>
          </dl>

          <p className="mt-5 rounded-control border border-slate-600/35 bg-navy-900/35 px-4 py-3 text-xs leading-relaxed text-slate-400">
            案例来自直连成交，展示价格为最终成交价，不含任何平台抽成。
          </p>
        </div>
      </div>
    </div>
  );
}
