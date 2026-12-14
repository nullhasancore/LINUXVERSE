import { ChallengeItem, QuizQuestion } from '../types/linux';

export const CHALLENGES: ChallengeItem[] = [
  {
    id: 'ch-daily-01',
    title: 'Daily Mission: Workspace Setup & Note Capture',
    cadence: 'Daily',
    difficulty: 'Beginner',
    xpReward: 60,
    category: 'Files & Navigation',
    problemStatement:
      'Create a directory named "workspace" inside /home/student, then create a file "/home/student/workspace/status.txt" containing the word "ready".',
    learningObjective: 'Practice mkdir, path targeting, and output redirection (>).',
    hints: [
      'Use mkdir /home/student/workspace (or mkdir workspace if you are already in ~).',
      'Use echo "ready" > /home/student/workspace/status.txt to write the text.',
    ],
    validationMode: 'terminal-vfs',
    checkLabel: 'Verify workspace/status.txt contains "ready"',
    requiredFiles: [{ path: '/home/student/workspace/status.txt', contains: 'ready' }],
    explanation:
      'Combining mkdir with output redirection (>) lets you provision folders and config files rapidly without opening an interactive text editor.',
  },
  {
    id: 'ch-perm-01',
    title: 'Lock Down a Private SSH Key',
    cadence: 'Mission',
    difficulty: 'Beginner',
    xpReward: 75,
    category: 'Permissions',
    problemStatement:
      'Create "/home/student/deploy.key" and configure its permissions to 0600 so only the owner can read and write it.',
    learningObjective: 'Apply least-privilege octal permissions with chmod.',
    hints: [
      'First create the file with touch ~/deploy.key.',
      'Lock permissions with chmod 600 ~/deploy.key and verify with ls -l ~/deploy.key.',
    ],
    validationMode: 'terminal-vfs',
    checkLabel: 'Verify deploy.key exists with 0600 permissions',
    requiredFiles: [{ path: '/home/student/deploy.key', permissions: '0600' }],
    explanation:
      'OpenSSH refuses to use private keys that are readable by Group or Others. Setting mode 0600 (-rw-------) keeps credentials private.',
  },
  {
    id: 'ch-pipe-01',
    title: 'Weekly Incident Triage: Extract 404 Requests',
    cadence: 'Weekly',
    difficulty: 'Intermediate',
    xpReward: 95,
    category: 'Pipes & Logs',
    problemStatement:
      'Filter /var/log/nginx/access.log for lines containing "404" and redirect those matching lines into "/home/student/not_found.log".',
    learningObjective: 'Combine grep with file redirection to isolate web incident evidence.',
    hints: [
      'Use grep "404" /var/log/nginx/access.log to preview matching lines first.',
      'Redirect output with > /home/student/not_found.log.',
    ],
    validationMode: 'terminal-vfs',
    checkLabel: 'Verify not_found.log contains the 404 entries from access.log',
    requiredFiles: [{ path: '/home/student/not_found.log', contains: 'admin.php' }],
    explanation:
      'Extracting failing requests into a clean artifact file lets engineers share incident evidence without shipping multi-gigabyte raw logs.',
  },
  {
    id: 'ch-script-01',
    title: 'Executable Automation Script',
    cadence: 'Mission',
    difficulty: 'Intermediate',
    xpReward: 110,
    category: 'Bash & Permissions',
    problemStatement:
      'Create "/home/student/Projects/backup.sh" containing "#!/bin/bash" and make it executable (permissions 0755).',
    learningObjective: 'Prepare a valid Bash script with shebang and execute bits.',
    hints: [
      'Write the header: echo "#!/bin/bash" > ~/Projects/backup.sh',
      'Grant execute permissions: chmod 755 ~/Projects/backup.sh',
    ],
    validationMode: 'terminal-vfs',
    checkLabel: 'Verify backup.sh has #!/bin/bash and mode 0755',
    requiredFiles: [
      { path: '/home/student/Projects/backup.sh', contains: '#!/bin/bash', permissions: '0755' },
    ],
    explanation:
      'A script needs both a #!/bin/bash shebang and the executable (x) bit before Linux can invoke it directly via ./backup.sh.',
  },
  {
    id: 'ch-sec-01',
    title: 'Security Audit: Isolate Failed SSH Probes',
    cadence: 'Scenario',
    difficulty: 'Advanced',
    xpReward: 130,
    category: 'Security & Auditing',
    problemStatement:
      'Investigate /var/log/auth.log, extract every line showing "Failed password", and save the evidence into "/home/student/security_alert.txt".',
    learningObjective: 'Audit authentication logs using grep and redirection.',
    hints: [
      'Inspect /var/log/auth.log with cat or grep.',
      'Run grep "Failed password" /var/log/auth.log > ~/security_alert.txt.',
    ],
    validationMode: 'terminal-vfs',
    checkLabel: 'Verify security_alert.txt captures the offending IP 203.0.113.77',
    requiredFiles: [{ path: '/home/student/security_alert.txt', contains: '203.0.113.77' }],
    explanation:
      'Reviewing /var/log/auth.log quickly reveals brute-force IP addresses so you can block them via UFW or Fail2ban.',
  },
  {
    id: 'ch-cleanup-01',
    title: 'Cleanup & Artifact Removal Scenario',
    cadence: 'Scenario',
    difficulty: 'Expert',
    xpReward: 150,
    category: 'Troubleshooting',
    problemStatement:
      'Remove the stale lock file "/tmp/session.tmp" and write a confirmation file "/home/student/cleanup_done.txt" containing "verified".',
    learningObjective: 'Safely inspect and clear stale temporary locks without touching system directories.',
    hints: [
      'Check /tmp first with ls -l /tmp.',
      'Remove only /tmp/session.tmp with rm /tmp/session.tmp, then echo "verified" > ~/cleanup_done.txt.',
    ],
    validationMode: 'terminal-vfs',
    checkLabel: 'Verify /tmp/session.tmp removed and cleanup_done.txt created',
    requiredFiles: [{ path: '/home/student/cleanup_done.txt', contains: 'verified' }],
    requiredRemovedPaths: ['/tmp/session.tmp'],
    explanation:
      'Stale PID or session lock files under /tmp or /run can prevent services from restarting. Always verify exact paths before removing.',
  },
];

