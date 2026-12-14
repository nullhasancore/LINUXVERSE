import React, { useMemo, useState } from 'react';
import { GitFork, List, Pause, Play, Plus, RotateCcw, Search, Square } from 'lucide-react';
import { SimProcess, createInitialSystemState } from '../../lib/linux/systemState';

interface TreeNode {
  proc: SimProcess;
  depth: number;
}

function buildProcessTree(list: SimProcess[]): TreeNode[] {
  const byPid = new Map<number, SimProcess>();
  list.forEach((p) => byPid.set(p.pid, p));

  const childrenMap = new Map<number, SimProcess[]>();
  const roots: SimProcess[] = [];

  for (const p of list) {
    if (p.ppid === 0 || !byPid.has(p.ppid) || p.ppid === p.pid) {
      roots.push(p);
    } else {
      const arr = childrenMap.get(p.ppid) || [];
      arr.push(p);
      childrenMap.set(p.ppid, arr);
    }
  }

  const ordered: TreeNode[] = [];
  const walk = (proc: SimProcess, depth: number) => {
    ordered.push({ proc, depth });
    const kids = (childrenMap.get(proc.pid) || []).sort((a, b) => a.pid - b.pid);
    for (const kid of kids) {
      walk(kid, depth + 1);
    }
  };

  roots.sort((a, b) => a.pid - b.pid).forEach((r) => walk(r, 0));
  return ordered;
}

