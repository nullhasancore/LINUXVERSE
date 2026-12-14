import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createInitialShellSession,
  executeBashScript,
  executeShellInput,
  getTabCompletions,
} from '../src/lib/linux/shell';
import { getNode } from '../src/lib/linux/vfs';
import { COMMAND_REFERENCE } from '../src/data/commands';
import { ALL_LESSONS, CURRICULUM_MODULES } from '../src/data/curriculum';
import { CHALLENGES, PROFICIENCY_ASSESSMENT } from '../src/data/challenges';
import { THIRTY_MIN_STAGES } from '../src/data/thirtyMinutes';
import { getLevelInfo, sanitizeProgressState } from '../src/context/ProgressContext';

function runSequence(commands: string[]) {
  let state = createInitialShellSession();
  const results = [];
  for (const cmd of commands) {
    const res = executeShellInput(cmd, state);
    state = res.nextState;
    results.push(res);
  }
  return { state, results, last: results[results.length - 1] };
}

test('Navigation & VFS core commands: pwd, ls -la, ls -R, cd, cd -, mkdir -p, rmdir, touch, cp, mv, rm', () => {
  const { state, results } = runSequence([
    'pwd',
    'ls -la',
    'mkdir -p lab/nested/sub',
    'cd lab/nested',
    'pwd',
    'cd -',
    'pwd',
    'touch lab/a.txt',
    'cp lab/a.txt lab/b.txt',
    'mv lab/b.txt lab/nested/c.txt',
    'ls -R lab',
    'rmdir lab/nested/sub',
    'rm -r lab',
  ]);

  assert.equal(results[0].stdout.trim(), '/home/student');
  assert.match(results[1].stdout, /\.bashrc/);
  assert.equal(results[4].stdout.trim(), '/home/student/lab/nested');
  assert.equal(results[6].stdout.trim(), '/home/student');
  assert.match(results[10].stdout, /c\.txt/);
  assert.equal(results[11].exitCode, 0);
  assert.equal(results[12].exitCode, 0);
  assert.equal(getNode(state.vfs, '/home/student/lab'), null);
});

test('Reading & text processing: cat, less, head, tail, wc, grep, sort, uniq, printf, sed, awk, cut, tr', () => {
  const { results } = runSequence([
    'cat notes.txt',
    'less notes.txt',
    'head -n2 notes.txt',
    'tail -n 2 notes.txt',
    'wc -l notes.txt',
    'grep -i "error" /var/log/syslog',
    'grep -r "admin.php" /var/log',
    'printf "b\\na\\nb\\n" | sort | uniq -c',
    'echo "hello world" | tr "a-z" "A-Z"',
    'echo "root:x:0:0" | cut -d: -f1,3',
    'echo "port=8080" | sed "s/8080/3000/"',
    'cat Documents/servers.csv | awk -F, "NR>1 {print $1}"',
  ]);

  assert.match(results[0].stdout, /Everything in Linux is treated as a file/);
  assert.equal(results[1].stdout, results[0].stdout);
  assert.equal(results[2].stdout.trim().split('\n').length, 2);
  assert.equal(results[3].stdout.trim().split('\n').length, 2);
  assert.match(results[4].stdout.trim(), /^5\s+notes\.txt$/);
  assert.match(results[5].stdout, /ERROR database connection timeout/);
  assert.match(results[6].stdout, /access\.log/);
  assert.match(results[7].stdout, /2 b/);
  assert.equal(results[8].stdout.trim(), 'HELLO WORLD');
  assert.equal(results[9].stdout.trim(), 'root:0');
  assert.equal(results[10].stdout.trim(), 'port=3000');
  assert.match(results[11].stdout, /web-01/);
});

test('Invalid regex in grep and sed returns clean non-zero error instead of throwing', () => {
  const { results } = runSequence([
    'grep "[unclosed" notes.txt',
    'echo "abc" | sed "s/[bad/ok/"',
  ]);

  assert.equal(results[0].exitCode, 2);
  assert.match(results[0].stderr, /invalid regular expression/i);
  assert.equal(results[1].exitCode, 1);
  assert.match(results[1].stderr, /invalid regex/);
});