export const PROFICIENCY_ASSESSMENT: QuizQuestion[] = [
  {
    id: 'exam-1',
    type: 'multiple-choice',
    prompt: 'Which component sits directly above physical hardware and enforces memory, CPU, and device access?',
    options: ['The Linux Kernel', 'GNU Coreutils', 'GRUB2', 'Bash'],
    correctAnswer: 'The Linux Kernel',
    explanation: 'The Linux kernel runs in privileged kernel space and arbitrates all hardware access.',
  },
  {
    id: 'exam-2',
    type: 'predict-output',
    prompt: 'What does running "chmod 640 report.txt" set the symbolic permissions to?',
    options: ['-rw-r-----', '-rwxr-x---', '-rw-r--r--', '-r--r-----'],
    correctAnswer: '-rw-r-----',
    explanation: '6 = rw- (Owner), 4 = r-- (Group), 0 = --- (Others).',
  },
  {
    id: 'exam-3',
    type: 'multiple-choice',
    prompt: 'In standard Linux streams, which file descriptor represents standard error (stderr)?',
    options: ['2', '0', '1', '3'],
    correctAnswer: '2',
    explanation: '0 is stdin, 1 is stdout, and 2 is stderr.',
  },
  {
    id: 'exam-4',
    type: 'find-error',
    prompt: 'Find the bug in this Bash snippet: USER_NAME = "alice"',
    codeSnippet: 'USER_NAME = "alice"\necho "Hello $USER_NAME"',
    options: [
      'Spaces around = cause Bash to treat USER_NAME as a command name',
      'Double quotes cannot hold text in Bash',
      'echo requires parentheses',
      'Variables must start with $ on the left side',
    ],
    correctAnswer: 'Spaces around = cause Bash to treat USER_NAME as a command name',
    explanation: 'Bash variable assignments require zero whitespace around the equals sign: USER_NAME="alice".',
  },
  {
    id: 'exam-5',
    type: 'write-command',
    prompt: 'Write the single command to list all listening TCP/UDP sockets and processes.',
    correctAnswer: 'ss -tulnp',
    acceptableAnswers: ['ss', 'ss -tulnp', 'ss -tulpn', 'netstat -tulnp'],
    explanation: 'ss -tulnp (or ss in our simulator) lists listening TCP/UDP sockets and associated PIDs.',
  },
  {
    id: 'exam-6',
    type: 'multiple-choice',
    prompt: 'Which two Linux kernel features isolate container visibility and limit container CPU/memory?',
    options: ['Namespaces and Cgroups', 'Inodes and Symlinks', 'GRUB and Initramfs', 'SUID and Sticky Bit'],
    correctAnswer: 'Namespaces and Cgroups',
    explanation: 'Namespaces isolate process/network/filesystem views; cgroups cap CPU and RAM usage.',
  },
];
