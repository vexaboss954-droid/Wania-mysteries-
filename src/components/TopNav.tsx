import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AppView } from '../types';

interface TopNavProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  onPrimaryAction: () => void;
  primaryActionLabel: string;
}

const NAV_ITEMS: { id: Exclude<AppView, 'investigate'>; label: string }[] = [
  { id: 'cases', label: 'Cases' },
  { id: 'weekly', label: 'Weekly Drop' },
  { id: 'leaderboard', label: 'Leaderboard' },
  { id: 'profile', label: 'Profile' },
];

export function TopNav({
  currentView,
  onNavigate,
  onPrimaryAction,
  primaryActionLabel,
}: TopNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (id: Exclude<AppView, 'investigate'>) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[rgba(237,234,226,0.09)] bg-[#0B0D10]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-6 lg:px-10">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav('cases')}
          className="font-display text-2xl font-semibold tracking-tight text-[#EDEAE2] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A25B]"
        >
          Wania Mysteries
        </button>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const active =
              currentView === item.id ||
              (currentView === 'investigate' && item.id === 'cases');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A25B] ${
                  active
                    ? 'text-[#EDEAE2]'
                    : 'text-[#9BA1AE] hover:text-[#EDEAE2]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#C9A25B] transition-opacity duration-150 ${
                    active ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action (desktop) + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onPrimaryAction}
            className="hidden sm:inline-flex items-center justify-center rounded-sm bg-[#C9A25B] px-4 py-2 text-xs font-semibold tracking-wide text-[#0B0D10] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 hover:bg-[#DEC080] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A25B]"
          >
            {primaryActionLabel}
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[rgba(237,234,226,0.12)] text-[#EDEAE2] cursor-pointer hover:bg-[#171B22]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile collapsible navigation drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[rgba(237,234,226,0.09)] bg-[#0F1217] px-6 py-4">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => {
              const active = currentView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex h-11 items-center justify-between border-b border-[rgba(237,234,226,0.06)] text-sm font-medium cursor-pointer ${
                    active ? 'text-[#C9A25B]' : 'text-[#EDEAE2]'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && <span className="text-xs text-[#C9A25B]">Current</span>}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onPrimaryAction();
              }}
              className="mt-3 h-11 w-full rounded-sm bg-[#C9A25B] px-4 text-sm font-semibold text-[#0B0D10] cursor-pointer"
            >
              {primaryActionLabel}
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
