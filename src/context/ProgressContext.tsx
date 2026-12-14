import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { BadgeDefinition, SimulatorId, UserProgressState } from '../types/linux';

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: 'first-command',
    title: 'First Command',
    description: 'Executed your first command inside the LINUXVERSE virtual terminal.',
    criteriaLabel: 'Run 1 command in Terminal',
    xpBonus: 25,
  },
  {
    id: 'terminal-explorer',
    title: 'Terminal Explorer',
    description: 'Practiced 15+ commands across navigation, file reading, and inspection.',
    criteriaLabel: 'Run 15 terminal commands',
    xpBonus: 50,
  },
  {
    id: 'thirty-min-graduate',
    title: 'First 30 Minutes Graduate',
    description: 'Completed all 6 guided stages of The First 30 Minutes of Linux.',
    criteriaLabel: 'Finish all 6 beginner stages',
    xpBonus: 120,
  },
  {
    id: 'filesystem-navigator',
    title: 'File System Navigator',
    description: 'Explored the Filesystem Hierarchy Simulator and completed navigation lessons.',
    criteriaLabel: 'Use Filesystem Explorer + 2 lessons',
    xpBonus: 60,
  },
  {
    id: 'permission-master',
    title: 'Permission Master',
    description: 'Used the Permissions Calculator and mastered chmod octal notation.',
    criteriaLabel: 'Use Permissions Lab + complete a permission challenge',
    xpBonus: 80,
  },
  {
    id: 'process-manager',
    title: 'Process Manager',
    description: 'Inspected PIDs, parent/child hierarchies, and signals in the Process Simulator.',
    criteriaLabel: 'Use Process Simulator',
    xpBonus: 60,
  },
  {
    id: 'networking-beginner',
    title: 'Networking Beginner',
    description: 'Simulated DNS lookups, routing, and packet checks in the Networking Lab.',
    criteriaLabel: 'Use Networking Lab',
    xpBonus: 60,
  },
  {
    id: 'bash-scripter',
    title: 'Bash Scripter',
    description: 'Executed shell scripts in the Bash Playground.',
    criteriaLabel: 'Run a script in Bash Playground',
    xpBonus: 75,
  },
  {
    id: 'linux-administrator',
    title: 'Linux Administrator',
    description: 'Completed 10+ lessons and 3+ practical challenges across modules.',
    criteriaLabel: '10 lessons + 3 challenges',
    xpBonus: 200,
  },
];

export interface LevelInfo {
  level: number;
  title: string;
  minXp: number;
  nextXp: number;
}

const LEVELS: LevelInfo[] = [
  { level: 1, title: 'Linux Apprentice', minXp: 0, nextXp: 150 },
  { level: 2, title: 'Terminal Explorer', minXp: 150, nextXp: 400 },
  { level: 3, title: 'Filesystem Navigator', minXp: 400, nextXp: 800 },
  { level: 4, title: 'Shell Operator', minXp: 800, nextXp: 1400 },
  { level: 5, title: 'Systems Practitioner', minXp: 1400, nextXp: 2200 },
  { level: 6, title: 'Linux Administrator', minXp: 2200, nextXp: 3500 },
  { level: 7, title: 'Kernel Architect', minXp: 3500, nextXp: 99999 },
];

export function getLevelInfo(xp: number): LevelInfo {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (xp >= LEVELS[i].minXp) return LEVELS[i];
  }
  return LEVELS[0];
}

const STORAGE_KEY = 'linuxverse_progress_v1';
const THEME_KEY = 'linuxverse_theme';

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

const DEFAULT_STATE: UserProgressState = {
  profileName: 'Student',
  accountMode: 'guest',
  dailyGoalMinutes: 30,
  xp: 0,
  streakDays: 1,
  lastActiveDate: todayIso(),
  completedLessons: [],
  completedThirtyMinStages: [],
  completedChallenges: [],
  quizScores: {},
  commandMastery: {},
  unlockedBadges: [],
  bookmarks: [],
  recentLessons: [],
  commandsExecutedCount: 0,
  simulatorsUsed: [],
};

const VALID_SIMULATORS = new Set<SimulatorId>([
  'filesystem',
  'permissions',
  'processes',
  'networking',
  'bash',
  'packages',
  'boot',
  'pipes',
]);

function asStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return Array.from(new Set(val.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)));
}

function asNumberRecord(val: unknown, maxVal = 100): Record<string, number> {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return {};
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
    if (typeof v === 'number' && Number.isFinite(v)) {
      out[k] = Math.max(0, Math.min(maxVal, Math.round(v)));
    }
  }
  return out;
}

