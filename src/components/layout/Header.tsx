import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';

interface NavItem {
  to: string;
  label: string;
  /** 仅首页需要精确匹配，避免任何路由都高亮首页 */
  end?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: '首页', end: true },
  { to: '/publish', label: '发布需求' },
  { to: '/hall', label: '需求大厅' },
  { to: '/cases', label: '成功案例' },
  { to: '/designers', label: '设计师' },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  // 路由变化后自动收起移动端菜单
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const closeMenu = () => setOpen(false);

  return (
    <header className={`nav-bar ${open ? 'is-open' : ''}`}>
      <div className="nav-inner">
        <Link to="/" className="nav-brand flex items-center gap-3" onClick={closeMenu}>
          <span
            aria-hidden="true"
            className="h-2 w-2 rotate-45 bg-gold-400 ring-1 ring-gold-200/40"
          />
          <span>LinkCraft</span>
          <span aria-hidden="true" className="hidden h-3.5 w-px bg-gold-500/30 sm:block" />
          <span className="font-sans text-[0.7rem] font-normal tracking-[0.24em] text-slate-400">
            直连工坊
          </span>
        </Link>

        <div className="flex items-center gap-6">
          <nav id="site-nav" className="nav-links" aria-label="主导航">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className="nav-link"
                onClick={closeMenu}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <Link
            to="/publish"
            className="btn btn-primary hidden md:inline-flex"
            onClick={closeMenu}
          >
            发布需求
          </Link>

          <button
            type="button"
            className="nav-toggle"
            aria-label={open ? '收起导航' : '展开导航'}
            aria-expanded={open}
            aria-controls="site-nav"
            onClick={() => setOpen((prev) => !prev)}
          >
            <span />
          </button>
        </div>
      </div>
    </header>
  );
}
