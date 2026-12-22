import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FlaskConical, Menu, X } from 'lucide-react';
import { useSpinMatch } from '../context/SpinMatchContext';

export function Navbar() {
  const { compareList, favorites } = useSpinMatch();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const savedCount = compareList.length + favorites.length;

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
        <nav aria-label="주요 메뉴" className="hidden md:flex items-center gap-7">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A5F] ${
                  isActive
                    ? 'text-[#0F172A] after:absolute after:inset-x-0 after:-bottom-[19px] after:h-[2px] after:bg-[#D94E2A]'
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
            className="inline-flex md:hidden items-center justify-center rounded-md p-2 text-slate-700 hover:bg-slate-100 min-h-[40px] min-w-[40px]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3">
          <nav aria-label="모바일 메뉴" className="flex flex-col space-y-1">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-md px-3 py-2.5 text-sm font-medium whitespace-nowrap ${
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
              className="mt-2 w-full rounded-md bg-[#1E3A5F] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#162C49]"
            >
              맞춤 진단 시작
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