export function sanitizeProgressState(rawObj: unknown): UserProgressState | null {
  if (!rawObj || typeof rawObj !== 'object' || Array.isArray(rawObj)) return null;
  const obj = rawObj as Record<string, unknown>;
  if (typeof obj.xp !== 'number' || !Number.isFinite(obj.xp) || obj.xp < 0) return null;

  const stages = Array.isArray(obj.completedThirtyMinStages)
    ? Array.from(
        new Set(
          obj.completedThirtyMinStages.filter(
            (n): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 6
          )
        )
      ).sort((a, b) => a - b)
    : [];

  const simulators = Array.isArray(obj.simulatorsUsed)
    ? Array.from(
        new Set(
          obj.simulatorsUsed.filter((s): s is SimulatorId => typeof s === 'string' && VALID_SIMULATORS.has(s as SimulatorId))
        )
      )
    : [];

  const dailyGoal =
    typeof obj.dailyGoalMinutes === 'number' && Number.isFinite(obj.dailyGoalMinutes)
      ? Math.max(5, Math.min(240, Math.round(obj.dailyGoalMinutes)))
      : DEFAULT_STATE.dailyGoalMinutes;

  const streak =
    typeof obj.streakDays === 'number' && Number.isFinite(obj.streakDays) && obj.streakDays >= 1
      ? Math.round(obj.streakDays)
      : 1;

  const cmdCount =
    typeof obj.commandsExecutedCount === 'number' && Number.isFinite(obj.commandsExecutedCount) && obj.commandsExecutedCount >= 0
      ? Math.round(obj.commandsExecutedCount)
      : 0;

  const lastDate =
    typeof obj.lastActiveDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(obj.lastActiveDate)
      ? obj.lastActiveDate
      : todayIso();

  const merged: UserProgressState = {
    profileName:
      typeof obj.profileName === 'string' && obj.profileName.trim()
        ? obj.profileName.trim().slice(0, 60)
        : DEFAULT_STATE.profileName,
    accountMode: obj.accountMode === 'local-account' ? 'local-account' : 'guest',
    dailyGoalMinutes: dailyGoal,
    xp: Math.round(obj.xp),
    streakDays: streak,
    lastActiveDate: lastDate,
    completedLessons: asStringArray(obj.completedLessons),
    completedThirtyMinStages: stages,
    completedChallenges: asStringArray(obj.completedChallenges),
    quizScores: asNumberRecord(obj.quizScores, 100),
    commandMastery: asNumberRecord(obj.commandMastery, 100),
    unlockedBadges: asStringArray(obj.unlockedBadges),
    bookmarks: asStringArray(obj.bookmarks),
    recentLessons: asStringArray(obj.recentLessons).slice(0, 6),
    commandsExecutedCount: cmdCount,
    simulatorsUsed: simulators,
  };

  merged.unlockedBadges = evaluateBadges(merged);
  return merged;
}

function evaluateBadges(state: UserProgressState): string[] {
  const earned = new Set(state.unlockedBadges);
  if (state.commandsExecutedCount >= 1) earned.add('first-command');
  if (state.commandsExecutedCount >= 15) earned.add('terminal-explorer');
  if (state.completedThirtyMinStages.length >= 6) earned.add('thirty-min-graduate');
  if (state.simulatorsUsed.includes('filesystem') && state.completedLessons.length >= 2) {
    earned.add('filesystem-navigator');
  }
  if (
    state.simulatorsUsed.includes('permissions') &&
    (state.completedChallenges.some((c) => c.includes('perm')) || state.completedLessons.some((l) => l.includes('perm')))
  ) {
    earned.add('permission-master');
  }
  if (state.simulatorsUsed.includes('processes')) earned.add('process-manager');
  if (state.simulatorsUsed.includes('networking')) earned.add('networking-beginner');
  if (state.simulatorsUsed.includes('bash')) earned.add('bash-scripter');
  if (state.completedLessons.length >= 10 && state.completedChallenges.length >= 3) {
    earned.add('linux-administrator');
  }
  return Array.from(earned);
}

