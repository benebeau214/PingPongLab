import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { FlaskConical, Menu, X } from 'lucide-react';
import { usePingPongLab } from '../context/PingPongLabContext';

export function Navbar() {
  const { compareList, favorites } = usePingPongLab();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const savedCount = compareList.length + favorites.length;

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [mobileOpen]);

  const navLinks = [
    { to: '/', label: '홈' },
    { to: '/diagnose', label: '맞춤 진단' },
    { to: '/result', label: '추천 결과' },
    { to: '/catalog', label: '장비 도감' },
    { to: '/compare', label: savedCount > 0 ? `비교·저장 (${savedCount})` : '비교·저장' },
  ];

  const handleStart = () => {
    setMobileOpen(false);
    navigate('/diagnose');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand wordmark */}
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 font-display text-xl tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A5F]"
        >
          <FlaskConical className="h-[18px] w-[18px] text-[#1E3A5F] shrink-0" strokeWidth={2} aria-hidden="true" />
          <span>
            <span className="font-medium">PingPong</span>
            <span className="font-bold text-[#D94E2A]">Lab</span>
          </span>
        </Link>

        {/* Zone 2: 5 clean single-line text nav links */}
        <nav aria-label="주요 메뉴" className="hidden md:flex h-full items-center gap-7">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative inline-flex h-full items-center text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#1E3A5F] ${
                  isActive
                    ? 'text-[#0F172A] after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-[#D94E2A]'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleStart}
            className="hidden sm:inline-flex items-center justify-center rounded-md bg-[#1E3A5F] px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#162C49] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] cursor-pointer"
          >
            맞춤 진단 시작
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? '메뉴 닫기' : '메뉴 열기'}
            aria-expanded={mobileOpen}
            className="inline-flex md:hidden items-center justify-center rounded-md p-2 text-slate-700 hover:bg-slate-100 min-h-[44px] min-w-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <>
          <div
            className="fixed inset-x-0 top-16 bottom-0 z-30 bg-[#0F172A]/25 md:hidden"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-40 border-t border-slate-200 bg-white px-4 py-3 shadow-lg md:hidden">
            <nav aria-label="모바일 메뉴" className="flex flex-col space-y-1">
              {navLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex min-h-[44px] items-center rounded-md px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-slate-100 text-[#0F172A]'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-[#0F172A]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <button
                type="button"
                onClick={handleStart}
                className="mt-2 min-h-[44px] w-full rounded-md bg-[#1E3A5F] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#162C49] cursor-pointer"
              >
                맞춤 진단 시작
              </button>
            </nav>
          </div>
        </>
      )}
    </header>
  );
}
