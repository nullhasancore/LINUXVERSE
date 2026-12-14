import React, { useState } from 'react';
import { Menu, Moon, Search, Sun, X } from 'lucide-react';
import { PageRoute, SimulatorId } from '../../types/linux';
import { useProgress } from '../../context/ProgressContext';

interface ShellLayoutProps {
  route: PageRoute;
  onNavigate: (route: PageRoute, simId?: SimulatorId) => void;
  onOpenSearch: () => void;
  children: React.ReactNode;
}

const NAV_LINKS: { id: PageRoute; label: string }[] = [
  { id: 'learn', label: 'Learn' },
  { id: 'terminal', label: 'Terminal' },
  { id: 'simulators', label: 'Simulators' },
  { id: 'challenges', label: 'Challenges' },
  { id: 'commands', label: 'Commands' },
];

export const ShellLayout: React.FC<ShellLayoutProps> = ({
  route,
  onNavigate,
  onOpenSearch,
  children,
}) => {
  const { progress, theme, toggleTheme } = useProgress();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (r: PageRoute, sim?: SimulatorId) => {
    onNavigate(r, sim);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#0B0E11] dark:text-zinc-100 transition-colors">
      {/* Strictly 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-zinc-200 dark:border-zinc-800/90 bg-white/90 dark:bg-[#0B0E11]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-zinc-50 whitespace-nowrap shrink-0 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
          >
            LINUXVERSE
          </button>

          {/* Zone 2: 5 concise single-line text links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-zinc-400" aria-label="Primary">
            {NAV_LINKS.map((link) => {
              const active =
                route === link.id || (link.id === 'learn' && route === 'thirty-minutes');
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleNav(link.id)}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    active
                      ? 'border-emerald-500 text-slate-900 dark:text-zinc-50 font-semibold'
                      : 'border-transparent hover:text-slate-900 dark:hover:text-zinc-100 hover:border-zinc-300 dark:hover:border-zinc-700'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action + mobile menu button */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNav('dashboard')}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums"
            >
              Progress · {progress.xp} XP
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-200"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0B0E11] px-4 py-4 space-y-2">
            <button
              type="button"
              onClick={() => handleNav('home')}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-900"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleNav('thirty-minutes')}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:bg-slate-100 dark:hover:bg-zinc-900"
            >
              First 30 Minutes Guide
            </button>
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNav(link.id)}
                className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-900"
              >
                {link.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNav('dashboard')}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-white bg-emerald-600"
            >
              Learning Dashboard ({progress.xp} XP)
            </button>
            <div className="flex items-center gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenSearch();
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs font-medium"
              >
                <Search className="w-3.5 h-3.5" />
                Search
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs font-medium"
              >
                {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Secondary Workspace Utility Bar (Search + Theme Toggle + Breadcrumb) */}
      <div className="border-b border-zinc-200/70 dark:border-zinc-800/60 bg-slate-100/70 dark:bg-[#0E1217]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-10 flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2 text-slate-500 dark:text-zinc-400 truncate">
            <button
              type="button"
              onClick={() => handleNav('home')}
              className="hover:text-slate-900 dark:hover:text-zinc-100"
            >
              LINUXVERSE
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-slate-800 dark:text-zinc-200 font-medium capitalize">
              {route.replace('-', ' ')}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 hover:border-emerald-500/60 transition-colors"
            >
              <Search className="w-3 h-3" />
              <span>Search</span>
              <kbd className="hidden sm:inline font-mono text-[10px] text-slate-400 ml-1">Ctrl+K</kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 hover:border-emerald-500/60 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {children}
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#090B0E]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-xs">
          <div className="space-y-2">
            <div className="font-display text-base font-bold text-slate-900 dark:text-zinc-100">
              LINUXVERSE
            </div>
            <p className="text-slate-600 dark:text-zinc-400 leading-relaxed">
              Interactive Linux education combining real virtual terminal practice, visual internals, and structured administration labs.
            </p>
          </div>

          <div className="space-y-2">
            <div className="font-semibold text-slate-900 dark:text-zinc-100">Learning Paths</div>
            <div className="flex flex-col gap-1.5 text-slate-600 dark:text-zinc-400">
              <button type="button" onClick={() => handleNav('thirty-minutes')} className="text-left hover:text-emerald-500">
                First 30 Minutes of Linux
              </button>
              <button type="button" onClick={() => handleNav('learn')} className="text-left hover:text-emerald-500">
                16-Module Curriculum
              </button>
              <button type="button" onClick={() => handleNav('challenges')} className="text-left hover:text-emerald-500">
                Practical Challenges & Exam
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="font-semibold text-slate-900 dark:text-zinc-100">Tools & Labs</div>
            <div className="flex flex-col gap-1.5 text-slate-600 dark:text-zinc-400">
              <button type="button" onClick={() => handleNav('terminal')} className="text-left hover:text-emerald-500">
                Linux Terminal Simulator
              </button>
              <button type="button" onClick={() => handleNav('simulators', 'permissions')} className="text-left hover:text-emerald-500">
                Permissions & Process Labs
              </button>
              <button type="button" onClick={() => handleNav('commands')} className="text-left hover:text-emerald-500">
                Command Reference Manual
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="font-semibold text-slate-900 dark:text-zinc-100">Preferences</div>
            <div className="flex flex-col gap-2 text-slate-600 dark:text-zinc-400">
              <button type="button" onClick={() => handleNav('dashboard')} className="text-left hover:text-emerald-500">
                Learning Progress & Backup
              </button>
              <button type="button" onClick={toggleTheme} className="text-left hover:text-emerald-500">
                Toggle {theme === 'dark' ? 'Light' : 'Dark'} Appearance
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