export const ProcessManagerSim: React.FC = () => {
  const [processes, setProcesses] = useState<SimProcess[]>(() => createInitialSystemState().processes);
  const [sortBy, setSortBy] = useState<'cpu' | 'mem' | 'pid'>('cpu');
  const [viewMode, setViewMode] = useState<'table' | 'tree'>('table');
  const [stateFilter, setStateFilter] = useState<'ALL' | 'R' | 'S' | 'T'>('ALL');
  const [query, setQuery] = useState('');
  const [selectedPid, setSelectedPid] = useState<number>(1420);
  const [actionLog, setActionLog] = useState<string>('Select a process row to send signals or adjust scheduler priority.');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return processes.filter((p) => {
      const stateOk = stateFilter === 'ALL' || p.state === stateFilter;
      const textOk =
        !q ||
        String(p.pid).includes(q) ||
        p.user.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.command.toLowerCase().includes(q);
      return stateOk && textOk;
    });
  }, [processes, stateFilter, query]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      if (sortBy === 'pid') return a.pid - b.pid;
      if (sortBy === 'mem') return b.mem - a.mem;
      return b.cpu - a.cpu;
    });
  }, [filtered, sortBy]);

  const treeNodes = useMemo(() => buildProcessTree(filtered), [filtered]);

  const totalCpu = processes.filter((p) => p.state !== 'T').reduce((acc, p) => acc + p.cpu, 0);
  const totalMem = processes.reduce((acc, p) => acc + p.mem, 0);
  const selected = processes.find((p) => p.pid === selectedPid) || sorted[0];

  const sendSignal = (pid: number, signal: 'SIGTERM' | 'SIGKILL' | 'SIGSTOP' | 'SIGCONT') => {
    if (pid === 1) {
      setActionLog('Refused: PID 1 (systemd) is the init ancestor and cannot be terminated.');
      return;
    }
    if (signal === 'SIGTERM' || signal === 'SIGKILL') {
      setProcesses((prev) => prev.filter((p) => p.pid !== pid && p.ppid !== pid));
      setActionLog(`Sent ${signal} to PID ${pid}. Process exited and resources were reclaimed.`);
    } else if (signal === 'SIGSTOP') {
      setProcesses((prev) =>
        prev.map((p) => (p.pid === pid ? { ...p, state: 'T', cpu: 0 } : p))
      );
      setActionLog(`Sent SIGSTOP (19) to PID ${pid}. Process paused in state T (Stopped).`);
    } else if (signal === 'SIGCONT') {
      setProcesses((prev) =>
        prev.map((p) => (p.pid === pid ? { ...p, state: 'R', cpu: 3.4 } : p))
      );
      setActionLog(`Sent SIGCONT (18) to PID ${pid}. Process resumed execution.`);
    }
  };

  const adjustNice = (pid: number, delta: number) => {
    setProcesses((prev) =>
      prev.map((p) => {
        if (p.pid !== pid) return p;
        const nextNice = Math.max(-20, Math.min(19, p.nice + delta));
        return { ...p, nice: nextNice };
      })
    );
    setActionLog(`Updated nice value for PID ${pid} (renice). Lower nice = higher scheduling priority.`);
  };

  const spawnWorker = () => {
    const maxPid = Math.max(...processes.map((p) => p.pid), 1500);
    const newPid = maxPid + Math.floor(10 + Math.random() * 40);
    const worker: SimProcess = {
      pid: newPid,
      ppid: 1180,
      user: 'student',
      name: 'python3',
      command: 'python3 batch_worker.py --threads=2',
      state: 'R',
      cpu: Number((18 + Math.random() * 14).toFixed(1)),
      mem: Number((2.2 + Math.random() * 2).toFixed(1)),
      nice: 0,
      tty: 'pts/0',
    };
    setProcesses((prev) => [...prev, worker]);
    setSelectedPid(newPid);
    setActionLog(`Spawned child process PID ${newPid} under parent bash (PPID 1180).`);
  };

  const resetAll = () => {
    setProcesses(createInitialSystemState().processes);
    setSelectedPid(1420);
    setQuery('');
    setStateFilter('ALL');
    setActionLog('Restored default system process table.');
  };

  return (
    <div className="space-y-5">
      {/* Top Resource Meters & Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4">
          <div className="flex justify-between text-xs text-slate-500 dark:text-zinc-400">
            <span>Simulated CPU Load</span>
            <span className="font-mono font-semibold text-slate-900 dark:text-zinc-100 tabular-nums">
              {Math.min(100, totalCpu).toFixed(1)}%
            </span>
          </div>
          <div className="mt-2 h-2 rounded-full bg-slate-200 dark:bg-zinc-800 overflow-hidden">
            <div
              className={`h-full transition-all ${totalCpu > 65 ? 'bg-amber-500' : 'bg-emerald-500'}`}
              style={{ width: `${Math.min(100, totalCpu)}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4">
          <div className="flex justify-between text-xs text-slate-500 dark:text-zinc-400">
            <span>Memory Footprint</span>
            <span className="font-mono font-semibold text-slate-900 dark:text-zinc-100 tabular-nums">
              {Math.min(100, totalMem).toFixed(1)}%
            </span>
          </div>
          <div className="mt-2 h-2 rounded-full bg-slate-200 dark:bg-zinc-800 overflow-hidden">
            <div className="h-full bg-sky-500 transition-all" style={{ width: `${Math.min(100, totalMem)}%` }} />
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={spawnWorker}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Spawn Process
          </button>
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Search, View Mode & State Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter PID, user, command..."
              aria-label="Filter processes"
              className="pl-8 pr-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-slate-900 dark:text-zinc-100 w-52"
            />
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
            {(['ALL', 'R', 'S', 'T'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStateFilter(st)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                  stateFilter === st
                    ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 shadow-sm'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900'
                }`}
              >
                {st === 'ALL' ? 'All States' : st === 'R' ? 'Running (R)' : st === 'S' ? 'Sleeping (S)' : 'Stopped (T)'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
              viewMode === 'table'
                ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 shadow-sm'
                : 'text-slate-600 dark:text-zinc-400'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            Table
          </button>
          <button
            type="button"
            onClick={() => setViewMode('tree')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
              viewMode === 'tree'
                ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 shadow-sm'
                : 'text-slate-600 dark:text-zinc-400'
            }`}
          >
            <GitFork className="w-3.5 h-3.5" />
            PPID Tree
          </button>
        </div>
      </div>

      {/* Sort & Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {viewMode === 'table' ? (
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
            {(['cpu', 'mem', 'pid'] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setSortBy(key)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                  sortBy === key
                    ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 shadow-sm'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900'
                }`}
              >
                Sort by {key.toUpperCase()}
              </button>
            ))}
          </div>
        ) : (
          <div className="text-xs text-slate-500 dark:text-zinc-400">
            Parent-child process hierarchy (systemd PID 1 ancestor)
          </div>
        )}

        {selected && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono text-slate-500 dark:text-zinc-400">
              PID {selected.pid} ({selected.name}):
            </span>
            <button
              type="button"
              onClick={() => sendSignal(selected.pid, selected.state === 'T' ? 'SIGCONT' : 'SIGSTOP')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800"
            >
              {selected.state === 'T' ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
              {selected.state === 'T' ? 'SIGCONT (18)' : 'SIGSTOP (19)'}
            </button>
            <button
              type="button"
              onClick={() => sendSignal(selected.pid, 'SIGTERM')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 text-xs font-medium text-amber-700 dark:text-amber-300 hover:bg-amber-500/20"
            >
              <Square className="w-3 h-3" />
              SIGTERM (15)
            </button>
            <button
              type="button"
              onClick={() => sendSignal(selected.pid, 'SIGKILL')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 text-xs font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-500/20"
            >
              SIGKILL (9)
            </button>
            <button
              type="button"
              onClick={() => adjustNice(selected.pid, 5)}
              className="px-2.5 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs font-mono text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800"
            >
              renice +5
            </button>
          </div>
        )}
      </div>

      {/* Process Table or Tree */}
      {viewMode === 'table' ? (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs font-mono">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 text-slate-500 dark:text-zinc-400">
                <th className="py-2.5 px-3">PID</th>
                <th className="py-2.5 px-3">PPID</th>
                <th className="py-2.5 px-3">USER</th>
                <th className="py-2.5 px-3">STATE</th>
                <th className="py-2.5 px-3 text-right">NI</th>
                <th className="py-2.5 px-3 text-right">CPU%</th>
                <th className="py-2.5 px-3 text-right">MEM%</th>
                <th className="py-2.5 px-3">COMMAND</th>
              </tr>
            </thead>
            <tbody>
              {sorted.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-6 text-center text-slate-500 dark:text-zinc-400">
                    No processes match the current filter.
                  </td>
                </tr>
              ) : (
                sorted.map((p) => {
                  const isSelected = selected?.pid === p.pid;
                  return (
                    <tr
                      key={p.pid}
                      onClick={() => setSelectedPid(p.pid)}
                      className={`border-b border-zinc-100 dark:border-zinc-800/60 cursor-pointer transition-colors tabular-nums ${
                        isSelected
                          ? 'bg-emerald-500/10 text-emerald-900 dark:text-emerald-200'
                          : 'hover:bg-slate-50 dark:hover:bg-zinc-800/40 text-slate-800 dark:text-zinc-200'
                      }`}
                    >
                      <td className="py-2.5 px-3 font-semibold">{p.pid}</td>
                      <td className="py-2.5 px-3 text-slate-500 dark:text-zinc-400">{p.ppid}</td>
                      <td className="py-2.5 px-3">{p.user}</td>
                      <td className="py-2.5 px-3">
                        {p.state === 'R' ? 'R (Running)' : p.state === 'T' ? 'T (Stopped)' : 'S (Sleeping)'}
                      </td>
                      <td className="py-2.5 px-3 text-right">{p.nice}</td>
                      <td className="py-2.5 px-3 text-right">{p.cpu.toFixed(1)}</td>
                      <td className="py-2.5 px-3 text-right">{p.mem.toFixed(1)}</td>
                      <td className="py-2.5 px-3 truncate max-w-[260px]">{p.command}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4 space-y-1 font-mono text-xs">
          {treeNodes.length === 0 ? (
            <div className="py-4 text-center text-slate-500 dark:text-zinc-400">
              No processes match the current filter.
            </div>
          ) : (
            treeNodes.map(({ proc, depth }) => {
              const isSelected = selected?.pid === proc.pid;
              return (
                <button
                  key={proc.pid}
                  type="button"
                  onClick={() => setSelectedPid(proc.pid)}
                  style={{ paddingLeft: `${depth * 22 + 12}px` }}
                  className={`w-full text-left py-2 pr-3 rounded-lg flex flex-wrap items-center justify-between gap-2 transition-colors ${
                    isSelected
                      ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                      : 'hover:bg-slate-50 dark:hover:bg-zinc-800/50 text-slate-800 dark:text-zinc-200'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="text-slate-400 dark:text-zinc-500">{depth > 0 ? '└─' : '●'}</span>
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      [{proc.pid}]
                    </span>
                    <span>{proc.name}</span>
                    <span className="text-slate-500 dark:text-zinc-400">({proc.user})</span>
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-zinc-400 tabular-nums">
                    {proc.state} · CPU {proc.cpu.toFixed(1)}% · {proc.command}
                  </span>
                </button>
              );
            })
          )}
        </div>
      )}

      {/* Feedback Banner */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/50 px-4 py-3 text-xs text-slate-700 dark:text-zinc-300">
        {actionLog}
      </div>
    </div>
  );
};
