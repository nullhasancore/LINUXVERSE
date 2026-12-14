import React, { useEffect, useRef, useState } from 'react';
import { Plus, RotateCcw, Terminal as TerminalIcon, Trash2, X } from 'lucide-react';
import { useTerminal } from '../../context/TerminalContext';
import { CommandResult, ShellSessionState, getTabCompletions } from '../../lib/linux/shell';

interface LinuxTerminalProps {
  compact?: boolean;
  quickCommands?: string[];
  prefillCommand?: string;
  onCommandExecuted?: (command: string, result: CommandResult, state: ShellSessionState) => void;
  showTabs?: boolean;
}

export const LinuxTerminal: React.FC<LinuxTerminalProps> = ({
  compact = false,
  quickCommands = [],
  prefillCommand,
  onCommandExecuted,
  showTabs = true,
}) => {
  const {
    tabs,
    activeTabId,
    activeTab,
    setActiveTabId,
    addTab,
    closeTab,
    runCommandInActiveTab,
    clearActiveTab,
    resetActiveSession,
  } = useTerminal();

  const [input, setInput] = useState('');
  const [historyIdx, setHistoryIdx] = useState<number | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (prefillCommand) {
      setInput(prefillCommand);
      inputRef.current?.focus();
    }
  }, [prefillCommand]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activeTab.entries, activeTabId]);

  const promptLabel = (() => {
    const s = activeTab.state;
    const shortCwd = s.cwd === s.home ? '~' : s.cwd.replace(s.home, '~');
    const symbol = s.user === 'root' ? '#' : '$';
    return `${s.user}@${s.sys.hostname}:${shortCwd}${symbol}`;
  })();

  const handleSubmit = (cmdOverride?: string) => {
    const text = cmdOverride !== undefined ? cmdOverride : input;
    const result = runCommandInActiveTab(text);
    setInput('');
    setHistoryIdx(null);
    setSuggestions([]);
    if (onCommandExecuted) {
      onCommandExecuted(text.trim(), result, result.nextState);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const hist = activeTab.state.history;
      if (hist.length === 0) return;
      const nextIdx = historyIdx === null ? hist.length - 1 : Math.max(0, historyIdx - 1);
      setHistoryIdx(nextIdx);
      setInput(hist[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const hist = activeTab.state.history;
      if (historyIdx === null) return;
      if (historyIdx >= hist.length - 1) {
        setHistoryIdx(null);
        setInput('');
      } else {
        const nextIdx = historyIdx + 1;
        setHistoryIdx(nextIdx);
        setInput(hist[nextIdx]);
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const res = getTabCompletions(input, activeTab.state);
      setInput(res.completed);
      setSuggestions(res.suggestions.length > 1 ? res.suggestions : []);
    } else if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      clearActiveTab();
    } else if (e.ctrlKey && e.key.toLowerCase() === 'c') {
      e.preventDefault();
      setInput('');
      setSuggestions([]);
    }
  };

  return (
    <div
      className="rounded-xl border border-zinc-300 dark:border-zinc-800 bg-[#0D1117] text-zinc-100 overflow-hidden shadow-sm"
      onClick={() => inputRef.current?.focus()}
    >
      {/* Terminal Top Bar */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 bg-[#161B22] border-b border-zinc-800">
        <div className="flex items-center gap-1.5 overflow-x-auto lv-scroll">
          <TerminalIcon className="w-4 h-4 text-emerald-400 shrink-0 mr-1" />
          {showTabs ? (
            <>
              {tabs.map((tab) => (
                <div
                  key={tab.id}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                    tab.id === activeTabId
                      ? 'bg-[#0D1117] text-emerald-300 border border-zinc-700'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60'
                  }`}
                  onClick={(ev) => {
                    ev.stopPropagation();
                    setActiveTabId(tab.id);
                  }}
                >
                  <span>{tab.title}</span>
                  {tabs.length > 1 && (
                    <button
                      type="button"
                      aria-label={`Close ${tab.title}`}
                      onClick={(ev) => {
                        ev.stopPropagation();
                        closeTab(tab.id);
                      }}
                      className="text-zinc-500 hover:text-zinc-200"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                aria-label="New terminal tab"
                onClick={(ev) => {
                  ev.stopPropagation();
                  addTab();
                }}
                className="p-1 rounded text-zinc-400 hover:text-emerald-300 hover:bg-zinc-800 transition-colors"
                title="Open new terminal session"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <span className="text-xs font-mono text-zinc-300">student@linuxverse — bash</span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={(ev) => {
              ev.stopPropagation();
              clearActiveTab();
            }}
            className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
            title="Clear output (Ctrl+L)"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Clear</span>
          </button>
          <button
            type="button"
            onClick={(ev) => {
              ev.stopPropagation();
              resetActiveSession();
            }}
            className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs text-zinc-400 hover:text-amber-300 hover:bg-zinc-800 transition-colors"
            title="Reset virtual filesystem"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Quick-Run Helper Chips for Beginners */}
      {quickCommands.length > 0 && (
        <div
          className="flex flex-wrap items-center gap-1.5 px-3 py-2 bg-[#12171E] border-b border-zinc-800/80"
          onClick={(e) => e.stopPropagation()}
        >
          <span className="text-[11px] font-medium text-zinc-400 mr-1">Try:</span>
          {quickCommands.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => handleSubmit(cmd)}
              className="px-2 py-0.5 rounded bg-zinc-800/80 hover:bg-emerald-950/70 border border-zinc-700 hover:border-emerald-600/60 text-xs font-mono text-emerald-300 transition-colors whitespace-nowrap"
            >
              {cmd}
            </button>
          ))}
        </div>
      )}

      {/* Output Area */}
      <div
        ref={scrollRef}
        className={`p-4 font-mono text-[13px] leading-relaxed overflow-y-auto lv-scroll space-y-2 ${
          compact ? 'h-64' : 'h-[420px]'
        }`}
      >
        {activeTab.entries.map((entry) => (
          <div key={entry.id} className="space-y-1">
            {entry.command && (
              <div className="flex flex-wrap items-baseline gap-x-2">
                <span className="text-emerald-400 font-medium select-none">{entry.prompt}</span>
                <span className="text-zinc-100 break-all">{entry.command}</span>
              </div>
            )}
            {entry.stdout && (
              <pre className="whitespace-pre-wrap break-words text-zinc-300 font-mono text-[13px]">
                {entry.stdout.replace(/\n$/, '')}
              </pre>
            )}
            {entry.stderr && (
              <pre className="whitespace-pre-wrap break-words text-rose-400 font-mono text-[13px]">
                {entry.stderr.replace(/\n$/, '')}
              </pre>
            )}
          </div>
        ))}

        {/* Tab completion hints */}
        {suggestions.length > 0 && (
          <div className="flex flex-wrap gap-2 py-1 text-xs text-emerald-300/90">
            {suggestions.map((s) => (
              <span key={s} className="font-mono">
                {s}
              </span>
            ))}
          </div>
        )}

        {/* Active Prompt Input */}
        <div className="flex items-center gap-2 pt-1">
          <span className="text-emerald-400 font-medium shrink-0 select-none">{promptLabel}</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-label="Linux terminal command input"
            placeholder="Type a Linux command (Tab to autocomplete)..."
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            className="w-full bg-transparent text-zinc-100 placeholder-zinc-600 focus:outline-none font-mono text-[13px]"
          />
        </div>
      </div>
    </div>
  );
};