test('Permissions, symlinks, ownership & sudo elevation', () => {
  const { state, results } = runSequence([
    'cat /etc/shadow',
    'ls /root',
    'sudo cat /etc/shadow',
    'touch secret.key && chmod 600 secret.key',
    'chown root:root secret.key',
    'sudo chown root:root secret.key',
    'ln -s notes.txt link_notes.txt && cat link_notes.txt',
  ]);

  assert.equal(results[0].exitCode, 1);
  assert.match(results[0].stderr, /Permission denied/);
  assert.equal(results[1].exitCode, 2);
  assert.match(results[1].stderr, /Permission denied/);
  assert.equal(results[2].exitCode, 0);
  assert.match(results[2].stdout, /root:!:/);
  assert.equal(getNode(state.vfs, '/home/student/secret.key')?.permissions, '0600');
  assert.equal(results[4].exitCode, 1);
  assert.match(results[4].stderr, /Operation not permitted/);
  assert.equal(results[5].exitCode, 0);
  assert.equal(getNode(state.vfs, '/home/student/secret.key')?.owner, 'root');
  assert.equal(results[6].exitCode, 0);
  assert.match(results[6].stdout, /Linux Study Notes/);
});

test('System info, archives (tar, gzip), disk (df, du), processes (ps, top, kill), network, apt & systemctl', () => {
  const { state, results } = runSequence([
    'whoami && id && hostname && uname -a',
    'date',
    'man ls',
    'du -sh Documents',
    'tar -cvf backup.tar Documents',
    'tar -tvf backup.tar',
    'mkdir extracted && tar -xvf backup.tar -C extracted',
    'echo "archive payload" > raw.txt && gzip raw.txt',
    'gzip -d raw.txt.gz && cat raw.txt',
    'ps aux',
    'top',
    'kill 1420',
    'df -h',
    'free -h',
    'ip addr',
    'ping -c 2 1.1.1.1',
    'curl -I https://linuxverse.edu',
    'sudo apt install htop -y',
    'sudo systemctl restart nginx',
    'su root',
  ]);

  assert.match(results[0].stdout, /student/);
  assert.match(results[0].stdout, /linuxverse/);
  assert.equal(results[1].exitCode, 0);
  assert.match(results[2].stdout, /NAME\n\s+ls/);
  assert.match(results[3].stdout.trim(), /Documents$/);
  assert.equal(results[4].exitCode, 0);
  assert.match(results[5].stdout, /Documents\/linux-basics\.md/);
  assert.equal(results[6].exitCode, 0);
  assert.ok(getNode(state.vfs, '/home/student/extracted/Documents/servers.csv'));
  assert.ok(getNode(state.vfs, '/home/student/raw.txt'));
  assert.equal(getNode(state.vfs, '/home/student/raw.txt.gz'), null);
  assert.equal(results[8].stdout.trim(), 'archive payload');
  assert.match(results[9].stdout, /systemd/);
  assert.match(results[10].stdout, /top - /);
  assert.equal(results[11].exitCode, 0);
  assert.match(results[12].stdout, /\/dev\/sda2/);
  assert.match(results[13].stdout, /Mem:/);
  assert.match(results[14].stdout, /10\.0\.2\.15/);
  assert.match(results[15].stdout, /2 packets transmitted/);
  assert.match(results[16].stdout, /HTTP\/2 200/);
  assert.equal(results[17].exitCode, 0);
  assert.equal(results[18].exitCode, 0);
  assert.equal(results[19].exitCode, 1);
  assert.match(results[19].stderr, /sudo/);
});

test('Pipes, redirection (<, >, >>, 2>/dev/null), command chaining (&&, ||, ;) & history/tabs', () => {
  const { state, results } = runSequence([
    'echo "line1" > out.txt && echo "line2" >> out.txt',
    'wc -l < out.txt',
    'cat /nonexistent 2>/dev/null || echo "recovered"',
    'ls notes.txt && echo "ok" ; echo "done"',
    'history',
  ]);

  assert.equal(results[0].exitCode, 0);
  assert.equal(getNode(state.vfs, '/home/student/out.txt')?.content, 'line1\nline2\n');
  assert.equal(results[1].stdout.trim(), '2');
  assert.equal(results[2].stderr, '');
  assert.equal(results[2].stdout.trim(), 'recovered');
  assert.match(results[3].stdout, /ok\ndone/);
  assert.match(results[4].stdout, /history/);

  const completions = getTabCompletions('cat no', state);
  assert.ok(completions.suggestions.includes('notes.txt'));
  const cmdCompletions = getTabCompletions('gz', state);
  assert.ok(cmdCompletions.suggestions.includes('gzip'));
});

