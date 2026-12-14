import React, { useState } from 'react';
import { Award, CheckCircle2, HelpCircle, ShieldCheck } from 'lucide-react';
import { CHALLENGES, PROFICIENCY_ASSESSMENT } from '../../data/challenges';
import { useProgress } from '../../context/ProgressContext';
import { useTerminal } from '../../context/TerminalContext';
import { getNode } from '../../lib/linux/vfs';
import { LinuxTerminal } from '../terminal/LinuxTerminal';
import { ChallengeItem } from '../../types/linux';

export const ChallengesView: React.FC = () => {
  const { progress, completeChallenge, recordQuizScore } = useProgress();
  const { activeTab } = useTerminal();

  const [tab, setTab] = useState<'missions' | 'exam'>('missions');
  const [selectedChallenge, setSelectedChallenge] = useState<ChallengeItem>(CHALLENGES[0]);
  const [difficultyFilter, setDifficultyFilter] = useState<string>('All');
  const [showHintIdx, setShowHintIdx] = useState(0);
  const [verifyMsg, setVerifyMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Proficiency Assessment state
  const [examAnswers, setExamAnswers] = useState<Record<string, string>>({});
  const [examSubmitted, setExamSubmitted] = useState(false);

  const filteredChallenges = CHALLENGES.filter(
    (c) => difficultyFilter === 'All' || c.difficulty === difficultyFilter
  );

  const verifyChallenge = (challenge: ChallengeItem) => {
    const vfs = activeTab.state.vfs;
    let passed = true;
    const failureReasons: string[] = [];

    if (challenge.requiredFiles) {
      for (const req of challenge.requiredFiles) {
        const node = getNode(vfs, req.path);
        if (!node) {
          passed = false;
          failureReasons.push(`Missing ${req.path}`);
          continue;
        }
        if (req.contains && !(node.content || '').includes(req.contains)) {
          passed = false;
          failureReasons.push(`${req.path} does not contain "${req.contains}"`);
        }
        if (req.permissions && node.permissions !== req.permissions) {
          passed = false;
          failureReasons.push(`${req.path} permissions are ${node.permissions} (expected ${req.permissions})`);
        }
      }
    }

    if (challenge.requiredRemovedPaths) {
      for (const remPath of challenge.requiredRemovedPaths) {
        if (getNode(vfs, remPath)) {
          passed = false;
          failureReasons.push(`${remPath} still exists`);
        }
      }
    }

    if (passed) {
      completeChallenge(challenge.id, challenge.xpReward);
      setVerifyMsg({
        ok: true,
        text: `Challenge verified against virtual filesystem! +${challenge.xpReward} XP awarded.`,
      });
    } else {
      setVerifyMsg({
        ok: false,
        text: `Not ready yet: ${failureReasons.join('; ')}. Run the commands in the terminal below, then re-verify.`,
      });
    }
  };

  const submitExam = () => {
    setExamSubmitted(true);
    let score = 0;
    for (const q of PROFICIENCY_ASSESSMENT) {
      const val = (examAnswers[q.id] || '').trim().toLowerCase();
      const target = q.correctAnswer.trim().toLowerCase();
      const acceptable = (q.acceptableAnswers || []).map((a) => a.toLowerCase());
      if (val === target || acceptable.includes(val)) score++;
    }
    const pct = Math.round((score / PROFICIENCY_ASSESSMENT.length) * 100);
    recordQuizScore('final-proficiency-exam', pct);
  };

  const isSolved = progress.completedChallenges.includes(selectedChallenge.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
            Challenges & Proficiency Assessments
          </h1>
          <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
            Solve real terminal missions validated directly against your virtual Linux filesystem, or take the proficiency exam.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 self-start">
          <button
            type="button"
            onClick={() => setTab('missions')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
              tab === 'missions'
                ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 shadow-sm'
                : 'text-slate-600 dark:text-zinc-400'
            }`}
          >
            Practical Missions ({progress.completedChallenges.length}/{CHALLENGES.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('exam')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
              tab === 'exam'
                ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 shadow-sm'
                : 'text-slate-600 dark:text-zinc-400'
            }`}
          >
            Proficiency Assessment
          </button>
        </div>
      </div>

      {tab === 'missions' ? (
        <div className="space-y-6">
          {/* Difficulty Filters */}
          <div className="flex flex-wrap gap-1.5">
            {['All', 'Beginner', 'Intermediate', 'Advanced', 'Expert'].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDifficultyFilter(d)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  difficultyFilter === d
                    ? 'bg-emerald-600 text-white'
                    : 'border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300'
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Challenge List */}
            <div className="lg:col-span-4 space-y-2.5">
              {filteredChallenges.map((c) => {
                const done = progress.completedChallenges.includes(c.id);
                const active = selectedChallenge.id === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setSelectedChallenge(c);
                      setShowHintIdx(0);
                      setVerifyMsg(null);
                    }}
                    className={`w-full text-left p-4 rounded-xl border transition-colors ${
                      active
                        ? 'border-emerald-500 bg-emerald-500/10'
                        : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 hover:border-zinc-400 dark:hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-zinc-400">
                      <span>
                        {c.cadence} · {c.difficulty}
                      </span>
                      <span className="font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">
                        +{c.xpReward} XP
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                        {c.title}
                      </span>
                      {done && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                    </div>
                    <div className="mt-1 text-xs text-slate-500 dark:text-zinc-400">{c.category}</div>
                  </button>
                );
              })}
            </div>

            {/* Active Mission Workbench */}
            <div className="lg:col-span-8 space-y-5">
              <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs text-slate-500 dark:text-zinc-400">
                      {selectedChallenge.cadence} · {selectedChallenge.difficulty} · {selectedChallenge.category}
                    </div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-zinc-50 mt-0.5">
                      {selectedChallenge.title}
                    </h2>
                  </div>
                  {isSolved && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      <Award className="w-4 h-4" />
                      Completed
                    </span>
                  )}
                </div>

                <p className="text-sm text-slate-800 dark:text-zinc-200 leading-relaxed">
                  {selectedChallenge.problemStatement}
                </p>

                <div className="text-xs text-slate-600 dark:text-zinc-400">
                  Objective: {selectedChallenge.learningObjective}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => verifyChallenge(selectedChallenge)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    {selectedChallenge.checkLabel}
                  </button>

                  {showHintIdx < selectedChallenge.hints.length && (
                    <button
                      type="button"
                      onClick={() => setShowHintIdx((i) => i + 1)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs font-medium text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      Show Hint ({showHintIdx}/{selectedChallenge.hints.length})
                    </button>
                  )}
                </div>

                {showHintIdx > 0 && (
                  <div className="space-y-1 p-3 rounded-lg bg-slate-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-slate-700 dark:text-zinc-300">
                    {selectedChallenge.hints.slice(0, showHintIdx).map((h, i) => (
                      <div key={i}>
                        <span className="font-semibold text-emerald-600 dark:text-emerald-400">Hint {i + 1}: </span>
                        {h}
                      </div>
                    ))}
                  </div>
                )}

                {verifyMsg && (
                  <div
                    className={`p-3 rounded-lg text-xs border ${
                      verifyMsg.ok
                        ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-800 dark:text-emerald-300'
                        : 'bg-amber-500/10 border-amber-500/40 text-amber-800 dark:text-amber-300'
                    }`}
                  >
                    <div>{verifyMsg.text}</div>
                    {verifyMsg.ok && (
                      <div className="mt-1.5 text-slate-600 dark:text-zinc-300">
                        Why this matters: {selectedChallenge.explanation}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <LinuxTerminal compact />
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-50">
                Linux Proficiency Assessment
              </h2>
              <p className="text-xs text-slate-600 dark:text-zinc-400">
                Covers Kernel, Permissions, Standard Streams, Bash, Networking, and Containers.
              </p>
            </div>
            {progress.quizScores['final-proficiency-exam'] !== undefined && (
              <span className="font-mono text-sm font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                Best Score: {progress.quizScores['final-proficiency-exam']}%
              </span>
            )}
          </div>

          <div className="space-y-6">
            {PROFICIENCY_ASSESSMENT.map((q, idx) => {
              const selected = examAnswers[q.id] || '';
              const isRight =
                selected.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase() ||
                (q.acceptableAnswers || []).some((a) => a.toLowerCase() === selected.trim().toLowerCase());
              return (
                <div key={q.id} className="space-y-2.5 border-b border-zinc-100 dark:border-zinc-800 pb-5 last:border-none">
                  <div className="text-xs text-slate-500 dark:text-zinc-400">
                    Question {idx + 1} · {q.type.replace('-', ' ')}
                  </div>
                  <p className="text-sm font-medium text-slate-900 dark:text-zinc-100">{q.prompt}</p>
                  {q.codeSnippet && (
                    <pre className="p-3 rounded-lg bg-[#0D1117] text-zinc-200 font-mono text-xs">
                      {q.codeSnippet}
                    </pre>
                  )}

                  {q.type === 'write-command' ? (
                    <input
                      type="text"
                      value={selected}
                      onChange={(e) => setExamAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                      placeholder="Enter command..."
                      className="w-full max-w-md rounded-lg border border-zinc-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 font-mono text-xs text-slate-900 dark:text-zinc-100"
                    />
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(q.options || []).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setExamAnswers((prev) => ({ ...prev, [q.id]: opt }))}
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

                  {examSubmitted && (
                    <div
                      className={`p-3 rounded-lg text-xs ${
                        isRight
                          ? 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                          : 'bg-rose-500/10 text-rose-800 dark:text-rose-300'
                      }`}
                    >
                      <span className="font-semibold">
                        {isRight ? 'Correct: ' : `Answer: ${q.correctAnswer} — `}
                      </span>
                      {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={submitExam}
            className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
          >
            {examSubmitted ? 'Re-grade Assessment' : 'Submit Proficiency Assessment'}
          </button>
        </div>
      )}
    </div>
  );
};
