import React, { useState } from 'react';
import { ArrowRight, Award, CheckCircle2, Clock } from 'lucide-react';
import { THIRTY_MIN_STAGES } from '../../data/thirtyMinutes';
import { useProgress } from '../../context/ProgressContext';
import { LinuxTerminal } from '../terminal/LinuxTerminal';
import { CommandResult, ShellSessionState } from '../../lib/linux/shell';
import { getNode } from '../../lib/linux/vfs';
import { PageRoute } from '../../types/linux';

interface ThirtyMinuteGuideProps {
  onNavigate: (route: PageRoute) => void;
}

export const ThirtyMinuteGuide: React.FC<ThirtyMinuteGuideProps> = ({ onNavigate }) => {
  const { progress, completeThirtyMinStage } = useProgress();
  const [activeStageNum, setActiveStageNum] = useState(1);
  const [selectedQuizMap, setSelectedQuizMap] = useState<Record<number, string>>({});
  const [quizFeedbackMap, setQuizFeedbackMap] = useState<Record<number, string>>({});
  const [terminalPassedMap, setTerminalPassedMap] = useState<Record<number, boolean>>({});

  const stage = THIRTY_MIN_STAGES.find((s) => s.stage === activeStageNum) || THIRTY_MIN_STAGES[0];
  const completedCount = progress.completedThirtyMinStages.length;
  const allDone = completedCount >= THIRTY_MIN_STAGES.length;

  const isStageDone = (num: number) => progress.completedThirtyMinStages.includes(num);
  const selectedQuizOption = selectedQuizMap[stage.stage] || '';
  const quizFeedback = quizFeedbackMap[stage.stage] || '';
  const terminalPassed = Boolean(terminalPassedMap[stage.stage]) || isStageDone(stage.stage);
  const quizPassed = selectedQuizOption === stage.quiz.correct || isStageDone(stage.stage);

  const handleTerminalRun = (command: string, result: CommandResult, state: ShellSessionState) => {
    let passed = false;
    try {
      if (stage.validationType === 'command-match') {
        passed = new RegExp(stage.expectedPattern, 'i').test(command.trim()) && result.exitCode === 0;
      } else if (stage.validationType === 'output-contains') {
        passed = result.stdout.toLowerCase().includes(stage.expectedPattern.toLowerCase());
      } else if (stage.validationType === 'vfs-exists' && stage.targetPath) {
        passed = Boolean(getNode(state.vfs, stage.targetPath));
      }
    } catch {
      passed = false;
    }

    if (passed) {
      setTerminalPassedMap((prev) => ({ ...prev, [stage.stage]: true }));
      if (quizPassed) {
        completeThirtyMinStage(stage.stage);
      }
    }
  };

  const handleCheckQuiz = (opt: string) => {
    setSelectedQuizMap((prev) => ({ ...prev, [stage.stage]: opt }));
    if (opt === stage.quiz.correct) {
      setQuizFeedbackMap((prev) => ({ ...prev, [stage.stage]: `Correct! ${stage.quiz.explanation}` }));
      if (terminalPassed || isStageDone(stage.stage)) {
        completeThirtyMinStage(stage.stage);
      }
    } else {
      setQuizFeedbackMap((prev) => ({
        ...prev,
        [stage.stage]: 'Not quite—review the explanation above and try another choice.',
      }));
    }
  };

  const selectStage = (num: number) => {
    setActiveStageNum(num);
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 overflow-hidden">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <Clock className="w-4 h-4" />
              <span>Guided Beginner Bootcamp · 6 Five-Minute Stages</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
              The First 30 Minutes of Linux
            </h1>
            <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed max-w-xl">
              Learn real Linux fundamentals through active terminal interaction—from understanding the kernel to navigating directories, creating files, and filtering logs.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs text-slate-600 dark:text-zinc-400 tabular-nums">
              <span>Guided Progress</span>
              <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                {completedCount} / {THIRTY_MIN_STAGES.length} Stages Complete
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-200 dark:bg-zinc-800 overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all"
                style={{ width: `${(completedCount / THIRTY_MIN_STAGES.length) * 100}%` }}
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[200px] bg-zinc-900">
          <img
            src="/src/assets/images/guide_thirty_minutes_1797119136526.jpg"
            alt="Minimalist Linux terminal workstation setup"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Stage Stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {THIRTY_MIN_STAGES.map((s) => {
          const done = isStageDone(s.stage);
          const active = s.stage === activeStageNum;
          return (
            <button
              key={s.stage}
              type="button"
              onClick={() => selectStage(s.stage)}
              className={`p-3 rounded-xl border text-left transition-colors ${
                active
                  ? 'border-emerald-500 bg-emerald-500/15'
                  : done
                  ? 'border-emerald-500/40 bg-emerald-500/5'
                  : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 hover:border-zinc-400 dark:hover:border-zinc-700'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-zinc-400">
                <span>Stage {s.stage}</span>
                {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
              </div>
              <div className="mt-1 text-xs font-semibold text-slate-900 dark:text-zinc-100 truncate">
                {s.title}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-zinc-400">{s.timeRange}</div>
            </button>
          );
        })}
      </div>

      {/* Active Stage Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-6 space-y-4">
            <div>
              <div className="text-xs font-mono text-emerald-600 dark:text-emerald-400">
                Stage {stage.stage} · {stage.timeRange}
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-zinc-50 mt-1">{stage.title}</h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">{stage.subtitle}</p>
            </div>

            <div className="space-y-3 text-sm text-slate-700 dark:text-zinc-300 leading-relaxed">
              {stage.explanation.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            <div className="p-3 rounded-lg bg-[#0D1117] text-emerald-300 font-mono text-xs">
              {stage.visualTip}
            </div>
          </div>

          {/* Stage Quick Quiz */}
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 space-y-3">
            <div className="text-xs font-semibold text-slate-900 dark:text-zinc-100">
              Quick Check: {stage.quiz.question}
            </div>
            <div className="space-y-2">
              {stage.quiz.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleCheckQuiz(opt)}
                  className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors ${
                    selectedQuizOption === opt
                      ? opt === stage.quiz.correct
                        ? 'border-emerald-500 bg-emerald-500/15 text-slate-900 dark:text-zinc-100 font-medium'
                        : 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                      : 'border-zinc-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800/60 text-slate-700 dark:text-zinc-300'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
            {quizFeedback && (
              <p className="text-xs text-slate-600 dark:text-zinc-300 pt-1">{quizFeedback}</p>
            )}
          </div>
        </div>

        {/* Right: Practical Terminal Mission */}
        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/5 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                Stage {stage.stage} Practical Task
              </h3>
              {(terminalPassed || isStageDone(stage.stage)) && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  Task Verified
                </span>
              )}
            </div>
            <p className="text-xs text-slate-700 dark:text-zinc-300">{stage.taskPrompt}</p>
            <LinuxTerminal
              compact
              showTabs={false}
              quickCommands={[stage.starterCommand]}
              onCommandExecuted={handleTerminalRun}
            />
            {!isStageDone(stage.stage) && terminalPassed && !quizPassed && (
              <p className="text-xs text-emerald-700 dark:text-emerald-400">
                Terminal task passed! Answer the quick check on the left to complete Stage {stage.stage}.
              </p>
            )}
            {!isStageDone(stage.stage) && quizPassed && !terminalPassed && (
              <p className="text-xs text-slate-600 dark:text-zinc-300">
                Quick check passed! Complete the terminal task above to mark Stage {stage.stage} finished.
              </p>
            )}
          </div>

          {stage.stage < 6 && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => selectStage(stage.stage + 1)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
              >
                Continue to Stage {stage.stage + 1}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Beginner Completion Report */}
      {allDone && (
        <div className="rounded-2xl border border-emerald-500/50 bg-emerald-500/10 p-6 space-y-4">
          <div className="flex items-center gap-3">
            <Award className="w-7 h-7 text-emerald-500 shrink-0" />
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-zinc-50">
                Beginner Learning Report: 30-Minute Foundations Complete
              </h3>
              <p className="text-xs text-slate-600 dark:text-zinc-300">
                You completed all 6 interactive stages and earned the First 30 Minutes Graduate badge.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-white/80 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800">
              <div className="font-semibold text-slate-900 dark:text-zinc-100">Concepts Mastered</div>
              <div className="mt-1 text-slate-600 dark:text-zinc-400">
                Kernel vs Shell, Prompt Anatomy, pwd/ls/cd, FHS (/etc, /var/log), File Creation & grep Redirection.
              </div>
            </div>
            <div className="p-3 rounded-lg bg-white/80 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800">
              <div className="font-semibold text-slate-900 dark:text-zinc-100">Recommended Next Step</div>
              <div className="mt-1 text-slate-600 dark:text-zinc-400">
                Continue to Module 03 (Essential Commands) and Module 04 (Filesystem Hierarchy).
              </div>
            </div>
            <div className="p-3 rounded-lg bg-white/80 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center">
              <button
                type="button"
                onClick={() => onNavigate('learn')}
                className="w-full py-2 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
              >
                Open Full 16-Module Path
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
