import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { ALL_LESSONS, CURRICULUM_MODULES } from '../../data/curriculum';
import { COMMAND_REFERENCE } from '../../data/commands';
import { CHALLENGES } from '../../data/challenges';
import { PageRoute, SimulatorId } from '../../types/linux';

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  onJumpToLesson: (lessonId: string) => void;
  onJumpToCommand: (cmdName: string) => void;
  onNavigate: (route: PageRoute, simId?: SimulatorId) => void;
}

const SIM_ITEMS: { id: SimulatorId; title: string; subtitle: string }[] = [
  { id: 'filesystem', title: 'Filesystem Hierarchy Explorer', subtitle: 'Interactive FHS / directory tree' },
  { id: 'permissions', title: 'Permissions Calculator', subtitle: 'Octal chmod & rwx bitmask lab' },
  { id: 'processes', title: 'Process Manager Simulator', subtitle: 'PID, PPID, CPU%, signals (SIGTERM/SIGKILL)' },
  { id: 'networking', title: 'Networking & DNS Lab', subtitle: 'CIDR subnets, DNS trace, ping, ports' },
  { id: 'bash', title: 'Bash Scripting Playground', subtitle: 'Write and execute Bash scripts safely' },
  { id: 'packages', title: 'Package Manager Simulator', subtitle: 'APT, DNF, and Pacman dependencies' },
  { id: 'boot', title: 'Linux Boot Sequence Visualizer', subtitle: 'UEFI -> GRUB -> Kernel -> systemd' },
  { id: 'pipes', title: 'Pipes & Redirection Flow Lab', subtitle: 'stdin, stdout, stderr, |, >, >>' },
];

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  open,
  onClose,
  onJumpToLesson,
  onJumpToCommand,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const lessons = ALL_LESSONS.filter(
      (l) =>
        !q ||
        l.title.toLowerCase().includes(q) ||
        l.definition.toLowerCase().includes(q) ||
        l.relatedConcepts.some((c) => c.toLowerCase().includes(q))
    ).slice(0, 5);

    const commands = COMMAND_REFERENCE.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        c.options.some((o) => o.flag.toLowerCase().includes(q))
    ).slice(0, 5);

    const sims = SIM_ITEMS.filter(
      (s) => !q || s.title.toLowerCase().includes(q) || s.subtitle.toLowerCase().includes(q)
    ).slice(0, 4);

    const challenges = CHALLENGES.filter(
      (ch) => !q || ch.title.toLowerCase().includes(q) || ch.category.toLowerCase().includes(q)
    ).slice(0, 3);

    const modules = CURRICULUM_MODULES.filter(
      (m) => !q || m.title.toLowerCase().includes(q) || m.topicsCovered.some((t) => t.toLowerCase().includes(q))
    ).slice(0, 4);

    return { lessons, commands, sims, challenges, modules };
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/60 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Global LINUXVERSE search"
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#11161C] shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
          <Search className="w-4 h-4 text-emerald-500 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search commands, flags, lessons, simulators, troubleshooting..."
            className="w-full bg-transparent text-sm text-slate-900 dark:text-zinc-100 placeholder-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto lv-scroll p-4 space-y-5 text-xs">
          {results.commands.length > 0 && (
            <div className="space-y-1.5">
              <div className="font-semibold text-slate-500 dark:text-zinc-400 px-2">Linux Commands</div>
              {results.commands.map((cmd) => (
                <button
                  key={cmd.name}
                  type="button"
                  onClick={() => {
                    onJumpToCommand(cmd.name);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800/80 text-left"
                >
                  <div>
                    <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">{cmd.name}</span>
                    <span className="ml-2 text-slate-600 dark:text-zinc-300">{cmd.summary}</span>
                  </div>
                  <span className="text-[11px] text-slate-400 shrink-0 ml-2">{cmd.category}</span>
                </button>
              ))}
            </div>
          )}

          {results.lessons.length > 0 && (
            <div className="space-y-1.5">
              <div className="font-semibold text-slate-500 dark:text-zinc-400 px-2">Curriculum Lessons</div>
              {results.lessons.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => {
                    onJumpToLesson(l.id);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800/80 text-left"
                >
                  <span className="font-medium text-slate-900 dark:text-zinc-100">{l.title}</span>
                  <span className="text-[11px] text-slate-400 shrink-0 ml-2">{l.difficulty}</span>
                </button>
              ))}
            </div>
          )}

          {results.sims.length > 0 && (
            <div className="space-y-1.5">
              <div className="font-semibold text-slate-500 dark:text-zinc-400 px-2">Interactive Simulators</div>
              {results.sims.map((sim) => (
                <button
                  key={sim.id}
                  type="button"
                  onClick={() => {
                    onNavigate('simulators', sim.id);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800/80 text-left"
                >
                  <span className="font-medium text-slate-900 dark:text-zinc-100">{sim.title}</span>
                  <span className="text-[11px] text-slate-400 shrink-0 ml-2">{sim.subtitle}</span>
                </button>
              ))}
            </div>
          )}

          {results.challenges.length > 0 && (
            <div className="space-y-1.5">
              <div className="font-semibold text-slate-500 dark:text-zinc-400 px-2">Challenges</div>
              {results.challenges.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    onNavigate('challenges');
                    onClose();
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800/80 text-left"
                >
                  <span className="font-medium text-slate-900 dark:text-zinc-100">{ch.title}</span>
                  <span className="text-[11px] font-mono text-emerald-500 shrink-0 ml-2">+{ch.xpReward} XP</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