interface ProgressContextValue {
  progress: UserProgressState;
  levelInfo: LevelInfo;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  recordCommandRun: (commandName: string) => void;
  completeLesson: (lessonId: string, xpEarned?: number) => void;
  recordQuizScore: (lessonId: string, scorePercent: number) => void;
  completeThirtyMinStage: (stageNumber: number) => void;
  completeChallenge: (challengeId: string, xpReward: number) => void;
  recordSimulatorVisit: (simId: SimulatorId) => void;
  toggleBookmark: (lessonId: string) => void;
  visitLesson: (lessonId: string) => void;
  updateProfileName: (name: string, accountMode?: 'guest' | 'local-account') => void;
  setDailyGoal: (minutes: number) => void;
  resetProgress: () => void;
  exportProgressJson: () => string;
  importProgressJson: (raw: string) => boolean;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [progress, setProgress] = useState<UserProgressState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_STATE;
      const sanitized = sanitizeProgressState(JSON.parse(raw));
      if (!sanitized) return DEFAULT_STATE;
      const today = todayIso();
      if (sanitized.lastActiveDate !== today) {
        const last = new Date(sanitized.lastActiveDate);
        const now = new Date(today);
        const diffDays = Math.round((now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays === 1) {
          sanitized.streakDays = (sanitized.streakDays || 1) + 1;
        } else if (diffDays > 1) {
          sanitized.streakDays = 1;
        }
        sanitized.lastActiveDate = today;
      }
      return sanitized;
    } catch {
      return DEFAULT_STATE;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage errors
    }
  }, [progress]);

  const applyWithBadges = (updater: (prev: UserProgressState) => UserProgressState) => {
    setProgress((prev) => {
      const next = updater(prev);
      const nextBadges = evaluateBadges(next);
      let bonusXp = 0;
      for (const bId of nextBadges) {
        if (!prev.unlockedBadges.includes(bId)) {
          const def = BADGE_DEFINITIONS.find((b) => b.id === bId);
          if (def) bonusXp += def.xpBonus;
        }
      }
      return {
        ...next,
        xp: next.xp + bonusXp,
        unlockedBadges: nextBadges,
        lastActiveDate: todayIso(),
      };
    });
  };

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const recordCommandRun = (commandName: string) => {
    const clean = commandName.trim().split(/\s+/)[0];
    if (!clean) return;
    applyWithBadges((prev) => {
      const currentMastery = prev.commandMastery[clean] || 0;
      const isFirstTimeCmd = currentMastery === 0;
      return {
        ...prev,
        commandsExecutedCount: prev.commandsExecutedCount + 1,
        xp: prev.xp + (isFirstTimeCmd ? 10 : 2),
        commandMastery: {
          ...prev.commandMastery,
          [clean]: Math.min(100, currentMastery + 15),
        },
      };
    });
  };

  const completeLesson = (lessonId: string, xpEarned = 40) => {
    applyWithBadges((prev) => {
      if (prev.completedLessons.includes(lessonId)) return prev;
      return {
        ...prev,
        completedLessons: [...prev.completedLessons, lessonId],
        xp: prev.xp + xpEarned,
      };
    });
  };

  const recordQuizScore = (lessonId: string, scorePercent: number) => {
    applyWithBadges((prev) => {
      const prevBest = prev.quizScores[lessonId] || 0;
      const improved = scorePercent > prevBest;
      return {
        ...prev,
        quizScores: {
          ...prev.quizScores,
          [lessonId]: Math.max(prevBest, scorePercent),
        },
        xp: prev.xp + (improved && scorePercent >= 70 ? 25 : 0),
      };
    });
  };

  const completeThirtyMinStage = (stageNumber: number) => {
    applyWithBadges((prev) => {
      if (prev.completedThirtyMinStages.includes(stageNumber)) return prev;
      return {
        ...prev,
        completedThirtyMinStages: [...prev.completedThirtyMinStages, stageNumber].sort((a, b) => a - b),
        xp: prev.xp + 30,
      };
    });
  };

  const completeChallenge = (challengeId: string, xpReward: number) => {
    applyWithBadges((prev) => {
      if (prev.completedChallenges.includes(challengeId)) return prev;
      return {
        ...prev,
        completedChallenges: [...prev.completedChallenges, challengeId],
        xp: prev.xp + xpReward,
      };
    });
  };

  const recordSimulatorVisit = (simId: SimulatorId) => {
    applyWithBadges((prev) => {
      if (prev.simulatorsUsed.includes(simId)) return prev;
      return {
        ...prev,
        simulatorsUsed: [...prev.simulatorsUsed, simId],
        xp: prev.xp + 15,
      };
    });
  };

  const toggleBookmark = (lessonId: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarks.includes(lessonId);
      return {
        ...prev,
        bookmarks: exists
          ? prev.bookmarks.filter((id) => id !== lessonId)
          : [...prev.bookmarks, lessonId],
      };
    });
  };

  const visitLesson = (lessonId: string) => {
    setProgress((prev) => {
      const filtered = prev.recentLessons.filter((id) => id !== lessonId);
      return {
        ...prev,
        recentLessons: [lessonId, ...filtered].slice(0, 6),
      };
    });
  };

  const updateProfileName = (name: string, accountMode?: 'guest' | 'local-account') => {
    setProgress((prev) => ({
      ...prev,
      profileName: name.trim() || 'Student',
      accountMode: accountMode ?? prev.accountMode,
    }));
  };

  const setDailyGoal = (minutes: number) => {
    setProgress((prev) => ({ ...prev, dailyGoalMinutes: minutes }));
  };

  const resetProgress = () => {
    setProgress({ ...DEFAULT_STATE, lastActiveDate: todayIso() });
  };

  const exportProgressJson = () => JSON.stringify(progress, null, 2);

  const importProgressJson = (raw: string): boolean => {
    try {
      const sanitized = sanitizeProgressState(JSON.parse(raw));
      if (!sanitized) return false;
      setProgress(sanitized);
      return true;
    } catch {
      return false;
    }
  };

  const levelInfo = useMemo(() => getLevelInfo(progress.xp), [progress.xp]);

  return (
    <ProgressContext.Provider
      value={{
        progress,
        levelInfo,
        theme,
        toggleTheme,
        recordCommandRun,
        completeLesson,
        recordQuizScore,
        completeThirtyMinStage,
        completeChallenge,
        recordSimulatorVisit,
        toggleBookmark,
        visitLesson,
        updateProfileName,
        setDailyGoal,
        resetProgress,
        exportProgressJson,
        importProgressJson,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
};

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider');
  return ctx;
}
