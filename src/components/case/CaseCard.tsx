import CaseCover from './CaseCover';
import type { CaseItem } from '../../types';

interface CaseCardProps {
  caseItem: CaseItem;
  /** 传入后整张卡片可点击，用于打开案例详情 */
  onOpen?: (caseItem: CaseItem) => void;
}

/**
 * 案例卡片：封面 + 标题 + 亮点 + 周期/成交价。
 * 纯展示组件，不含筛选与跳转逻辑，便于案例页与需求详情页复用。
 */
export default function CaseCard({ caseItem, onOpen }: CaseCardProps) {
  return (
    <article className="card card-hover flex flex-col overflow-hidden p-0">
      {onOpen && (
        <button
          type="button"
          onClick={() => onOpen(caseItem)}
          aria-label={`查看案例详情：${caseItem.title}`}
          className="absolute inset-0 z-10 rounded-card"
        />
      )}

      <CaseCover cover={caseItem.cover} category={caseItem.category} />

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-serif text-lg leading-snug text-slate-50">{caseItem.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">{caseItem.highlight}</p>

        <hr className="gold-divider my-4" />

        <div className="mt-auto flex items-end justify-between gap-3">
          <span className="text-xs text-slate-400">{caseItem.days} 天交付</span>
          <span className="font-serif text-lg text-gold-300">
            ¥{caseItem.price.toLocaleString('zh-CN')}
          </span>
        </div>
      </div>
    </article>
  );
}
