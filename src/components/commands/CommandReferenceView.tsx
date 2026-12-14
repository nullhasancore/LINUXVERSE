import React, { useMemo, useState } from 'react';
import { AlertTriangle, Search, Terminal as TerminalIcon } from 'lucide-react';
import { COMMAND_REFERENCE } from '../../data/commands';
import { CommandReferenceItem, PageRoute } from '../../types/linux';
import { LinuxTerminal } from '../terminal/LinuxTerminal';

interface CommandReferenceViewProps {
  initialCommand?: string;
  onNavigate?: (route: PageRoute) => void;
}

const CATEGORIES = [
  'All',
  'Navigation',
  'File Operations',
  'Reading Files',
  'Text Processing',
  'System Info',
  'Disks & Storage',
  'Users & Permissions',
  'Processes',
  'Packages',
  'Archives',
  'Networking',
  'Services & Shell',
] as const;

export const CommandReferenceView: React.FC<CommandReferenceViewProps> = ({
  initialCommand,
}) => {
  const [category, setCategory] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [selectedCmd, setSelectedCmd] = useState<CommandReferenceItem>(() => {
    if (initialCommand) {
      return COMMAND_REFERENCE.find((c) => c.name === initialCommand) || COMMAND_REFERENCE[0];
    }
    return COMMAND_REFERENCE[0];
  });
  const [prefill, setPrefill] = useState<string>('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COMMAND_REFERENCE.filter((cmd) => {
      const catOk = category === 'All' || cmd.category === category;
      const textOk =
        !q ||
        cmd.name.toLowerCase().includes(q) ||
        cmd.summary.toLowerCase().includes(q) ||
        cmd.options.some((o) => o.flag.toLowerCase().includes(q) || o.description.toLowerCase().includes(q));
      return catOk && textOk;
    });
  }, [category, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
            Linux Command Reference
          </h1>
          <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
            Searchable manual with syntax, flags, expected outputs, and an inline sandbox to test any command live.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search commands or flags..."
            aria-label="Search commands or flags"
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-slate-900 dark:text-zinc-100"
          />
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
              category === cat
                ? 'bg-emerald-600 text-white'
                : 'border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 hover:border-emerald-500/50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Split Master-Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 divide-y divide-zinc-100 dark:divide-zinc-800 max-h-[620px] overflow-y-auto lv-scroll">
          {filtered.length === 0 ? (
            <div className="p-4 text-xs text-slate-500 dark:text-zinc-400">
              No commands match "{query}".
            </div>
          ) : (
            filtered.map((cmd) => (
              <button
                key={cmd.name}
                type="button"
                onClick={() => setSelectedCmd(cmd)}
                className={`w-full text-left p-3.5 transition-colors ${
                  selectedCmd.name === cmd.name
                    ? 'bg-emerald-500/10'
                    : 'hover:bg-slate-50 dark:hover:bg-zinc-800/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                    {cmd.name}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-zinc-400">{cmd.category}</span>
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-zinc-400 line-clamp-2">{cmd.summary}</p>
              </button>
            ))
          )}
        </div>

        <div className="lg:col-span-8 space-y-5">
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-200 dark:border-zinc-800 pb-4">
              <div>
                <div className="text-xs text-slate-500 dark:text-zinc-400">{selectedCmd.category}</div>
                <h2 className="text-2xl font-mono font-bold text-slate-900 dark:text-zinc-50 mt-0.5">
                  {selectedCmd.name}
                </h2>
                <p className="text-sm text-slate-700 dark:text-zinc-300 mt-1">{selectedCmd.summary}</p>
              </div>
              <button
                type="button"
                onClick={() => setPrefill(selectedCmd.examples[0]?.command || selectedCmd.name)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shrink-0"
              >
                <TerminalIcon className="w-3.5 h-3.5" />
                Load Example Below
              </button>
            </div>

            {selectedCmd.safetyWarning && (
              <div className="flex items-start gap-2.5 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-800 dark:text-amber-300">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{selectedCmd.safetyWarning}</span>
              </div>
            )}

            <div>
              <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400 mb-1.5">Syntax</div>
              <pre className="p-3 rounded-lg bg-[#0D1117] text-emerald-300 font-mono text-xs overflow-x-auto">
                {selectedCmd.syntax}
              </pre>
            </div>

            {selectedCmd.options.length > 0 && (
              <div>
                <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400 mb-1.5">Common Flags</div>
                <div className="divide-y divide-zinc-100 dark:divide-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-lg">
                  {selectedCmd.options.map((opt) => (
                    <div key={opt.flag} className="px-3 py-2 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4 text-xs">
                      <code className="font-mono font-semibold text-emerald-700 dark:text-emerald-400 sm:w-28 shrink-0">
                        {opt.flag}
                      </code>
                      <span className="text-slate-700 dark:text-zinc-300">{opt.description}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400">Example & Output</div>
              {selectedCmd.examples.map((ex, idx) => (
                <div key={idx} className="rounded-lg border border-zinc-200 dark:border-zinc-800 overflow-hidden">
                  <div className="bg-[#0D1117] p-3 font-mono text-xs space-y-1">
                    <div className="text-emerald-400">$ {ex.command}</div>
                    {ex.output && <pre className="text-zinc-300 whitespace-pre-wrap">{ex.output}</pre>}
                  </div>
                  <div className="p-3 text-xs text-slate-600 dark:text-zinc-400 space-y-1">
                    {ex.lineExplanations.map((l, i) => (
                      <div key={i}>• {l}</div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-2 border-t border-zinc-200 dark:border-zinc-800">
              <div className="text-slate-600 dark:text-zinc-400">
                Practice: <span className="text-slate-900 dark:text-zinc-200 font-medium">{selectedCmd.exercisePrompt}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-slate-500 dark:text-zinc-400">Related:</span>
                {selectedCmd.related.map((rel) => (
                  <button
                    key={rel}
                    type="button"
                    onClick={() => {
                      const found = COMMAND_REFERENCE.find((c) => c.name === rel);
                      if (found) setSelectedCmd(found);
                    }}
                    className="font-mono text-emerald-600 dark:text-emerald-400 hover:underline"
                  >
                    {rel}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <LinuxTerminal
            compact
            showTabs={false}
            prefillCommand={prefill}
            quickCommands={[selectedCmd.examples[0]?.command || selectedCmd.name]}
          />
        </div>
      </div>
    </div>
  );
};
