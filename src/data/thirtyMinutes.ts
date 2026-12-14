export interface ThirtyMinStage {
  stage: number;
  timeRange: string;
  title: string;
  subtitle: string;
  explanation: string[];
  visualTip: string;
  taskPrompt: string;
  starterCommand: string;
  validationType: 'command-match' | 'vfs-exists' | 'output-contains';
  expectedPattern: string;
  targetPath?: string;
  quiz: {
    question: string;
    options: string[];
    correct: string;
    explanation: string;
  };
}

export const THIRTY_MIN_STAGES: ThirtyMinStage[] = [
  {
    stage: 1,
    timeRange: 'Minutes 0–5',
    title: 'Understand Linux',
    subtitle: 'Kernel, Shell, and why Linux powers modern computing',
    explanation: [
      'Linux is an operating system built around an open-source kernel created in 1991. Unlike Windows or macOS, Linux gives you transparent access to every configuration file, process, and network socket.',
      'Think of Linux in three clean layers: Hardware at the bottom, the Linux Kernel in the middle (managing CPU, RAM, and disks), and User Applications + Shell on top.',
    ],
    visualTip: 'Hardware  ->  Linux Kernel  ->  Bash Shell  ->  Your Commands',
    taskPrompt: 'Ask the kernel to identify itself by running uname -a in the terminal below.',
    starterCommand: 'uname -a',
    validationType: 'command-match',
    expectedPattern: 'uname\\s+-a',
    quiz: {
      question: 'Which layer acts as the direct translator between physical hardware and user programs?',
      options: ['The Linux Kernel', 'The File Manager', 'The Browser'],
      correct: 'The Linux Kernel',
      explanation: 'The kernel manages CPU scheduling, memory allocation, and hardware drivers safely.',
    },
  },
  {
    stage: 2,
    timeRange: 'Minutes 5–10',
    title: 'Meet the Terminal',
    subtitle: 'Decoding the prompt, user identity, and case sensitivity',
    explanation: [
      'The terminal prompt student@linuxverse:~$ tells you four things at a glance: your username (student), the machine hostname (linuxverse), your current folder (~ = /home/student), and $ meaning normal user privileges.',
      'Important rule: Linux is strictly case-sensitive. Notes.txt and notes.txt are two separate files.',
    ],
    visualTip: 'student @ linuxverse : ~ $   (user @ host : folder privilege)',
    taskPrompt: 'Check your active username and numeric IDs using whoami or id.',
    starterCommand: 'id',
    validationType: 'command-match',
    expectedPattern: '^(whoami|id)$',
    quiz: {
      question: 'What does the ~ (tilde) symbol represent in a Linux path?',
      options: ['Your personal home directory (/home/student)', 'The entire hard drive root', 'Temporary trash files'],
      correct: 'Your personal home directory (/home/student)',
      explanation: '~ is a convenient shortcut that expands to your home folder path.',
    },
  },
  {
    stage: 3,
    timeRange: 'Minutes 10–15',
    title: 'Learn Your First Commands',
    subtitle: 'Orient yourself with pwd and ls',
    explanation: [
      'When you open a terminal without icons, your first instinct should always be to check where you are (pwd = Print Working Directory) and what is inside (ls = List).',
      'Adding flags modifies behavior: ls -l shows details like permissions and size, while ls -a reveals hidden dotfiles starting with a period (like .bashrc).',
    ],
    visualTip: 'pwd (where am I?)   +   ls -la (what files are here?)',
    taskPrompt: 'Run ls -la to inspect both visible and hidden files in your home directory.',
    starterCommand: 'ls -la',
    validationType: 'command-match',
    expectedPattern: '^ls\\s+-(la|al|l\\s+-a|a\\s+-l)',
    quiz: {
      question: 'Which flag makes ls reveal hidden files starting with a dot (.)?',
      options: ['-a', '-h', '-r'],
      correct: '-a',
      explanation: '-a stands for "all", showing hidden configuration dotfiles such as .bashrc.',
    },
  },
  {
    stage: 4,
    timeRange: 'Minutes 15–20',
    title: 'Explore the Filesystem',
    subtitle: 'Moving around /etc, /var/log, and /home',
    explanation: [
      'Linux organizes everything under a single root folder called /. There are no C:\\ or D:\\ drive letters.',
      'System settings live in /etc, log files live in /var/log, and your personal files live in /home/student. Use cd <path> to move.',
    ],
    visualTip: '/  ->  etc (configs)  |  var/log (logs)  |  home/student (your files)',
    taskPrompt: 'Move to /var/log and list the log files inside using cd /var/log && ls.',
    starterCommand: 'cd /var/log && ls',
    validationType: 'output-contains',
    expectedPattern: 'syslog',
    quiz: {
      question: 'Which directory stores system configuration files like hostname and passwd?',
      options: ['/etc', '/tmp', '/bin'],
      correct: '/etc',
      explanation: '/etc holds host-specific plain-text system configuration files.',
    },
  },
  {
    stage: 5,
    timeRange: 'Minutes 20–25',
    title: 'Create, Move, and Read Files',
    subtitle: 'Building folders and reading content with mkdir, touch, echo, and cat',
    explanation: [
      'Use mkdir to create a folder, touch to create an empty file, and echo "text" > file.txt to write text directly into a file.',
      'To read a file back, run cat file.txt. Return home anytime by typing cd ~.',
    ],
    visualTip: 'mkdir folder  ->  echo "hi" > folder/note.txt  ->  cat folder/note.txt',
    taskPrompt: 'Return home (cd ~), create a folder named "practice", and create "hello.txt" inside it.',
    starterCommand: 'cd ~ && mkdir -p practice && touch practice/hello.txt',
    validationType: 'vfs-exists',
    expectedPattern: 'practice/hello.txt',
    targetPath: '/home/student/practice/hello.txt',
    quiz: {
      question: 'Which command creates a new directory?',
      options: ['mkdir', 'touch', 'cat'],
      correct: 'mkdir',
      explanation: 'mkdir stands for "make directory", whereas touch creates empty files.',
    },
  },
  {
    stage: 6,
    timeRange: 'Minutes 25–30',
    title: 'Complete Your First Linux Mission',
    subtitle: 'Combine grep, redirection, and permissions like a real sysadmin',
    explanation: [
      'Now combine what you learned into a real administrative workflow: search /var/log/syslog for errors using grep, save the result into your own file using >, and verify the file with cat!',
      'Completing this final stage unlocks your Beginner Completion Report and recommends your next full module.',
    ],
    visualTip: 'grep "ERROR" /var/log/syslog > ~/first-report.txt',
    taskPrompt: 'Extract the ERROR line from /var/log/syslog into /home/student/first-report.txt.',
    starterCommand: 'grep "ERROR" /var/log/syslog > /home/student/first-report.txt',
    validationType: 'vfs-exists',
    expectedPattern: 'first-report.txt',
    targetPath: '/home/student/first-report.txt',
    quiz: {
      question: 'What does the > operator do in grep "ERROR" /var/log/syslog > report.txt?',
      options: [
        'Writes the command output into report.txt instead of only printing to screen',
        'Deletes report.txt',
        'Runs the command as root',
      ],
      correct: 'Writes the command output into report.txt instead of only printing to screen',
      explanation: '> redirects standard output (stdout) into a file.',
    },
  },
];
