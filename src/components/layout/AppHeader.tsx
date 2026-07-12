import { Activity, Menu, X } from "lucide-react";
import { useState } from "react";
import { NavLink } from "react-router-dom";

const navItems = [
  ["/", "总览"],
  ["/nasdaq", "纳指被动"],
  ["/sp500", "标普500"],
  ["/active", "美股主动"],
  ["/etf", "场内ETF"],
  ["/watchlist", "自选"]
] as const;

interface AppHeaderProps {
  updatedAt: string;
  stale?: boolean;
}

export default function AppHeader({ updatedAt, stale = false }: AppHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1480px] items-center gap-4 px-4 lg:px-6">
        <NavLink to="/" className="flex shrink-0 items-center gap-2.5" aria-label="美基雷达首页">
          <span className="relative grid size-9 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-brand-500 to-blue-700 text-white shadow-sm">
            <Activity size={21} strokeWidth={2.4} aria-hidden="true" />
            <span className="absolute -bottom-4 -right-3 size-8 rounded-full bg-cyan-300/30" />
          </span>
          <span className="text-lg font-bold tracking-tight text-slate-900">美基<span className="text-brand-600">雷达</span></span>
        </NavLink>

        <nav className="hidden min-w-0 flex-1 items-stretch justify-center self-stretch lg:flex" aria-label="主导航">
          {navItems.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) => `relative grid place-items-center whitespace-nowrap px-4 text-sm transition ${isActive ? "font-semibold text-brand-600" : "text-slate-500 hover:text-slate-900"}`}
            >
              {({ isActive }) => <>{label}{isActive && <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-brand-500" />}</>}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto hidden shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs sm:flex">
          <span className={`size-2 rounded-full ${stale ? "bg-amber-500" : "bg-emerald-500"}`} aria-hidden="true" />
          <span className={stale ? "font-medium text-amber-700" : "font-medium text-emerald-700"}>{stale ? "部分数据过期" : "数据正常"}</span>
          <span className="text-slate-300">|</span>
          <span className="text-slate-400">更新 {updatedAt}</span>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((value) => !value)}
          className="grid size-11 place-items-center rounded-xl border border-slate-200 text-slate-600 lg:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          aria-label={menuOpen ? "关闭导航" : "打开导航"}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {menuOpen && (
        <nav id="mobile-navigation" className="flex overflow-x-auto border-t border-slate-100 bg-white px-3 lg:hidden" aria-label="移动端导航">
          {navItems.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) => `shrink-0 border-b-2 px-4 py-3 text-sm ${isActive ? "border-brand-500 font-semibold text-brand-600" : "border-transparent text-slate-500"}`}
            >
              {label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
