import React, { useState } from 'react';
import { CheckCircle2, ChevronRight, Clock, Search } from 'lucide-react';
import { CURRICULUM_MODULES, getLessonById } from '../../data/curriculum';
import { useProgress } from '../../context/ProgressContext';
import { LessonRenderer } from '../lessons/LessonRenderer';
import { PageRoute, SimulatorId } from '../../types/linux';

interface LearnViewProps {
  selectedLessonId: string | null;
  onSelectLesson: (id: string | null) => void;
  onNavigate: (route: PageRoute, simId?: SimulatorId) => void;
}

export const LearnView: React.FC<LearnViewProps> = ({
  selectedLessonId,
  onSelectLesson,
  onNavigate,
}) => {
  const { progress } = useProgress();
  const [filterLevel, setFilterLevel] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const activeLesson = selectedLessonId ? getLessonById(selectedLessonId) : null;

  const filteredModules = CURRICULUM_MODULES.filter((mod) => {
    const levelMatch = filterLevel === 'All' || mod.level === filterLevel;
    const q = searchQuery.trim().toLowerCase();
    const textMatch =
      !q ||
      mod.title.toLowerCase().includes(q) ||
      mod.subtitle.toLowerCase().includes(q) ||
      mod.topicsCovered.some((t) => t.toLowerCase().includes(q)) ||
      mod.lessons.some((l) => l.title.toLowerCase().includes(q));
    return levelMatch && textMatch;
  });

  if (activeLesson) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar Module Navigation */}
        <aside className="lg:col-span-4 xl:col-span-3 space-y-3 lg:sticky lg:top-20 max-h-[80vh] overflow-y-auto lv-scroll pr-1">
          <button
            type="button"
            onClick={() => onSelectLesson(null)}
            className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
          >
            ← All 16 Modules
          </button>

          <div className="space-y-2">
            {CURRICULUM_MODULES.map((mod) => (
              <div
                key={mod.id}
                className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-3 space-y-1.5"
              >
                <div className="text-xs font-semibold text-slate-900 dark:text-zinc-100">
                  {mod.number}. {mod.title}
                </div>
                <div className="space-y-1">
                  {mod.lessons.map((l) => {
                    const done = progress.completedLessons.includes(l.id);
                    const isCurrent = l.id === activeLesson.id;
                    return (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => onSelectLesson(l.id)}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-left text-xs transition-colors ${
                          isCurrent
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-medium'
                            : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800/60'
                        }`}
                      >
                        <span className="truncate">{l.title}</span>
                        {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Main Lesson Content */}
        <div className="lg:col-span-8 xl:col-span-9">
          <LessonRenderer
            lesson={activeLesson}
            onSelectLesson={(id) => onSelectLesson(id)}
            onNavigate={onNavigate}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header & 30-Min Callout */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-6">
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
            Linux University Curriculum
          </h1>
          <p className="text-sm text-slate-600 dark:text-zinc-400 max-w-2xl">
            16 progressive modules taking you from zero Linux experience to confident kernel, networking, security, and production troubleshooting.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('thirty-minutes')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors shrink-0 self-start lg:self-auto"
        >
          <Clock className="w-4 h-4" />
          Start First 30 Minutes Guide
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 self-start">
          {['All', 'Beginner', 'Intermediate', 'Advanced', 'Expert'].map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setFilterLevel(lvl)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                filterLevel === lvl
                  ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 shadow-sm'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter modules or topics..."
            aria-label="Filter modules or topics"
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-slate-900 dark:text-zinc-100"
          />
        </div>
      </div>

      {/* Module Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredModules.map((mod) => {
          const completedInMod = mod.lessons.filter((l) =>
            progress.completedLessons.includes(l.id)
          ).length;

          return (
            <div
              key={mod.id}
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
                  <span>
                    Module {mod.number} · {mod.level}
                  </span>
                  <span className="font-mono tabular-nums">
                    {completedInMod}/{mod.lessons.length} lessons · {mod.estimatedHours}h
                  </span>
                </div>

                <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-50">{mod.title}</h2>
                <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                  {mod.subtitle}
                </p>

                <div className="text-[11px] text-slate-500 dark:text-zinc-400 pt-1">
                  Topics: {mod.topicsCovered.slice(0, 4).join(' · ')}
                </div>
              </div>

              <div className="border-t border-zinc-100 dark:border-zinc-800 pt-3 space-y-1.5">
                {mod.lessons.map((lesson) => {
                  const done = progress.completedLessons.includes(lesson.id);
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => onSelectLesson(lesson.id)}
                      className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-50 dark:bg-zinc-950/60 hover:bg-emerald-500/10 border border-zinc-200/70 dark:border-zinc-800 text-left transition-colors"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        ) : (
                          <span className="w-4 h-4 rounded-full border border-zinc-400 dark:border-zinc-600 shrink-0" />
                        )}
                        <span className="text-xs font-medium text-slate-900 dark:text-zinc-100 truncate">
                          {lesson.title}
                        </span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
