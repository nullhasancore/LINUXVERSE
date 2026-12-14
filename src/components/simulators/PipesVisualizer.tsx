import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';

interface PipelinePreset {
  id: string;
  label: string;
  cmdA: string;
  operator: '|' | '>' | '>>' | '2>/dev/null' | '&&' | '||';
  cmdB: string;
  stdinLines: string[];
  stdoutFromA: string[];
  stderrFromA: string[];
  finalResult: string[];
  explanation: string;
}

const PIPELINE_PRESETS: PipelinePreset[] = [
  {
    id: 'pipe-grep-wc',
    label: 'Filter & Count Logs (|)',
    cmdA: 'grep "404" access.log',
    operator: '|',
    cmdB: 'wc -l',
    stdinLines: [
      '192.168.1.10 GET / 200',
      '203.0.113.55 GET /admin.php 404',
      '203.0.113.55 GET /.env 404',
    ],
    stdoutFromA: ['203.0.113.55 GET /admin.php 404', '203.0.113.55 GET /.env 404'],
    stderrFromA: [],
    finalResult: ['2'],
    explanation: 'Pipe (|) connects stdout (fd 1) of grep directly to stdin (fd 0) of wc -l so it counts only the matching lines.',
  },
  {
    id: 'redir-overwrite',
    label: 'Overwrite File (>)',
    cmdA: 'echo "server=online"',
    operator: '>',
    cmdB: 'status.conf',
    stdinLines: ['(command arguments)'],
    stdoutFromA: ['server=online'],
    stderrFromA: [],
    finalResult: ['status.conf now contains ONLY: server=online'],
    explanation: '> redirects stdout (fd 1) into a file, truncating any old contents first.',
  },
  {
    id: 'redir-append',
    label: 'Append Log Line (>>)',
    cmdA: 'date',
    operator: '>>',
    cmdB: 'deploy.log',
    stdinLines: ['(system clock)'],
    stdoutFromA: ['Sat Dec 12 15:45:00 UTC 2026'],
    stderrFromA: [],
    finalResult: ['Existing lines preserved + appended: Sat Dec 12 15:45:00 UTC 2026'],
    explanation: '>> preserves existing contents of deploy.log and adds stdout cleanly to the bottom.',
  },
  {
    id: 'stderr-null',
    label: 'Silence Errors (2>/dev/null)',
    cmdA: 'find / -name "*.conf"',
    operator: '2>/dev/null',
    cmdB: 'Terminal Screen',
    stdinLines: ['Filesystem traversal'],
    stdoutFromA: ['/etc/resolv.conf', '/etc/ssh/sshd_config'],
    stderrFromA: ['find: /root: Permission denied', 'find: /proc/1/fd: Permission denied'],
    finalResult: ['/etc/resolv.conf', '/etc/ssh/sshd_config'],
    explanation: 'File descriptor 2 (stderr) is routed to /dev/null while valid matches on fd 1 (stdout) still print cleanly.',
  },
  {
    id: 'chain-and',
    label: 'Run On Success (&&)',
    cmdA: 'mkdir -p releases',
    operator: '&&',
    cmdB: 'touch releases/v1.0.tar.gz',
    stdinLines: ['Exit code check: 0 (success)'],
    stdoutFromA: ['Exit code 0 — mkdir succeeded'],
    stderrFromA: [],
    finalResult: ['touch runs ONLY because Command A exited with 0'],
    explanation: '&& short-circuits if the first command fails (exit code != 0), preventing broken follow-up steps.',
  },
  {
    id: 'chain-or',
    label: 'Fallback On Failure (||)',
    cmdA: 'grep -q "FATAL" /var/log/syslog',
    operator: '||',
    cmdB: 'echo "No fatal errors"',
    stdinLines: ['Exit code check: 1 (no match)'],
    stdoutFromA: ['Exit code 1 — pattern not found'],
    stderrFromA: [],
    finalResult: ['No fatal errors'],
    explanation: '|| executes Command B only when Command A returns a non-zero exit code—ideal for fallback alerts.',
  },
];

export const PipesVisualizer: React.FC = () => {
  const [selectedId, setSelectedId] = useState(PIPELINE_PRESETS[0].id);
  const [showStderr, setShowStderr] = useState(true);

  const preset = PIPELINE_PRESETS.find((p) => p.id === selectedId) || PIPELINE_PRESETS[0];

  return (
    <div className="space-y-5">
      {/* Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {PIPELINE_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedId(p.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                p.id === selectedId
                  ? 'bg-emerald-600 text-white'
                  : 'border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-300'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-zinc-300 cursor-pointer">
          <input
            type="checkbox"
            checked={showStderr}
            onChange={(e) => setShowStderr(e.target.checked)}
            className="h-4 w-4 accent-emerald-600"
          />
          <span>Highlight fd 2 (stderr) stream</span>
        </label>
      </div>

      {/* Visual Data-Flow Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-11 gap-3 items-stretch">
        {/* Stage 1: Input */}
        <div className="lg:col-span-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4 space-y-2">
          <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">fd 0 · stdin + Command A</div>
          <div className="font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            {preset.cmdA}
          </div>
          <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 space-y-1 font-mono text-[11px] text-slate-600 dark:text-zinc-400">
            {preset.stdinLines.map((line, i) => (
              <div key={i} className="truncate">
                {line}
              </div>
            ))}
          </div>
        </div>

        {/* Arrow 1 */}
        <div className="lg:col-span-1 flex flex-col items-center justify-center py-2">
          <span className="px-2.5 py-1 rounded bg-emerald-500/15 border border-emerald-500/40 font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300">
            {preset.operator}
          </span>
          <ArrowRight className="w-4 h-4 text-emerald-500 mt-1 hidden lg:block" />
        </div>

        {/* Stage 2: Streams */}
        <div className="lg:col-span-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4 space-y-3">
          <div>
            <div className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400">fd 1 · stdout</div>
            <div className="mt-1 space-y-1 font-mono text-[11px] text-slate-800 dark:text-zinc-200">
              {preset.stdoutFromA.map((l, i) => (
                <div key={i}>{l}</div>
              ))}
            </div>
          </div>
          {showStderr && preset.stderrFromA.length > 0 && (
            <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800">
              <div className="text-[11px] font-mono text-rose-500">fd 2 · stderr (dropped to /dev/null)</div>
              <div className="mt-1 space-y-1 font-mono text-[11px] text-rose-400 line-through">
                {preset.stderrFromA.map((l, i) => (
                  <div key={i}>{l}</div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Arrow 2 */}
        <div className="lg:col-span-1 flex items-center justify-center py-2">
          <ArrowRight className="w-4 h-4 text-emerald-500 hidden lg:block" />
        </div>

        {/* Stage 3: Destination */}
        <div className="lg:col-span-3 rounded-xl border border-emerald-500/40 bg-emerald-500/5 p-4 space-y-2">
          <div className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400">Destination: {preset.cmdB}</div>
          <div className="space-y-1 font-mono text-xs text-slate-900 dark:text-zinc-100">
            {preset.finalResult.map((l, i) => (
              <div key={i}>{l}</div>
            ))}
          </div>
        </div>
      </div>

      {/* Explanation */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/50 p-4 text-xs text-slate-700 dark:text-zinc-300">
        {preset.explanation}
      </div>
    </div>
  );
};