test('Bash script interpreter: variables, syntax checks, if/elif/else, for, while, functions & $() substitution', () => {
  const session = createInitialShellSession();

  const goodScript = `#!/bin/bash
TAG=$1
greet() {
  if [ "$1" = "prod" ]; then
    echo "Mode: production"
  elif [ "$1" = "staging" ]; then
    echo "Mode: staging"
  else
    echo "Mode: dev"
  fi
}
greet "$TAG"
COUNT=1
while [ $COUNT -le 3 ]; do
  echo "Loop $COUNT"
  COUNT=$((COUNT + 1))
done
HOST=$(hostname)
echo "Host=$HOST"
`;
  const okRes = executeBashScript(goodScript, session, ['staging']);
  assert.equal(okRes.exitCode, 0);
  assert.match(okRes.stdout, /Mode: staging/);
  assert.match(okRes.stdout, /Loop 1\nLoop 2\nLoop 3/);
  assert.match(okRes.stdout, /Host=linuxverse/);

  const badAssign = executeBashScript('NAME = "alice"\necho $NAME', session);
  assert.notEqual(badAssign.exitCode, 0);
  assert.match(badAssign.stderr, /spaces around '='/);
});

test('Curriculum, Command Reference, 30-Min Guide, Challenges & Progress sanitization integrity', () => {
  assert.equal(CURRICULUM_MODULES.length, 16);
  assert.ok(ALL_LESSONS.length >= 16);
  assert.equal(THIRTY_MIN_STAGES.length, 6);
  assert.ok(CHALLENGES.length >= 6);
  assert.ok(PROFICIENCY_ASSESSMENT.length >= 6);

  // Verify every Phase 3 core command has documentation in COMMAND_REFERENCE
  const requiredDocs = ['less', 'printf', 'rmdir', 'uniq', 'hostname', 'date', 'history', 'clear', 'man', 'top', 'du', 'tar', 'gzip', 'sudo'];
  for (const name of requiredDocs) {
    assert.ok(COMMAND_REFERENCE.some((c) => c.name === name), `Missing command reference entry for ${name}`);
  }

  // Verify all lesson IDs are unique and have valid quiz & task data
  const seenLessonIds = new Set<string>();
  for (const lesson of ALL_LESSONS) {
    assert.ok(!seenLessonIds.has(lesson.id), `Duplicate lesson ID ${lesson.id}`);
    seenLessonIds.add(lesson.id);
    assert.ok(lesson.quiz.length > 0, `Lesson ${lesson.id} missing quiz`);
    assert.ok(lesson.examples.length > 0, `Lesson ${lesson.id} missing examples`);
  }

  // Verify Challenge VFS required source paths actually exist where referenced
  const baseVfs = createInitialShellSession().vfs;
  assert.ok(getNode(baseVfs, '/var/log/nginx/access.log'));
  assert.ok(getNode(baseVfs, '/var/log/auth.log'));
  assert.ok(getNode(baseVfs, '/tmp/session.tmp'));

  // Verify ProgressContext sanitization rejects malformed input and clamps valid input
  assert.equal(sanitizeProgressState(null), null);
  assert.equal(sanitizeProgressState({ xp: -10 }), null);
  assert.equal(sanitizeProgressState({ xp: 'bad' }), null);

  const sanitized = sanitizeProgressState({
    xp: 250,
    profileName: '  Admin Learner  ',
    completedLessons: ['m01-l01', 123, ''],
    completedThirtyMinStages: [1, 99, 2, 2],
    quizScores: { m01: 140, broken: 'NaN' },
    commandsExecutedCount: 20,
    simulatorsUsed: ['filesystem', 'invalid-sim'],
  });
  assert.ok(sanitized);
  assert.equal(sanitized.profileName, 'Admin Learner');
  assert.deepEqual(sanitized.completedLessons, ['m01-l01']);
  assert.deepEqual(sanitized.completedThirtyMinStages, [1, 2]);
  assert.equal(sanitized.quizScores.m01, 100);
  assert.deepEqual(sanitized.simulatorsUsed, ['filesystem']);
  assert.ok(sanitized.unlockedBadges.includes('terminal-explorer'));
  assert.equal(getLevelInfo(250).level, 2);
});
