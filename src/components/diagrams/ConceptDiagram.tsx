import React, { useState } from 'react';
import { DiagramKind } from '../../types/linux';

interface ConceptDiagramProps {
  kind: DiagramKind;
  caption?: string;
}

const ARCH_LAYERS = [
  {
    id: 'apps',
    title: 'User Applications & Utilities',
    detail: 'Programs you interact with: web browsers, databases, Python, Nginx, and GNU tools.',
    color: 'border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900',
  },
  {
    id: 'shell',
    title: 'Shell & System Call Interface',
    detail: 'Bash/Zsh translates your commands into kernel syscalls (open, read, fork, exec).',
    color: 'border-emerald-500/40 bg-emerald-50/70 dark:bg-emerald-950/30',
  },
  {
    id: 'kernel',
    title: 'Linux Kernel (Process, Memory, VFS, Net)',
    detail: 'Privileged core arbitrates CPU scheduling, virtual memory, filesystems, and TCP/IP.',
    color: 'border-emerald-500/60 bg-emerald-100/70 dark:bg-emerald-950/50',
  },
  {
    id: 'hw',
    title: 'Physical Hardware (CPU, RAM, NVMe, NIC)',
    detail: 'Silicon devices driven safely through kernel device drivers.',
    color: 'border-zinc-300 dark:border-zinc-700 bg-slate-100 dark:bg-zinc-950',
  },
];

