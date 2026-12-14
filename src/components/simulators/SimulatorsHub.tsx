import React, { useEffect } from 'react';
import { SimulatorId } from '../../types/linux';
import { useProgress } from '../../context/ProgressContext';
import { FilesystemExplorer } from './FilesystemExplorer';
import { PermissionsCalculator } from './PermissionsCalculator';
import { ProcessManagerSim } from './ProcessManagerSim';
import { NetworkingPlayground } from './NetworkingPlayground';
import { BashPlayground } from './BashPlayground';
import { PackageManagerSim } from './PackageManagerSim';
import { BootVisualizer } from './BootVisualizer';
import { PipesVisualizer } from './PipesVisualizer';

interface SimulatorsHubProps {
  activeSim: SimulatorId;
  onSelectSim: (id: SimulatorId) => void;
}

const SIM_META: { id: SimulatorId; label: string; summary: string }[] = [
  { id: 'filesystem', label: 'Filesystem Tree', summary: 'Click any directory in the Linux FHS hierarchy and test relative vs absolute paths.' },
  { id: 'permissions', label: 'Permissions Calculator', summary: 'Toggle read, write, execute, and special bits to understand octal chmod commands.' },
  { id: 'processes', label: 'Process Manager', summary: 'Sort active processes, inspect PID/PPID relationships, and send Linux signals safely.' },
  { id: 'networking', label: 'Networking Lab', summary: 'Calculate CIDR subnets, trace DNS lookups, ping endpoints, and inspect listening ports.' },
  { id: 'bash', label: 'Bash Playground', summary: 'Write and execute Bash scripts safely with live variable inspection and step trace.' },
  { id: 'packages', label: 'Package Manager', summary: 'Simulate APT, DNF, and Pacman installs with automatic dependency resolution.' },
  { id: 'boot', label: 'Boot Sequence', summary: 'Step through Firmware, GRUB2, Kernel, Initramfs, systemd, Services, and Login.' },
  { id: 'pipes', label: 'Pipes & Redirection', summary: 'Visualize stdin (0), stdout (1), stderr (2), pipes (|), and file redirection.' },
];

export const SimulatorsHub: React.FC<SimulatorsHubProps> = ({ activeSim, onSelectSim }) => {
  const { recordSimulatorVisit } = useProgress();

  useEffect(() => {
    recordSimulatorVisit(activeSim);
  }, [activeSim]);

  const currentMeta = SIM_META.find((s) => s.id === activeSim) || SIM_META[0];

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
          Interactive Linux Simulators
        </h1>
        <p className="text-sm text-slate-600 dark:text-zinc-400 max-w-2xl">
          Lightweight visual sandboxes built to make core Linux internals easy to experiment with and understand immediately.
        </p>
      </div>

      {/* Simulator Tab Selector */}
      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-slate-100 dark:bg-zinc-900/80">
        {SIM_META.map((sim) => (
          <button
            key={sim.id}
            type="button"
            onClick={() => onSelectSim(sim.id)}
            className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeSim === sim.id
                ? 'bg-white dark:bg-zinc-800 text-emerald-700 dark:text-emerald-300 shadow-sm'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'
            }`}
          >
            {sim.label}
          </button>
        ))}
      </div>

      {/* Active Simulator Description */}
      <div className="border-b border-zinc-200 dark:border-zinc-800 pb-3">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-zinc-100">{currentMeta.label}</h2>
        <p className="text-xs text-slate-600 dark:text-zinc-400 mt-0.5">{currentMeta.summary}</p>
      </div>

      {/* Simulator Stage */}
      <div>
        {activeSim === 'filesystem' && <FilesystemExplorer />}
        {activeSim === 'permissions' && <PermissionsCalculator />}
        {activeSim === 'processes' && <ProcessManagerSim />}
        {activeSim === 'networking' && <NetworkingPlayground />}
        {activeSim === 'bash' && <BashPlayground />}
        {activeSim === 'packages' && <PackageManagerSim />}
        {activeSim === 'boot' && <BootVisualizer />}
        {activeSim === 'pipes' && <PipesVisualizer />}
      </div>
    </div>
  );
};
