import React, { createContext, useContext, useState } from 'react';
import {
  CommandResult,
  ShellSessionState,
  createInitialShellSession,
  executeShellInput,
} from '../lib/linux/shell';
import { useProgress } from './ProgressContext';

export interface TerminalEntry {
  id: string;
  prompt: string;
  command: string;
  stdout: string;
  stderr: string;
  exitCode: number;
}

export interface TerminalTab {
  id: string;
  title: string;
  state: ShellSessionState;
  entries: TerminalEntry[];
}

interface TerminalContextValue {
  tabs: TerminalTab[];
  activeTabId: string;
  activeTab: TerminalTab;
  setActiveTabId: (id: string) => void;
  addTab: () => void;
  closeTab: (id: string) => void;
  runCommandInActiveTab: (rawInput: string) => CommandResult;
  clearActiveTab: () => void;
  resetActiveSession: () => void;
}

const TerminalContext = createContext<TerminalContextValue | null>(null);

function makePrompt(state: ShellSessionState): string {
  const shortCwd = state.cwd === state.home ? '~' : state.cwd.replace(state.home, '~');
  const symbol = state.user === 'root' ? '#' : '$';
  return `${state.user}@${state.sys.hostname}:${shortCwd}${symbol}`;
}

export const TerminalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { recordCommandRun } = useProgress();

  const [tabs, setTabs] = useState<TerminalTab[]>(() => [
    {
      id: 'tab-1',
      title: 'bash — 1',
      state: createInitialShellSession(),
      entries: [
        {
          id: 'welcome-msg',
          prompt: '',
          command: '',
          stdout:
            'LINUXVERSE Virtual Shell (Ubuntu 24.04 LTS simulation)\nType "help" for supported commands, or try "ls -la", "cat welcome.txt", "uname -a".',
          stderr: '',
          exitCode: 0,
        },
      ],
    },
  ]);
  const [activeTabId, setActiveTabId] = useState('tab-1');

  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0];

  const addTab = () => {
    const num = tabs.length + 1;
    const newId = `tab-${Date.now()}`;
    setTabs((prev) => [
      ...prev,
      {
        id: newId,
        title: `bash — ${num}`,
        state: createInitialShellSession(),
        entries: [
          {
            id: `init-${newId}`,
            prompt: '',
            command: '',
            stdout: `Opened new terminal session (${num}). Working directory: /home/student`,
            stderr: '',
            exitCode: 0,
          },
        ],
      },
    ]);
    setActiveTabId(newId);
  };

  const closeTab = (id: string) => {
    if (tabs.length <= 1) return;
    setTabs((prev) => {
      const remaining = prev.filter((t) => t.id !== id);
      if (activeTabId === id && remaining.length > 0) {
        setActiveTabId(remaining[0].id);
      }
      return remaining;
    });
  };

  const runCommandInActiveTab = (rawInput: string): CommandResult => {
    const current = tabs.find((t) => t.id === activeTabId) || tabs[0];
    const promptBefore = makePrompt(current.state);
    const result = executeShellInput(rawInput, current.state);

    if (rawInput.trim()) {
      recordCommandRun(rawInput.trim());
    }

    setTabs((prev) =>
      prev.map((tab) => {
        if (tab.id !== current.id) return tab;
        if (result.clear) {
          return {
            ...tab,
            state: result.nextState,
            entries: [],
          };
        }
        return {
          ...tab,
          state: result.nextState,
          entries: [
            ...tab.entries,
            {
              id: `cmd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              prompt: promptBefore,
              command: rawInput,
              stdout: result.stdout,
              stderr: result.stderr,
              exitCode: result.exitCode,
            },
          ],
        };
      })
    );

    return result;
  };

  const clearActiveTab = () => {
    setTabs((prev) =>
      prev.map((tab) => (tab.id === activeTab.id ? { ...tab, entries: [] } : tab))
    );
  };

  const resetActiveSession = () => {
    setTabs((prev) =>
      prev.map((tab) =>
        tab.id === activeTab.id
          ? {
              ...tab,
              state: createInitialShellSession(),
              entries: [
                {
                  id: `reset-${Date.now()}`,
                  prompt: '',
                  command: '',
                  stdout: 'Virtual filesystem and session state reset to clean defaults.',
                  stderr: '',
                  exitCode: 0,
                },
              ],
            }
          : tab
      )
    );
  };

  return (
    <TerminalContext.Provider
      value={{
        tabs,
        activeTabId,
        activeTab,
        setActiveTabId,
        addTab,
        closeTab,
        runCommandInActiveTab,
        clearActiveTab,
        resetActiveSession,
      }}
    >
      {children}
    </TerminalContext.Provider>
  );
};

export function useTerminal() {
  const ctx = useContext(TerminalContext);
  if (!ctx) throw new Error('useTerminal must be used inside TerminalProvider');
  return ctx;
}
