import React, { Component, Suspense, lazy, useEffect, useState } from 'react';
import { ProgressProvider } from './context/ProgressContext';
import { TerminalProvider } from './context/TerminalContext';
import { PageRoute, SimulatorId } from './types/linux';
import { ShellLayout } from './components/layout/ShellLayout';
import { GlobalSearchModal } from './components/layout/GlobalSearchModal';
import { HomeView } from './components/home/HomeView';

const LearnView = lazy(() =>
  import('./components/lessons/LearnView').then((m) => ({ default: m.LearnView }))
);
const ThirtyMinuteGuide = lazy(() =>
  import('./components/thirty/ThirtyMinuteGuide').then((m) => ({ default: m.ThirtyMinuteGuide }))
);
const LinuxTerminal = lazy(() =>
  import('./components/terminal/LinuxTerminal').then((m) => ({ default: m.LinuxTerminal }))
);
const SimulatorsHub = lazy(() =>
  import('./components/simulators/SimulatorsHub').then((m) => ({ default: m.SimulatorsHub }))
);
const ChallengesView = lazy(() =>
  import('./components/challenges/ChallengesView').then((m) => ({ default: m.ChallengesView }))
);
const CommandReferenceView = lazy(() =>
  import('./components/commands/CommandReferenceView').then((m) => ({
    default: m.CommandReferenceView,
  }))
);
const DashboardView = lazy(() =>
  import('./components/dashboard/DashboardView').then((m) => ({ default: m.DashboardView }))
);

const ROUTE_TITLES: Record<PageRoute, string> = {
  home: 'LINUXVERSE — Interactive Linux Learning Platform',
  learn: 'Curriculum (16 Modules) — LINUXVERSE',
  'thirty-minutes': 'First 30 Minutes of Linux — LINUXVERSE',
  terminal: 'Interactive Linux Terminal — LINUXVERSE',
  simulators: 'Visual Linux Simulators — LINUXVERSE',
  challenges: 'Challenges & Assessment — LINUXVERSE',
  commands: 'Linux Command Reference — LINUXVERSE',
  dashboard: 'Learning Dashboard — LINUXVERSE',
};

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Unexpected rendering error.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0B0E11] px-4">
          <div className="max-w-md w-full rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4 text-center">
            <h1 className="text-lg font-bold text-slate-900 dark:text-zinc-50">
              Something went wrong in LINUXVERSE
            </h1>
            <p className="text-xs text-slate-600 dark:text-zinc-400 font-mono break-words">
              {this.state.message}
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => this.setState({ hasError: false, message: '' })}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
              >
                Recover View
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs font-medium text-slate-700 dark:text-zinc-200"
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function ViewFallback() {
  return (
    <div className="py-16 flex items-center justify-center">
      <div className="inline-flex items-center gap-2.5 text-xs font-mono text-slate-500 dark:text-zinc-400">
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
        <span>Loading workspace...</span>
      </div>
    </div>
  );
}

function MainApp() {
  const [route, setRoute] = useState<PageRoute>('home');
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [activeSim, setActiveSim] = useState<SimulatorId>('filesystem');
  const [initialCommand, setInitialCommand] = useState<string | undefined>(undefined);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    document.title = ROUTE_TITLES[route] || ROUTE_TITLES.home;
  }, [route]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigate = (nextRoute: PageRoute, simId?: SimulatorId) => {
    setRoute(nextRoute);
    if (simId) setActiveSim(simId);
    if (nextRoute !== 'learn') setSelectedLessonId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLesson = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    setRoute('learn');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openCommand = (cmdName: string) => {
    setInitialCommand(cmdName);
    setRoute('commands');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <ShellLayout
      route={route}
      onNavigate={navigate}
      onOpenSearch={() => setSearchOpen(true)}
    >
      {route === 'home' && <HomeView onNavigate={navigate} onOpenLesson={openLesson} />}

      <Suspense fallback={<ViewFallback />}>
        {route === 'learn' && (
          <LearnView
            selectedLessonId={selectedLessonId}
            onSelectLesson={(id) => {
              setSelectedLessonId(id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onNavigate={navigate}
          />
        )}

        {route === 'thirty-minutes' && <ThirtyMinuteGuide onNavigate={navigate} />}

        {route === 'terminal' && (
          <div className="space-y-6">
            <div className="border-b border-zinc-200 dark:border-zinc-800 pb-4">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
                Interactive Linux Terminal
              </h1>
              <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
                Safe browser-based Linux shell supporting pipes, file redirection, permissions, process inspection, and multi-tab sessions.
              </p>
            </div>
            <LinuxTerminal
              quickCommands={[
                'pwd',
                'ls -la',
                'tree ~',
                'cat /etc/os-release',
                'grep -i "error" /var/log/syslog',
                'ps aux',
                'ip addr',
                'bash Projects/hello.sh',
              ]}
            />
          </div>
        )}

        {route === 'simulators' && (
          <SimulatorsHub activeSim={activeSim} onSelectSim={setActiveSim} />
        )}

        {route === 'challenges' && <ChallengesView />}

        {route === 'commands' && (
          <CommandReferenceView key={initialCommand || 'all'} initialCommand={initialCommand} />
        )}

        {route === 'dashboard' && (
          <DashboardView onOpenLesson={openLesson} onNavigate={navigate} />
        )}
      </Suspense>

      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onJumpToLesson={openLesson}
        onJumpToCommand={openCommand}
        onNavigate={navigate}
      />
    </ShellLayout>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <ProgressProvider>
        <TerminalProvider>
          <MainApp />
        </TerminalProvider>
      </ProgressProvider>
    </AppErrorBoundary>
  );
}
