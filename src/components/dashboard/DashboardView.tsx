import React, { useState } from 'react';
import { Award, Bookmark, Download, Flame, Moon, RotateCcw, Sun, Upload, User } from 'lucide-react';
import { ALL_LESSONS, getLessonById } from '../../data/curriculum';
import { CHALLENGES } from '../../data/challenges';
import { BADGE_DEFINITIONS, useProgress } from '../../context/ProgressContext';
import { PageRoute } from '../../types/linux';

interface DashboardViewProps {
  onOpenLesson: (lessonId: string) => void;
  onNavigate: (route: PageRoute) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onOpenLesson,
  onNavigate,
}) => {
  const {
    progress,
    levelInfo,
    theme,
    toggleTheme,
    updateProfileName,
    setDailyGoal,
    resetProgress,
    exportProgressJson,
    importProgressJson,
  } = useProgress();

  const [nameInput, setNameInput] = useState(progress.profileName);
  const [importText, setImportText] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const completionPct = Math.round(
    (progress.completedLessons.length / Math.max(1, ALL_LESSONS.length)) * 100
  );
  const nextRecommended =
    ALL_LESSONS.find((l) => !progress.completedLessons.includes(l.id)) || ALL_LESSONS[0];

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileName(nameInput, 'local-account');
    setStatusMsg('Learning profile saved locally.');
  };

  const handleExport = () => {
    const json = exportProgressJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'linuxverse-progress.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    if (importProgressJson(importText)) {
      setStatusMsg('Progress restored successfully.');
      setImportText('');
    } else {
      setStatusMsg('Invalid progress JSON.');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-5">
        <div>
          <div className="text-xs text-slate-500 dark:text-zinc-400">
            Learning Dashboard · {progress.accountMode === 'guest' ? 'Guest Mode (Persisted Locally)' : 'Saved Local Profile'}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-50 mt-1">
            Welcome back, {progress.profileName}
          </h1>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 self-start"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          {theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        </button>
      </div>

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4">
          <div className="text-xs text-slate-500 dark:text-zinc-400">Current Level & XP</div>
          <div className="mt-1 text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">
            {progress.xp} XP
          </div>
          <div className="mt-0.5 text-xs text-slate-700 dark:text-zinc-300">
            Lv.{levelInfo.level} · {levelInfo.title}
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4">
          <div className="text-xs text-slate-500 dark:text-zinc-400">Curriculum Progress</div>
          <div className="mt-1 text-xl font-bold font-mono text-slate-900 dark:text-zinc-100 tabular-nums">
            {completionPct}%
          </div>
          <div className="mt-0.5 text-xs text-slate-600 dark:text-zinc-400 tabular-nums">
            {progress.completedLessons.length} / {ALL_LESSONS.length} lessons complete
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4">
          <div className="text-xs text-slate-500 dark:text-zinc-400">Learning Streak</div>
          <div className="mt-1 text-xl font-bold font-mono text-slate-900 dark:text-zinc-100 tabular-nums flex items-center gap-1.5">
            <Flame className="w-5 h-5 text-amber-500" />
            {progress.streakDays} {progress.streakDays === 1 ? 'day' : 'days'}
          </div>
          <div className="mt-0.5 text-xs text-slate-600 dark:text-zinc-400 tabular-nums">
            Goal: {progress.dailyGoalMinutes} min/day
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4">
          <div className="text-xs text-slate-500 dark:text-zinc-400">Commands Executed</div>
          <div className="mt-1 text-xl font-bold font-mono text-slate-900 dark:text-zinc-100 tabular-nums">
            {progress.commandsExecutedCount}
          </div>
          <div className="mt-0.5 text-xs text-slate-600 dark:text-zinc-400 tabular-nums">
            {progress.completedChallenges.length}/{CHALLENGES.length} missions solved
          </div>
        </div>
      </div>

      {/* Recommended Next & Recent / Bookmarks */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-5">
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/5 p-5 space-y-3">
            <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              Recommended Next Lesson
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-50">{nextRecommended.title}</h2>
            <p className="text-xs text-slate-600 dark:text-zinc-300">{nextRecommended.definition}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => onOpenLesson(nextRecommended.id)}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
              >
                Continue Lesson
              </button>
              <button
                type="button"
                onClick={() => onNavigate('challenges')}
                className="px-4 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800"
              >
                Browse Daily Challenges
              </button>
            </div>
          </div>

          {/* Badges */}
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-zinc-100 flex items-center gap-2">
                <Award className="w-4 h-4 text-emerald-500" />
                Achievement Badges ({progress.unlockedBadges.length}/{BADGE_DEFINITIONS.length})
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {BADGE_DEFINITIONS.map((b) => {
                const earned = progress.unlockedBadges.includes(b.id);
                return (
                  <div
                    key={b.id}
                    className={`p-3 rounded-lg border text-xs ${
                      earned
                        ? 'border-emerald-500/50 bg-emerald-500/10'
                        : 'border-zinc-200 dark:border-zinc-800 opacity-55'
                    }`}
                  >
                    <div className="flex items-center justify-between font-semibold text-slate-900 dark:text-zinc-100">
                      <span>{b.title}</span>
                      <span className="font-mono text-emerald-600 dark:text-emerald-400">+{b.xpBonus} XP</span>
                    </div>
                    <p className="mt-1 text-slate-600 dark:text-zinc-400">{b.description}</p>
                    <div className="mt-1 text-[11px] font-mono text-slate-500 dark:text-zinc-400">
                      {earned ? 'Unlocked' : `Requirement: ${b.criteriaLabel}`}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Bookmarks, Recent & Profile Settings */}
        <div className="lg:col-span-5 space-y-5">
          {/* Command Mastery */}
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">Command Mastery</h3>
            {Object.keys(progress.commandMastery).length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Run commands in the Terminal or Lessons to build command mastery scores.
              </p>
            ) : (
              <div className="space-y-2">
                {Object.entries(progress.commandMastery)
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 6)
                  .map(([cmd, score]) => (
                    <div key={cmd} className="space-y-1">
                      <div className="flex justify-between text-xs font-mono">
                        <span className="text-slate-800 dark:text-zinc-200">{cmd}</span>
                        <span className="text-emerald-600 dark:text-emerald-400 tabular-nums">{score}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-200 dark:bg-zinc-800 overflow-hidden">
                        <div className="h-full bg-emerald-500" style={{ width: `${score}%` }} />
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>

          {/* Bookmarks & Recent */}
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-zinc-100 flex items-center gap-1.5">
              <Bookmark className="w-4 h-4 text-emerald-500" />
              Bookmarks & Recently Studied
            </h3>
            {progress.bookmarks.length === 0 && progress.recentLessons.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Open any lesson to track recent history or bookmark it for review.
              </p>
            ) : (
              <div className="space-y-1.5">
                {Array.from(new Set([...progress.bookmarks, ...progress.recentLessons]))
                  .slice(0, 5)
                  .map((id) => {
                    const lesson = getLessonById(id);
                    if (!lesson) return null;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onOpenLesson(id)}
                        className="w-full text-left px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/50 text-xs text-slate-800 dark:text-zinc-200 flex items-center justify-between"
                      >
                        <span className="truncate">{lesson.title}</span>
                        {progress.bookmarks.includes(id) && (
                          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 shrink-0 ml-2">
                            Saved
                          </span>
                        )}
                      </button>
                    );
                  })}
              </div>
            )}
          </div>

          {/* Profile & Backup */}
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-zinc-100 flex items-center gap-1.5">
              <User className="w-4 h-4 text-emerald-500" />
              Learner Profile & Progress Backup
            </h3>
            <form onSubmit={handleSaveProfile} className="space-y-3 text-xs">
              <label className="block">
                <span className="text-slate-500 dark:text-zinc-400">Display Name</span>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-slate-900 dark:text-zinc-100"
                />
              </label>

              <label className="block">
                <span className="text-slate-500 dark:text-zinc-400">Daily Learning Goal</span>
                <select
                  value={progress.dailyGoalMinutes}
                  onChange={(e) => setDailyGoal(parseInt(e.target.value, 10))}
                  className="mt-1 w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-slate-900 dark:text-zinc-100"
                >
                  <option value={15}>15 minutes / day</option>
                  <option value={30}>30 minutes / day</option>
                  <option value={60}>60 minutes / day</option>
                </select>
              </label>

              <button
                type="submit"
                className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
              >
                Save Profile
              </button>
            </form>

            <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 space-y-2 text-xs">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleExport}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export JSON
                </button>
                <button
                  type="button"
                  onClick={resetProgress}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Progress
                </button>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  placeholder="Paste exported JSON to restore..."
                  className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2.5 py-1.5 font-mono text-[11px]"
                />
                <button
                  type="button"
                  onClick={handleImport}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 text-slate-700 dark:text-zinc-200 shrink-0"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Restore
                </button>
              </div>
              {statusMsg && <p className="text-emerald-600 dark:text-emerald-400">{statusMsg}</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
