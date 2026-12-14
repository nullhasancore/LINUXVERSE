import React from 'react';
import { ArrowRight, BookOpen, Clock, Cpu, FolderTree, Network, Shield, Terminal as TerminalIcon } from 'lucide-react';
import { ALL_LESSONS, CURRICULUM_MODULES } from '../../data/curriculum';
import { COMMAND_REFERENCE } from '../../data/commands';
import { CHALLENGES } from '../../data/challenges';
import { LinuxTerminal } from '../terminal/LinuxTerminal';
import { PageRoute, SimulatorId } from '../../types/linux';

interface HomeViewProps {
  onNavigate: (route: PageRoute, simId?: SimulatorId) => void;
  onOpenLesson: (lessonId: string) => void;
}

const SIM_CARDS: { id: SimulatorId; title: string; desc: string }[] = [
  { id: 'filesystem', title: 'Filesystem Hierarchy Explorer', desc: 'Click through /etc, /var, /proc, and /home and test path resolution.' },
  { id: 'permissions', title: 'Permissions Calculator', desc: 'Toggle rwx and special bits to master octal chmod commands.' },
  { id: 'processes', title: 'Process & Signal Manager', desc: 'Sort CPU/RAM loads, inspect PID trees, and send SIGTERM vs SIGKILL.' },
  { id: 'networking', title: 'Networking & DNS Playground', desc: 'Compute CIDR subnets, trace DNS lookups, and inspect listening ports.' },
  { id: 'bash', title: 'Bash Scripting Playground', desc: 'Write loops and conditionals with live variable inspection.' },
  { id: 'packages', title: 'Package Manager Simulator', desc: 'Compare APT, DNF, and Pacman installs with dependency resolution.' },
  { id: 'boot', title: 'Linux Boot Sequence', desc: 'Step interactively from UEFI firmware and GRUB2 to systemd PID 1.' },
  { id: 'pipes', title: 'Pipes & Redirection Flow', desc: 'Watch stdin (0), stdout (1), and stderr (2) route across commands.' },
];

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate, onOpenLesson }) => {
  return (
    <div className="space-y-20">
      {/* 1. Hero Section + Interactive Terminal Preview */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch pt-2">
        <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              Interactive Linux University · 16 Modules · Safe Browser Sandbox
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-zinc-50 leading-[1.1] [text-wrap:balance]">
              Master Linux From Zero to Advanced.
            </h1>
            <p className="text-base text-slate-600 dark:text-zinc-400 leading-relaxed max-w-xl">
              Learn Linux by doing—not just reading static docs. Practice real commands inside an isolated virtual filesystem, inspect kernel and network mechanics visually, and advance from your first 30 minutes to confident system administration.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('thirty-minutes')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Start Learning
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('simulators', 'filesystem')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-emerald-500/60 text-slate-800 dark:text-zinc-100 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Explore Linux Labs
            </button>
          </div>

          {/* Platform Statistics grounded in actual content */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-zinc-200 dark:border-zinc-800 tabular-nums">
            <div>
              <div className="text-2xl font-bold font-mono text-slate-900 dark:text-zinc-50">
                {CURRICULUM_MODULES.length}
              </div>
              <div className="text-xs text-slate-500 dark:text-zinc-400">Structured Modules</div>
            </div>
            <div>
              <div className="text-2xl font-bold font-mono text-slate-900 dark:text-zinc-50">
                {ALL_LESSONS.length}
              </div>
              <div className="text-xs text-slate-500 dark:text-zinc-400">Hands-On Lessons</div>
            </div>
            <div>
              <div className="text-2xl font-bold font-mono text-slate-900 dark:text-zinc-50">8</div>
              <div className="text-xs text-slate-500 dark:text-zinc-400">Visual Simulators</div>
            </div>
            <div>
              <div className="text-2xl font-bold font-mono text-slate-900 dark:text-zinc-50">
                {COMMAND_REFERENCE.length}
              </div>
              <div className="text-xs text-slate-500 dark:text-zinc-400">Indexed Commands</div>
            </div>
          </div>
        </div>

        {/* Right: Live Interactive Terminal Preview */}
        <div className="lg:col-span-6 flex flex-col justify-between gap-4">
          <LinuxTerminal
            compact
            showTabs={false}
            quickCommands={['pwd', 'ls -la', 'cat welcome.txt', 'grep -i "error" /var/log/syslog']}
          />
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden h-36 relative bg-zinc-900">
            <img
              src="/src/assets/images/hero_linux_architecture_1797119135850.jpg"
              alt="Modular Linux kernel and server hardware architecture cutaway"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex items-end p-4">
              <div className="flex items-center justify-between w-full text-xs text-zinc-100">
                <span className="font-medium">Interactive Virtual Filesystem & Kernel Architecture</span>
                <button
                  type="button"
                  onClick={() => onNavigate('terminal')}
                  className="font-mono text-emerald-300 hover:underline whitespace-nowrap"
                >
                  Open Full Terminal →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. First 30 Minutes Guided Entry */}
      <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <Clock className="w-4 h-4" />
            <span>New to Linux? Start here</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-zinc-50">
            The First 30 Minutes of Linux
          </h2>
          <p className="text-sm text-slate-600 dark:text-zinc-400 max-w-2xl leading-relaxed">
            Six focused five-minute stages take complete beginners from understanding what the Linux kernel does to navigating the filesystem, creating files, and filtering real logs—ending with a personalized skill report.
          </p>
        </div>
        <div className="lg:col-span-4 flex lg:justify-end">
          <button
            type="button"
            onClick={() => onNavigate('thirty-minutes')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            Launch 30-Minute Guide
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 3. Featured Linux Concepts */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-zinc-50">
              Featured Core Concepts
            </h2>
            <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
              Click any pillar to jump straight into its visual lesson or simulator.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('learn')}
            className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
          >
            View All 16 Modules →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: Cpu,
              title: 'Kernel vs Shell',
              desc: 'Understand how user commands flow through Bash and syscalls to hardware.',
              action: () => onOpenLesson('m01-l01'),
            },
            {
              icon: FolderTree,
              title: 'Filesystem Hierarchy',
              desc: 'Know why /etc, /var/log, /proc, /home, and /tmp exist on every Linux host.',
              action: () => onOpenLesson('m04-l01'),
            },
            {
              icon: Shield,
              title: 'Permissions & Ownership',
              desc: 'Master rwx bits, octal modes (755, 600), SUID, and SSH hardening.',
              action: () => onOpenLesson('m06-l01'),
            },
            {
              icon: Network,
              title: 'Networking & Services',
              desc: 'Trace DNS lookups, inspect ports with ss, and manage systemd daemons.',
              action: () => onOpenLesson('m09-l01'),
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.title}
                type="button"
                onClick={item.action}
                className="text-left rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 hover:border-emerald-500/60 p-5 space-y-2.5 transition-colors"
              >
                <Icon className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h3 className="font-semibold text-base text-slate-900 dark:text-zinc-100">{item.title}</h3>
                <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">{item.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. Learning Path Overview (All 16 Modules) */}
      <section className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-zinc-50">
            Complete 16-Module Learning Path
          </h2>
          <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
            Structured progression from absolute beginner foundations to containers, security, and production incident triage.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {CURRICULUM_MODULES.map((mod) => (
            <button
              key={mod.id}
              type="button"
              onClick={() => onOpenLesson(mod.lessons[0].id)}
              className="text-left rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 hover:border-emerald-500/50 p-4 space-y-1.5 transition-colors"
            >
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-zinc-400">
                <span>Module {mod.number}</span>
                <span>{mod.level}</span>
              </div>
              <div className="text-sm font-semibold text-slate-900 dark:text-zinc-100">{mod.title}</div>
              <div className="text-xs text-slate-500 dark:text-zinc-400 line-clamp-2">{mod.subtitle}</div>
            </button>
          ))}
        </div>
      </section>

      {/* 5. Interactive Learning Features (8 Simulators + Topology Visual) */}
      <section className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-2">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-zinc-50">
              Lightweight Visual Simulators
            </h2>
            <p className="text-sm text-slate-600 dark:text-zinc-400 max-w-2xl">
              Every complex Linux subsystem—from file permissions and process signals to DNS packets and systemd boot—has a dedicated interactive lab so concepts click immediately.
            </p>
          </div>
          <div className="lg:col-span-5 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 h-32 bg-zinc-900">
            <img
              src="/src/assets/images/lab_network_topology_1797119136398.jpg"
              alt="Isometric Linux networking topology and packet flow illustration"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {SIM_CARDS.map((sim) => (
            <button
              key={sim.id}
              type="button"
              onClick={() => onNavigate('simulators', sim.id)}
              className="text-left rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 hover:border-emerald-500/60 p-4 space-y-1.5 transition-colors"
            >
              <div className="text-sm font-semibold text-slate-900 dark:text-zinc-100">{sim.title}</div>
              <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">{sim.desc}</p>
            </button>
          ))}
        </div>
      </section>

      {/* 6. Daily & Practical Challenges Preview */}
      <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-zinc-50">
              Daily & Scenario Challenges
            </h2>
            <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
              Earn XP and unlock badges only by solving real tasks inside the virtual Linux environment.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('challenges')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
          >
            Open Challenge Arena →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {CHALLENGES.slice(0, 3).map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => onNavigate('challenges')}
              className="text-left rounded-xl border border-zinc-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950/60 hover:border-emerald-500/50 p-4 space-y-2 transition-colors"
            >
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-zinc-400">
                <span>
                  {ch.cadence} · {ch.difficulty}
                </span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">
                  +{ch.xpReward} XP
                </span>
              </div>
              <div className="text-sm font-semibold text-slate-900 dark:text-zinc-100">{ch.title}</div>
              <p className="text-xs text-slate-600 dark:text-zinc-400 line-clamp-2">{ch.problemStatement}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Quick Actions Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4">
        <button
          type="button"
          onClick={() => onNavigate('commands')}
          className="flex items-center justify-between p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 hover:border-emerald-500/50 text-left transition-colors"
        >
          <div className="flex items-center gap-3">
            <BookOpen className="w-5 h-5 text-emerald-500 shrink-0" />
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-zinc-100">Command Reference Manual</div>
              <div className="text-xs text-slate-500 dark:text-zinc-400">Browse flags, examples, and safe exercises</div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('terminal')}
          className="flex items-center justify-between p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 hover:border-emerald-500/50 text-left transition-colors"
        >
          <div className="flex items-center gap-3">
            <TerminalIcon className="w-5 h-5 text-emerald-500 shrink-0" />
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-zinc-100">Full Multi-Tab Terminal</div>
              <div className="text-xs text-slate-500 dark:text-zinc-400">Open persistent virtual bash sessions</div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400" />
        </button>
      </section>
    </div>
  );
};
