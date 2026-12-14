import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  FlaskConical,
  HelpCircle,
} from 'lucide-react';
import { Lesson, PageRoute, SimulatorId } from '../../types/linux';
import { getAdjacentLessons, getModuleById } from '../../data/curriculum';
import { useProgress } from '../../context/ProgressContext';
import { ConceptDiagram } from '../diagrams/ConceptDiagram';
import { LinuxTerminal } from '../terminal/LinuxTerminal';
import { CommandResult, ShellSessionState } from '../../lib/linux/shell';
import { getNode } from '../../lib/linux/vfs';

interface LessonRendererProps {
  lesson: Lesson;
  onSelectLesson: (lessonId: string) => void;
  onNavigate: (route: PageRoute, simId?: SimulatorId) => void;
}

export const LessonRenderer: React.FC<LessonRendererProps> = ({
  lesson,
  onSelectLesson,
  onNavigate,
}) => {
  const {
    progress,
    completeLesson,
    recordQuizScore,
    toggleBookmark,
    visitLesson,
  } = useProgress();

  const [practiceSolved, setPracticeSolved] = useState(false);
  const [practiceFeedback, setPracticeFeedback] = useState<string>('');
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const mod = getModuleById(lesson.moduleId);
  const { prev, next } = getAdjacentLessons(lesson.id);
  const isCompleted = progress.completedLessons.includes(lesson.id);
  const isBookmarked = progress.bookmarks.includes(lesson.id);

  useEffect(() => {
    visitLesson(lesson.id);
    setPracticeSolved(progress.completedLessons.includes(lesson.id));
    setPracticeFeedback('');
    setQuizAnswers({});
    setQuizSubmitted(false);
  }, [lesson.id]);

  const validatePractice = (command: string, result: CommandResult, state: ShellSessionState) => {
    const p = lesson.practice;
    let passed = false;

    if (p.validationType === 'command-match') {
      passed = new RegExp(p.expectedPattern, 'i').test(command) && result.exitCode === 0;
    } else if (p.validationType === 'output-contains') {
      passed = result.stdout.toLowerCase().includes(p.expectedPattern.toLowerCase());
    } else if (p.validationType === 'vfs-exists' && p.targetPath) {
      passed = Boolean(getNode(state.vfs, p.targetPath));
    }

    if (passed) {
      setPracticeSolved(true);
      setPracticeFeedback(`Exercise verified! +${p.xpReward} XP earned.`);
      completeLesson(lesson.id, p.xpReward);
    } else if (command) {
      setPracticeFeedback('Command executed. Check the hint if you want a quick nudge toward the target check.');
    }
  };

  const handleSubmitQuiz = () => {
    setQuizSubmitted(true);
    let correct = 0;
    for (const q of lesson.quiz) {
      const userVal = (quizAnswers[q.id] || '').trim().toLowerCase();
      const target = q.correctAnswer.trim().toLowerCase();
      const acceptable = (q.acceptableAnswers || []).map((a) => a.trim().toLowerCase());
      if (userVal === target || acceptable.includes(userVal)) {
        correct++;
      }
    }
    const pct = Math.round((correct / Math.max(1, lesson.quiz.length)) * 100);
    recordQuizScore(lesson.id, pct);
    if (pct >= 70 && !isCompleted) {
      completeLesson(lesson.id, 30);
    }
  };

  return (
    <article className="space-y-8">
      {/* Lesson Header */}
      <header className="border-b border-zinc-200 dark:border-zinc-800 pb-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
            <span>Module {mod?.number}</span>
            <span aria-hidden="true">·</span>
            <span>{mod?.title}</span>
            <span aria-hidden="true">·</span>
            <span>{lesson.difficulty}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{lesson.durationMinutes} min</span>
          </div>

          <button
            type="button"
            onClick={() => toggleBookmark(lesson.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
              isBookmarked
                ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                : 'border-zinc-300 dark:border-zinc-700 text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            {isBookmarked ? 'Bookmarked' : 'Bookmark'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
            {lesson.title}
          </h1>
          {isCompleted && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              Completed
            </span>
          )}
        </div>

        <p className="text-base text-slate-700 dark:text-zinc-300 leading-relaxed max-w-3xl">
          {lesson.definition}
        </p>
      </header>

      {/* Why It Exists, Why It Matters, How It Works */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-4 space-y-1.5">
          <h2 className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">Why It Exists</h2>
          <p className="text-sm text-slate-700 dark:text-zinc-300 leading-relaxed">{lesson.whyItExists}</p>
        </div>
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-4 space-y-1.5">
          <h2 className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">Why It Matters</h2>
          <p className="text-sm text-slate-700 dark:text-zinc-300 leading-relaxed">{lesson.whyItMatters}</p>
        </div>
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-4 space-y-1.5">
          <h2 className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">How It Works Internally</h2>
          <p className="text-sm text-slate-700 dark:text-zinc-300 leading-relaxed">{lesson.howItWorks}</p>
        </div>
      </section>

      {/* Visual Diagram */}
      {lesson.diagram && (
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">Visual Mental Model</h2>
            {lesson.recommendedSimulator && (
              <button
                type="button"
                onClick={() => onNavigate('simulators', lesson.recommendedSimulator)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                <FlaskConical className="w-3.5 h-3.5" />
                Open Interactive Simulator
              </button>
            )}
          </div>
          <ConceptDiagram kind={lesson.diagram} caption={lesson.diagramCaption} />
        </section>
      )}

      {/* Detailed Explanation */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-zinc-100">Core Breakdown</h2>
        <div className="space-y-3 max-w-3xl">
          {lesson.detailedExplanation.map((para, i) => (
            <p key={i} className="text-[15px] text-slate-700 dark:text-zinc-300 leading-relaxed">
              {para}
            </p>
          ))}
        </div>
      </section>

      {/* Syntax & Flags */}
      {(lesson.syntax || (lesson.flags && lesson.flags.length > 0)) && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {lesson.syntax && (
            <div className="lg:col-span-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-4 space-y-2">
              <h2 className="text-xs font-semibold text-slate-500 dark:text-zinc-400">Command Syntax</h2>
              <pre className="p-3 rounded-lg bg-[#0D1117] text-emerald-300 font-mono text-xs overflow-x-auto">
                {lesson.syntax}
              </pre>
            </div>
          )}
          {lesson.flags && lesson.flags.length > 0 && (
            <div className="lg:col-span-7 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-4 space-y-2">
              <h2 className="text-xs font-semibold text-slate-500 dark:text-zinc-400">Essential Options & Flags</h2>
              <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {lesson.flags.map((f) => (
                  <div key={f.flag} className="py-2 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4 text-xs">
                    <code className="font-mono font-semibold text-emerald-700 dark:text-emerald-400 sm:w-36 shrink-0">
                      {f.flag}
                    </code>
                    <span className="text-slate-700 dark:text-zinc-300">{f.description}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Practical Examples + Output Line Explanations */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-zinc-100">
          Practical Examples & Output Breakdown
        </h2>
        <div className="space-y-4">
          {lesson.examples.map((ex, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 overflow-hidden"
            >
              <div className="bg-[#0D1117] p-4 space-y-2 font-mono text-xs">
                <div className="text-emerald-400">$ {ex.command}</div>
                {ex.output && <pre className="text-zinc-300 whitespace-pre-wrap">{ex.output}</pre>}
              </div>
              <div className="p-4 space-y-1.5 border-t border-zinc-200 dark:border-zinc-800">
                <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400">Line-by-Line Explanation</div>
                <ul className="space-y-1 text-xs text-slate-700 dark:text-zinc-300">
                  {ex.lineExplanations.map((line, i) => (
                    <li key={i}>• {line}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Use Cases, Mistakes, Best Practices */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-4 space-y-2">
          <h3 className="font-semibold text-slate-900 dark:text-zinc-100">Real-World Use Cases</h3>
          <ul className="space-y-1.5 text-slate-700 dark:text-zinc-300">
            {lesson.realWorldUseCases.map((u, i) => (
              <li key={i}>• {u}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-4 space-y-2">
          <h3 className="font-semibold text-amber-700 dark:text-amber-400">Common Mistakes</h3>
          <ul className="space-y-1.5 text-slate-700 dark:text-zinc-300">
            {lesson.commonMistakes.map((m, i) => (
              <li key={i}>• {m}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-4 space-y-2">
          <h3 className="font-semibold text-emerald-700 dark:text-emerald-400">Best Practices</h3>
          <ul className="space-y-1.5 text-slate-700 dark:text-zinc-300">
            {lesson.bestPractices.map((b, i) => (
              <li key={i}>• {b}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Practical Interactive Exercise */}
      <section className="rounded-xl border border-emerald-500/40 bg-emerald-500/5 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-zinc-100">
              Hands-On Terminal Exercise
            </h2>
            <p className="text-sm text-slate-700 dark:text-zinc-300 mt-0.5">{lesson.practice.instruction}</p>
          </div>
          <span className="text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
            +{lesson.practice.xpReward} XP
          </span>
        </div>

        <div className="text-xs text-slate-600 dark:text-zinc-400">
          Hint: <code className="font-mono text-emerald-700 dark:text-emerald-300">{lesson.practice.hint}</code>
        </div>

        <LinuxTerminal
          compact
          showTabs={false}
          quickCommands={lesson.practice.starterCommand ? [lesson.practice.starterCommand] : []}
          onCommandExecuted={validatePractice}
        />

        {(practiceFeedback || practiceSolved) && (
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{practiceFeedback || 'Practice completed and recorded in your progress.'}</span>
          </div>
        )}
      </section>

      {/* Knowledge-Check Quiz */}
      <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-emerald-500" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-zinc-100">Knowledge Check</h2>
        </div>

        <div className="space-y-5">
          {lesson.quiz.map((q, qIdx) => {
            const selected = quizAnswers[q.id] || '';
            const isCorrect =
              selected.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase() ||
              (q.acceptableAnswers || []).some((a) => a.toLowerCase() === selected.trim().toLowerCase());

            return (
              <div key={q.id} className="space-y-2.5 border-b border-zinc-100 dark:border-zinc-800 pb-4 last:border-none last:pb-0">
                <p className="text-sm font-medium text-slate-900 dark:text-zinc-100">
                  {qIdx + 1}. {q.prompt}
                </p>
                {q.codeSnippet && (
                  <pre className="p-3 rounded-lg bg-[#0D1117] text-zinc-200 font-mono text-xs">{q.codeSnippet}</pre>
                )}

                {q.type === 'write-command' ? (
                  <input
                    type="text"
                    value={selected}
                    onChange={(e) => setQuizAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                    placeholder="Type the Linux command..."
                    className="w-full max-w-md rounded-lg border border-zinc-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 font-mono text-xs text-slate-900 dark:text-zinc-100"
                  />
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(q.options || []).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                        className={`text-left px-3.5 py-2.5 rounded-lg border text-xs transition-colors ${
                          selected === opt
                            ? 'border-emerald-500 bg-emerald-500/15 text-slate-900 dark:text-zinc-100 font-medium'
                            : 'border-zinc-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800/60 text-slate-700 dark:text-zinc-300'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}

                {quizSubmitted && (
                  <div
                    className={`p-3 rounded-lg text-xs ${
                      isCorrect
                        ? 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                        : 'bg-rose-500/10 text-rose-800 dark:text-rose-300'
                    }`}
                  >
                    <span className="font-semibold">{isCorrect ? 'Correct: ' : `Expected "${q.correctAnswer}": `}</span>
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleSubmitQuiz}
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
          >
            {quizSubmitted ? 'Re-check Answers' : 'Check Answers'}
          </button>
          {progress.quizScores[lesson.id] !== undefined && (
            <span className="text-xs font-mono text-slate-500 dark:text-zinc-400 tabular-nums">
              Best Quiz Score: {progress.quizScores[lesson.id]}%
            </span>
          )}
        </div>
      </section>

      {/* Summary & Related */}
      <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/40 p-5 space-y-3">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">Lesson Summary</h2>
        <ul className="space-y-1 text-xs text-slate-700 dark:text-zinc-300">
          {lesson.summary.map((item, i) => (
            <li key={i}>• {item}</li>
          ))}
        </ul>
        <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 text-xs text-slate-500 dark:text-zinc-400">
          Related concepts: {lesson.relatedConcepts.join(' · ')}
        </div>
      </section>

      {/* Prev / Next Navigation */}
      <nav className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-zinc-200 dark:border-zinc-800">
        {prev ? (
          <button
            type="button"
            onClick={() => onSelectLesson(prev.id)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/60 text-left transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-slate-400" />
            <div>
              <div className="text-[11px] text-slate-500 dark:text-zinc-400">Previous Lesson</div>
              <div className="text-xs font-semibold text-slate-900 dark:text-zinc-100">{prev.title}</div>
            </div>
          </button>
        ) : (
          <div />
        )}

        {next && (
          <button
            type="button"
            onClick={() => onSelectLesson(next.id)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/60 text-right transition-colors ml-auto"
          >
            <div>
              <div className="text-[11px] text-slate-500 dark:text-zinc-400">Recommended Next</div>
              <div className="text-xs font-semibold text-slate-900 dark:text-zinc-100">{next.title}</div>
            </div>
            <ArrowRight className="w-4 h-4 text-emerald-500" />
          </button>
        )}
      </nav>
    </article>
  );
};
