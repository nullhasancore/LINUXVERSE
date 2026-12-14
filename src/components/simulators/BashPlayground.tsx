import React, { useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { executeBashScript } from '../../lib/linux/shell';
import { useTerminal } from '../../context/TerminalContext';

const STARTER_SCRIPTS = [
  {
    name: 'Variables & Loop',
    args: 'Linux',
    code: `#!/bin/bash
NAME="Student"
TARGET=$1
echo "Welcome $NAME to $TARGET scripting!"

for STEP in 1 2 3; do
  echo "Processing task #$STEP"
done`,
  },
  {
    name: 'Conditional File Check',
    args: '',
    code: `#!/bin/bash
CONFIG="/etc/os-release"

if [ -f "$CONFIG" ]; then
  echo "Found system release file:"
  head -n 2 "$CONFIG"
else
  echo "Missing configuration file!"
fi`,
  },
  {
    name: 'Arithmetic Counter',
    args: '',
    code: `#!/bin/bash
COUNT=0
for SERVER in web-01 web-02 db-01; do
  COUNT=$((COUNT + 1))
  echo "Checked node $COUNT: $SERVER (healthy)"
done
echo "Total nodes verified: $COUNT"`,
  },
  {
    name: 'Log Incident Scanner',
    args: '',
    code: `#!/bin/bash
LOG_FILE="/var/log/syslog"
echo "Scanning $LOG_FILE for errors..."
grep -i "error" "$LOG_FILE"
echo "Exit status code: $?"`,
  },
  {
    name: 'Functions & While Loop',
    args: 'prod',
    code: `#!/bin/bash
ENV=$1

check_env() {
  if [ "$1" = "prod" ]; then
    echo "Environment [$1]: strict safeguards active"
  elif [ "$1" = "staging" ]; then
    echo "Environment [$1]: pre-release checks active"
  else
    echo "Environment [$1]: local sandbox mode"
  fi
}

check_env "$ENV"

RETRY=1
while [ $RETRY -le 3 ]; do
  echo "Health probe attempt #$RETRY"
  RETRY=$((RETRY + 1))
done`,
  },
];

export const BashPlayground: React.FC = () => {
  const { activeTab } = useTerminal();
  const [selectedPreset, setSelectedPreset] = useState(0);
  const [code, setCode] = useState(STARTER_SCRIPTS[0].code);
  const [argsInput, setArgsInput] = useState(STARTER_SCRIPTS[0].args);
  const [output, setOutput] = useState<{
    stdout: string;
    stderr: string;
    exitCode: number;
    variables: Record<string, string>;
    trace: { lineNumber: number; line: string; output: string }[];
  } | null>(null);

  const runScript = () => {
    const args = argsInput.trim() ? argsInput.trim().split(/\s+/) : [];
    const res = executeBashScript(code, activeTab.state, args);
    setOutput({
      stdout: res.stdout,
      stderr: res.stderr,
      exitCode: res.exitCode,
      variables: res.variables,
      trace: res.trace,
    });
  };

  const loadPreset = (idx: number) => {
    setSelectedPreset(idx);
    setCode(STARTER_SCRIPTS[idx].code);
    setArgsInput(STARTER_SCRIPTS[idx].args);
    setOutput(null);
  };

  return (
    <div className="space-y-5">
      {/* Starter Templates */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {STARTER_SCRIPTS.map((s, idx) => (
            <button
              key={s.name}
              type="button"
              onClick={() => loadPreset(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                selectedPreset === idx
                  ? 'bg-emerald-600 text-white'
                  : 'border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 hover:border-emerald-500/60'
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => loadPreset(selectedPreset)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={runScript}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
          >
            <Play className="w-3.5 h-3.5" />
            Run Script
          </button>
        </div>
      </div>

      {/* Editor + Output Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 space-y-3">
          <div className="rounded-xl border border-zinc-300 dark:border-zinc-800 bg-[#0D1117] overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 bg-[#161B22] border-b border-zinc-800 text-xs font-mono text-zinc-400">
              <span>script.sh</span>
              <span>#!/bin/bash</span>
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              rows={12}
              spellCheck={false}
              aria-label="Bash script editor"
              className="w-full p-4 bg-transparent text-zinc-100 font-mono text-xs leading-relaxed focus:outline-none resize-y"
            />
          </div>

          <label className="flex items-center gap-3 text-xs">
            <span className="text-slate-500 dark:text-zinc-400 font-mono shrink-0">Positional args ($1, $2):</span>
            <input
              type="text"
              value={argsInput}
              onChange={(e) => setArgsInput(e.target.value)}
              placeholder="e.g. Linux staging"
              className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 font-mono text-xs text-slate-900 dark:text-zinc-100"
            />
          </label>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-[#0D1117] p-4 space-y-2 min-h-[190px]">
            <div className="flex items-center justify-between text-xs font-mono text-zinc-400 border-b border-zinc-800 pb-2">
              <span>Terminal Output</span>
              {output && (
                <span className={output.exitCode === 0 ? 'text-emerald-400' : 'text-rose-400'}>
                  Exit code: {output.exitCode}
                </span>
              )}
            </div>
            {!output ? (
              <p className="text-xs font-mono text-zinc-500 pt-2">
                Click "Run Script" to execute your Bash script safely inside the virtual sandbox.
              </p>
            ) : (
              <div className="space-y-2">
                {output.stdout && (
                  <pre className="text-xs font-mono text-zinc-200 whitespace-pre-wrap">{output.stdout}</pre>
                )}
                {output.stderr && (
                  <pre className="text-xs font-mono text-rose-400 whitespace-pre-wrap">{output.stderr}</pre>
                )}
              </div>
            )}
          </div>

          {/* Variables & Execution Trace */}
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4 space-y-3">
            <div className="text-xs font-semibold text-slate-900 dark:text-zinc-100">
              Variable State & Step Trace
            </div>
            {output && Object.keys(output.variables).length > 0 ? (
              <div className="flex flex-wrap gap-3 text-xs font-mono">
                {Object.entries(output.variables).map(([k, v]) => (
                  <div key={k} className="text-slate-700 dark:text-zinc-300">
                    <span className="text-emerald-600 dark:text-emerald-400">{k}</span>="{v}"
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-xs text-slate-500 dark:text-zinc-400">
                Variables assigned during script execution appear here.
              </div>
            )}

            {output && output.trace.length > 0 && (
              <div className="max-h-36 overflow-y-auto lv-scroll border-t border-zinc-200 dark:border-zinc-800 pt-2 space-y-1 text-[11px] font-mono">
                {output.trace.slice(0, 12).map((step, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-slate-600 dark:text-zinc-400">
                    <span className="text-slate-400 shrink-0 tabular-nums">L{step.lineNumber}</span>
                    <span className="text-slate-800 dark:text-zinc-200 truncate">{step.line}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