export const ConceptDiagram: React.FC<ConceptDiagramProps> = ({ kind, caption }) => {
  const [selectedLayer, setSelectedLayer] = useState<string>('kernel');

  const renderVisual = () => {
    if (kind === 'linux-architecture') {
      const current = ARCH_LAYERS.find((l) => l.id === selectedLayer) || ARCH_LAYERS[2];
      return (
        <div className="space-y-3">
          <div className="grid gap-2">
            {ARCH_LAYERS.map((layer) => (
              <button
                key={layer.id}
                type="button"
                onClick={() => setSelectedLayer(layer.id)}
                className={`w-full text-left px-4 py-3 rounded-lg border transition-all flex items-center justify-between ${layer.color} ${
                  selectedLayer === layer.id ? 'ring-2 ring-emerald-500' : 'opacity-90 hover:opacity-100'
                }`}
              >
                <span className="font-medium text-sm text-slate-900 dark:text-zinc-100">{layer.title}</span>
                <span className="text-xs font-mono text-emerald-700 dark:text-emerald-400">
                  {selectedLayer === layer.id ? 'Selected' : 'Inspect'}
                </span>
              </button>
            ))}
          </div>
          <div className="p-3 rounded-lg bg-slate-100 dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800 text-sm text-slate-700 dark:text-zinc-300">
            <span className="font-semibold text-slate-900 dark:text-zinc-100">{current.title}: </span>
            {current.detail}
          </div>
        </div>
      );
    }

    if (kind === 'terminal-shell') {
      return (
        <svg viewBox="0 0 720 150" className="w-full h-auto" role="img" aria-label="Terminal to Kernel flow">
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981" />
            </marker>
          </defs>
          {[
            { x: 16, label: '1. Terminal Window', sub: 'Captures keystrokes' },
            { x: 196, label: '2. Bash Shell', sub: 'Parses flags & $PATH' },
            { x: 376, label: '3. System Calls', sub: 'fork() / execve()' },
            { x: 556, label: '4. Linux Kernel', sub: 'Runs program & I/O' },
          ].map((box, idx) => (
            <g key={box.label}>
              <rect
                x={box.x}
                y={30}
                width={148}
                height={84}
                rx={10}
                className="fill-white dark:fill-zinc-900 stroke-zinc-300 dark:stroke-zinc-700"
                strokeWidth="1.5"
              />
              <text x={box.x + 74} y={64} textAnchor="middle" className="fill-slate-900 dark:fill-zinc-100 text-[12px] font-semibold">
                {box.label}
              </text>
              <text x={box.x + 74} y={88} textAnchor="middle" className="fill-slate-500 dark:fill-zinc-400 text-[11px]">
                {box.sub}
              </text>
              {idx < 3 && (
                <line
                  x1={box.x + 150}
                  y1={72}
                  x2={box.x + 178}
                  y2={72}
                  stroke="#10b981"
                  strokeWidth="2"
                  markerEnd="url(#arrow)"
                />
              )}
            </g>
          ))}
        </svg>
      );
    }

    if (kind === 'permissions-matrix') {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
          {[
            { role: 'Owner (u)', bits: 'r w x', calc: '4 + 2 + 1 = 7', desc: 'File creator' },
            { role: 'Group (g)', bits: 'r - x', calc: '4 + 0 + 1 = 5', desc: 'Assigned group' },
            { role: 'Others (o)', bits: 'r - -', calc: '4 + 0 + 0 = 4', desc: 'All other users' },
          ].map((col) => (
            <div key={col.role} className="p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
              <div className="text-xs font-medium text-slate-500 dark:text-zinc-400">{col.role}</div>
              <div className="mt-1 font-mono text-lg font-semibold tracking-widest text-emerald-600 dark:text-emerald-400">{col.bits}</div>
              <div className="mt-1 font-mono text-xs text-slate-700 dark:text-zinc-300 tabular-nums">{col.calc}</div>
              <div className="mt-1 text-xs text-slate-500 dark:text-zinc-400">{col.desc}</div>
            </div>
          ))}
        </div>
      );
    }

    if (kind === 'pipes-redirection') {
      return (
        <svg viewBox="0 0 720 160" className="w-full h-auto" role="img" aria-label="Pipes and file descriptors diagram">
          <rect x="20" y="45" width="145" height="65" rx="8" className="fill-white dark:fill-zinc-900 stroke-zinc-300 dark:stroke-zinc-700" strokeWidth="1.5" />
          <text x="92" y="74" textAnchor="middle" className="fill-slate-900 dark:fill-zinc-100 text-[12px] font-semibold">grep "404" log</text>
          <text x="92" y="94" textAnchor="middle" className="fill-slate-500 dark:fill-zinc-400 text-[10px] font-mono">fd 0: stdin</text>

          <line x1="165" y1="68" x2="255" y2="68" stroke="#10b981" strokeWidth="2.5" />
          <text x="210" y="58" textAnchor="middle" className="fill-emerald-600 dark:fill-emerald-400 text-[11px] font-mono">fd 1 | pipe</text>

          <line x1="165" y1="95" x2="255" y2="128" stroke="#f43f5e" strokeWidth="1.8" strokeDasharray="4 3" />
          <text x="210" y="138" textAnchor="middle" className="fill-rose-500 text-[10px] font-mono">fd 2 stderr (2&gt;/dev/null)</text>

          <rect x="260" y="45" width="145" height="65" rx="8" className="fill-white dark:fill-zinc-900 stroke-zinc-300 dark:stroke-zinc-700" strokeWidth="1.5" />
          <text x="332" y="74" textAnchor="middle" className="fill-slate-900 dark:fill-zinc-100 text-[12px] font-semibold">wc -l</text>
          <text x="332" y="94" textAnchor="middle" className="fill-slate-500 dark:fill-zinc-400 text-[10px] font-mono">counts piped lines</text>

          <line x1="405" y1="77" x2="495" y2="77" stroke="#10b981" strokeWidth="2.5" />
          <text x="450" y="67" textAnchor="middle" className="fill-emerald-600 dark:fill-emerald-400 text-[11px] font-mono">&gt; result.txt</text>

          <rect x="500" y="45" width="190" height="65" rx="8" className="fill-emerald-50 dark:fill-emerald-950/30 stroke-emerald-500/50" strokeWidth="1.5" />
          <text x="595" y="74" textAnchor="middle" className="fill-slate-900 dark:fill-zinc-100 text-[12px] font-semibold">Saved Output File</text>
          <text x="595" y="94" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-400 text-[11px] font-mono">result.txt</text>
        </svg>
      );
    }

    // Universal clean node flow for remaining diagram kinds
    const flowMap: Record<string, { title: string; steps: string[] }> = {
      'filesystem-tree': {
        title: 'Rooted Tree Hierarchy',
        steps: ['/ (Root)', '/etc (Configs)', '/home (Users)', '/var/log (Logs)', '/proc (Kernel)'],
      },
      'users-groups': {
        title: '/etc/passwd Entry Structure',
        steps: ['username', 'x (shadow)', 'UID (1000)', 'GID (1000)', '/home/student', '/bin/bash'],
      },
      'process-lifecycle': {
        title: 'Process Hierarchy & States',
        steps: ['PID 1 systemd', 'fork() Child', 'Running (R)', 'Sleeping (S)', 'SIGTERM (15)'],
      },
      'package-workflow': {
        title: 'Package Lifecycle',
        steps: ['apt update', 'Verify GPG Key', 'Resolve Deps', 'Download .deb', 'dpkg Configure'],
      },
      'network-dns-tcp': {
        title: 'Request Resolution Path',
        steps: ['/etc/hosts', 'DNS Server :53', 'ip route Gateway', 'TCP Handshake', 'Listening Socket'],
      },
      'bash-execution': {
        title: 'Script Pipeline',
        steps: ['#!/bin/bash', 'Expand $VARS', 'Evaluate [ cond ]', 'Loop / Command', 'Return $? Exit'],
      },
      'boot-systemd': {
        title: '7-Step Linux Boot',
        steps: ['UEFI', 'GRUB2', 'Kernel', 'initramfs', 'systemd (PID 1)', 'Services', 'Login'],
      },
      'storage-inodes': {
        title: 'File Metadata Chain',
        steps: ['Filename (dir)', 'Inode #1042', 'Owner & Mode', 'Block Pointers', 'Disk Sectors'],
      },
      'security-layers': {
        title: 'Defense in Depth',
        steps: ['UFW Firewall', 'SSH Keys Only', 'sudo Privilege', 'chmod 600', 'AppArmor / Logs'],
      },
      'containers-cgroups': {
        title: 'Shared Kernel Isolation',
        steps: ['Host Linux Kernel', 'PID / Net Namespaces', 'Cgroups CPU/RAM', 'Capabilities', 'Container App'],
      },
    };

    const spec = flowMap[kind] || flowMap['linux-architecture'];
    return (
      <div className="space-y-2">
        <div className="text-xs font-medium text-slate-500 dark:text-zinc-400">{spec.title}</div>
        <div className="flex flex-wrap items-center gap-2">
          {spec.steps.map((step, i) => (
            <React.Fragment key={step}>
              <div className="px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-mono text-slate-800 dark:text-zinc-200">
                {step}
              </div>
              {i < spec.steps.length - 1 && (
                <span className="text-emerald-600 dark:text-emerald-400 font-mono text-sm" aria-hidden="true">
                  →
                </span>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    );
  };

  return (
    <figure className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-900/50 p-4 space-y-3">
      {renderVisual()}
      {caption && (
        <figcaption className="text-xs text-slate-600 dark:text-zinc-400 border-t border-zinc-200/70 dark:border-zinc-800 pt-2">
          {caption}
        </figcaption>
      )}
    </figure>
  );
};
