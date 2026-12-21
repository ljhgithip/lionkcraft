import { Link } from 'react-router-dom';

const FOOTER_LINKS = [
  { to: '/', label: '首页' },
  { to: '/publish', label: '发布需求' },
  { to: '/hall', label: '需求大厅' },
  { to: '/cases', label: '成功案例' },
  { to: '/designers', label: '设计师' },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t border-gold-500/15 bg-navy-900/40">
      <div className="container-page py-14">
        <div className="grid gap-10 md:grid-cols-[1.6fr_1fr_1fr] md:gap-8">
          <div className="max-w-sm">
            <Link to="/" className="nav-brand">
              LinkCraft 直连工坊
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              需求直连设计师的轻量协作工坊：按分类与子模块明码标价，发布需求后直接与合适的设计师对接。
            </p>
            <span className="badge mt-5">需求直连 · 无中间环节</span>
          </div>

          <nav aria-label="页脚导航">
            <h3 className="text-sm font-medium tracking-[0.14em] text-gold-200">快速导航</h3>
            <ul className="mt-4 space-y-3">
              {FOOTER_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-slate-400 transition-colors hover:text-gold-300"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="text-sm font-medium tracking-[0.14em] text-gold-200">联系我们</h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li>邮箱：hello@linkcraft.cn</li>
              <li>微信：LinkCraft-Studio</li>
              <li>工作日 10:00 – 19:00</li>
            </ul>
          </div>
        </div>

        <hr className="gold-divider my-10" />

        <div className="flex flex-col gap-3 text-xs text-muted md:flex-row md:items-center md:justify-between">
          <p>© {year} LinkCraft 直连工坊. 保留所有权利。</p>
          <p>本站视觉与内容仅用于演示</p>
        </div>
      </div>
    </footer>
  );
}
