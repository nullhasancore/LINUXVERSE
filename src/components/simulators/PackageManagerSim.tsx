import React, { useState } from 'react';
import { Download, RefreshCw, Trash2 } from 'lucide-react';
import { SimPackage, createInitialSystemState } from '../../lib/linux/systemState';

type DistroMode = 'apt' | 'dnf' | 'pacman';

export const PackageManagerSim: React.FC = () => {
  const [packages, setPackages] = useState<SimPackage[]>(() => createInitialSystemState().packages);
  const [distro, setDistro] = useState<DistroMode>('apt');
  const [lastUpdated, setLastUpdated] = useState(false);
  const [logLines, setLogLines] = useState<string[]>([
    'Package index ready. Select APT (Ubuntu/Debian), DNF (Fedora/RHEL), or Pacman (Arch) to simulate commands.',
  ]);

  const cmdPrefix =
    distro === 'apt'
      ? { update: 'sudo apt update', install: 'sudo apt install', remove: 'sudo apt remove', upgrade: 'sudo apt upgrade' }
      : distro === 'dnf'
      ? { update: 'sudo dnf check-update', install: 'sudo dnf install', remove: 'sudo dnf remove', upgrade: 'sudo dnf upgrade' }
      : { update: 'sudo pacman -Sy', install: 'sudo pacman -S', remove: 'sudo pacman -R', upgrade: 'sudo pacman -Syu' };

  const runUpdate = () => {
    setLastUpdated(true);
    setLogLines([
      `$ ${cmdPrefix.update}`,
      'Fetching repository metadata...',
      'Verifying GPG repository signatures... OK',
      'Package index synchronized (10 packages indexed).',
    ]);
  };

  const installPkg = (pkg: SimPackage) => {
    const missingDeps = pkg.dependencies.filter((dep) => {
      const found = packages.find((p) => p.name === dep);
      return found ? !found.installed : false;
    });

    setPackages((prev) =>
      prev.map((p) =>
        p.name === pkg.name || missingDeps.includes(p.name) ? { ...p, installed: true } : p
      )
    );

    const lines = [`$ ${cmdPrefix.install} ${pkg.name}`];
    if (!lastUpdated && distro === 'apt') {
      lines.push('Tip: In real APT workflows, run "sudo apt update" before installing on fresh hosts.');
    }
    lines.push(`Resolving dependency tree for ${pkg.name}...`);
    if (pkg.dependencies.length > 0) {
      lines.push(`Dependencies checked: ${pkg.dependencies.join(', ')}`);
    }
    if (missingDeps.length > 0) {
      lines.push(`Auto-installing required dependencies: ${missingDeps.join(', ')}`);
    }
    lines.push(`Unpacking & configuring ${pkg.name} (${pkg.version})... Done.`);
    setLogLines(lines);
  };

  const removePkg = (pkg: SimPackage) => {
    if (pkg.name === 'libc6') {
      setLogLines([`$ ${cmdPrefix.remove} libc6`, 'Refused: libc6 is an essential core library required by the OS.']);
      return;
    }
    setPackages((prev) => prev.map((p) => (p.name === pkg.name ? { ...p, installed: false } : p)));
    setLogLines([`$ ${cmdPrefix.remove} ${pkg.name}`, `Removing ${pkg.name} (${pkg.version})... Done.`]);
  };

  return (
    <div className="space-y-5">
      {/* Distro Switcher & Refresh */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
          {([
            { id: 'apt', label: 'APT (Ubuntu / Debian)' },
            { id: 'dnf', label: 'DNF (Fedora / RHEL)' },
            { id: 'pacman', label: 'Pacman (Arch)' },
          ] as const).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setDistro(item.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                distro === item.id
                  ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 shadow-sm'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={runUpdate}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {cmdPrefix.update}
        </button>
      </div>

      {/* Package Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {packages.map((pkg) => (
          <div
            key={pkg.name}
            className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4 flex flex-col justify-between gap-3"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="font-mono text-sm font-semibold text-slate-900 dark:text-zinc-100">
                  {pkg.name}
                </div>
                <span className="text-xs font-mono text-slate-500 dark:text-zinc-400 tabular-nums">
                  {pkg.sizeMb} MB · {pkg.installed ? 'Installed' : 'Available'}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-zinc-400">{pkg.description}</p>
              <div className="mt-2 text-[11px] font-mono text-slate-500 dark:text-zinc-400">
                Deps: {pkg.dependencies.length > 0 ? pkg.dependencies.join(', ') : 'None'}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-zinc-100 dark:border-zinc-800/80">
              <span className="text-[11px] font-mono text-slate-400">{pkg.version}</span>
              {pkg.installed ? (
                <button
                  type="button"
                  onClick={() => removePkg(pkg)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-rose-500/40 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
                >
                  <Trash2 className="w-3 h-3" />
                  Remove
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => installPkg(pkg)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium"
                >
                  <Download className="w-3 h-3" />
                  Install
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Simulated Transaction Output */}
      <pre className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#0D1117] text-emerald-300 font-mono text-xs p-4 whitespace-pre-wrap">
        {logLines.join('\n')}
      </pre>
    </div>
  );
};
