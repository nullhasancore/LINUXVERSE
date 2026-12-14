import { Module } from '../../types/linux';

export const MODULES_PART_1: Module[] = [
  {
    id: 'mod-01',
    number: '01',
    title: 'Introduction to Linux',
    subtitle: 'Operating systems, kernel architecture, distributions, and installation paths',
    level: 'Beginner',
    estimatedHours: 1.5,
    topicsCovered: [
      'Operating System vs Kernel',
      'Linux vs UNIX & Windows',
      'GNU & Open Source',
      'Distributions (Ubuntu, Debian, Fedora, Arch, Kali, Mint, openSUSE)',
      'Desktop vs Server Linux',
      'VMs, WSL & Live USB',
    ],
    lessons: [
      {
        id: 'm01-l01',
        moduleId: 'mod-01',
        order: 1,
        title: 'What Is Linux, the Kernel, and an Operating System?',
        durationMinutes: 10,
        difficulty: 'Beginner',
        definition:
          'Linux is a free, open-source, Unix-like operating system family built around the Linux kernel—the core software layer that connects your computer hardware to every program you run.',
        whyItExists:
          'Before 1991, powerful UNIX systems were expensive and proprietary. Linus Torvalds created the Linux kernel so anyone could study, modify, and run a reliable OS on everyday hardware.',
        whyItMatters:
          'Over 95% of public cloud servers, containers, supercomputers, and Android devices run Linux. Understanding it gives you direct control over modern infrastructure.',
        howItWorks:
          'Hardware (CPU, RAM, disk, network) sits at the bottom. The Linux Kernel sits directly above hardware and arbitrates memory, CPU time, and devices via system calls. GNU user-space tools and applications sit on top.',
        detailedExplanation: [
          'An Operating System (OS) is the coordinator between physical hardware and user software. Without it, every application would need custom code just to draw pixels or save bytes to disk.',
          'The Kernel is the privileged heart of the OS. It manages CPU scheduling, virtual memory, device drivers, and network packets. When you run a command, the kernel executes the underlying disk or memory operation safely.',
          'GNU + Linux: Strictly speaking, "Linux" is the kernel. Most systems pair it with GNU userland tools (ls, bash, gcc, coreutils) and desktop environments to form a complete OS.',
          'Linux vs UNIX: UNIX originated at Bell Labs in 1969. Linux was written from scratch to follow UNIX design principles—everything is a file, small composable tools, plain-text configs—without sharing AT&T UNIX source code.',
          'Linux vs Windows: Windows prioritizes backward-compatible GUI desktop workflows and uses drive letters (C:\\) and a binary Registry. Linux uses a single root tree (/), plain-text configuration files in /etc, and separates root from standard users cleanly.',
        ],
        diagram: 'linux-architecture',
        diagramCaption: 'Layered architecture showing Hardware, Linux Kernel, System Call Interface, and User Space.',
        syntax: 'uname [OPTION]',
        flags: [
          { flag: '-s', description: 'Print the kernel name (Linux)' },
          { flag: '-r', description: 'Print the exact kernel release version' },
          { flag: '-a', description: 'Print all system, hostname, kernel, and architecture details' },
        ],
        examples: [
          {
            command: 'uname -a',
            output: 'Linux linuxverse 6.8.0-linuxverse #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux',
            lineExplanations: [
              'Linux = Kernel name',
              'linuxverse = Network hostname of this machine',
              '6.8.0-linuxverse = Kernel version and build identifier',
              'x86_64 GNU/Linux = 64-bit processor architecture with GNU userland',
            ],
          },
        ],
        realWorldUseCases: [
          'Cloud servers on AWS, GCP, and Azure running Ubuntu or Debian',
          'Docker and Kubernetes container hosts relying on Linux kernel isolation',
          'Embedded routers, smart TVs, and Raspberry Pi edge devices',
        ],
        commonMistakes: [
          'Confusing the Linux kernel with a specific distribution like Ubuntu',
          'Assuming Linux requires memorizing thousands of commands before becoming productive',
        ],
        bestPractices: [
          'Check kernel and OS details with uname -a and cat /etc/os-release when troubleshooting',
          'Start with a beginner-friendly environment such as Ubuntu LTS or a virtual machine',
        ],
        relatedConcepts: ['Linux Distributions', 'Terminal & Shell', '/proc Virtual Filesystem'],
        practice: {
          instruction: 'Inspect the kernel release and full OS architecture in the terminal using uname -a.',
          hint: 'Type uname -a and press Enter.',
          starterCommand: 'uname -a',
          validationType: 'command-match',
          expectedPattern: '^uname\\s+-a',
          xpReward: 40,
        },
        quiz: [
          {
            id: 'm01-l01-q1',
            type: 'multiple-choice',
            prompt: 'Which component directly manages CPU scheduling, RAM allocation, and hardware drivers?',
            options: ['The Linux Kernel', 'The Bash Shell', 'The Desktop Environment', 'The Package Manager'],
            correctAnswer: 'The Linux Kernel',
            explanation: 'The kernel sits between hardware and user applications, handling CPU, memory, and device access.',
          },
          {
            id: 'm01-l01-q2',
            type: 'true-false',
            prompt: 'True or False: Linux uses drive letters like C:\\ and D:\\ as the top of its filesystem.',
            options: ['True', 'False'],
            correctAnswer: 'False',
            explanation: 'Linux mounts all disks into a single unified hierarchy starting at the root directory (/).',
          },
        ],
        summary: [
          'The Linux kernel manages hardware, memory, and processes safely.',
          'User space programs interact with the kernel through system calls.',
          'uname -a reveals your kernel version and hardware architecture.',
        ],
      },
      {
        id: 'm01-l02',
        moduleId: 'mod-01',
        order: 2,
        title: 'Linux Distributions, Server vs Desktop, and Installation Options',
        durationMinutes: 12,
        difficulty: 'Beginner',
        definition:
          'A Linux distribution (distro) bundles the Linux kernel with a package manager, default system services, and curated software tailored for specific users.',
        whyItExists:
          'A bare kernel cannot boot into a usable workstation by itself. Distributions package everything into an installable, maintainable operating system.',
        whyItMatters:
          'Choosing the right distribution saves hours of setup. Ubuntu and Debian dominate cloud servers; Fedora leads upstream tooling; Arch teaches deep customization.',
        howItWorks:
          'Every major distro shares the same core Linux kernel concepts, but differs in release cadence, default desktop environment, and package format (.deb vs .rpm vs pacman).',
        detailedExplanation: [
          'Ubuntu & Linux Mint: Built on Debian. Ubuntu offers predictable Long-Term Support (LTS) releases every two years—ideal for beginners and servers. Mint offers a familiar desktop layout.',
          'Debian: Legendary stability and strict open-source commitment. The foundation for Ubuntu and Kali Linux.',
          'Fedora & openSUSE: Cutting-edge yet stable enterprise-backed ecosystems. Fedora uses DNF/RPM and pioneers technologies later adopted in Red Hat Enterprise Linux.',
          'Arch Linux: Minimal rolling-release system where you assemble only what you want using pacman and the Arch Wiki.',
          'Kali Linux: Debian-based toolkit preloaded with authorized penetration testing and security auditing tools—intended for lab practice, not daily desktop use.',
          'Desktop vs Server Linux: Desktop editions include a GUI (GNOME, KDE) and audio/graphics stacks. Server editions omit the GUI to preserve RAM, reduce attack surface, and manage everything via SSH.',
          'How to Try Linux Safely: Use Virtual Machines (VirtualBox/UTM), Windows Subsystem for Linux (WSL2), or a bootable Live USB before wiping your main drive.',
        ],
        diagram: 'linux-architecture',
        diagramCaption: 'Distributions package the shared Linux kernel with different package managers and user interfaces.',
        syntax: 'cat /etc/os-release',
        flags: [{ flag: '/etc/os-release', description: 'Standard file identifying the distribution name and version' }],
        examples: [
          {
            command: 'cat /etc/os-release',
            output: 'PRETTY_NAME="Linuxverse Learning OS 24.04 LTS"\nNAME="Linuxverse"\nVERSION_ID="24.04"\nID=ubuntu',
            lineExplanations: [
              'PRETTY_NAME shows the human-readable distribution title',
              'VERSION_ID indicates the release version',
              'ID identifies the base distribution family (e.g., ubuntu, debian, fedora)',
            ],
          },
        ],
        realWorldUseCases: [
          'Running Ubuntu 24.04 LTS on cloud virtual machines',
          'Using WSL2 on Windows to run native Linux development toolchains',
          'Booting a Live USB to recover files from a broken computer',
        ],
        commonMistakes: [
          'Installing Kali Linux as a first daily operating system instead of Ubuntu or Mint',
          'Thinking commands differ completely across distros (90% of core commands are identical)',
        ],
        bestPractices: [
          'Start with Ubuntu LTS, Mint, or Fedora in a VM or WSL before dual-booting',
          'Always verify /etc/os-release before following distro-specific installation instructions',
        ],
        relatedConcepts: ['Package Management', 'WSL2', 'Virtualization'],
        practice: {
          instruction: 'Read the distribution identification file located at /etc/os-release.',
          hint: 'Use cat /etc/os-release',
          starterCommand: 'cat /etc/os-release',
          validationType: 'command-match',
          expectedPattern: 'cat\\s+/etc/os-release',
          xpReward: 40,
        },
        quiz: [
          {
            id: 'm01-l02-q1',
            type: 'multiple-choice',
            prompt: 'Why do production Linux servers typically omit a graphical desktop environment?',
            options: [
              'To save memory/CPU, reduce security attack surface, and enable fast SSH automation',
              'Because Linux kernels do not support monitors',
              'Because servers cannot run bash without a GUI',
              'Because filesystems require text-only mode',
            ],
            correctAnswer: 'To save memory/CPU, reduce security attack surface, and enable fast SSH automation',
            explanation: 'Servers maximize reliability and resources by running headless and accepting remote SSH administration.',
          },
        ],
        summary: [
          'Distros combine the Linux kernel with package managers and default tools.',
          'Server Linux runs headless without a GUI for speed and security.',
          'VMs, WSL, and Live USBs let beginners learn safely without partitioning disks.',
        ],
      },
    ],
  },
  {
    id: 'mod-02',
    number: '02',
    title: 'Linux Environment and Terminal',
    subtitle: 'Terminals, shells, prompt anatomy, command syntax, paths, and getting help',
    level: 'Beginner',
    estimatedHours: 2,
    topicsCovered: [
      'Terminal vs Shell (Bash & Zsh)',
      'Prompt Structure & Root vs Normal User',
      'Commands, Arguments, Options & Flags',
      'Absolute vs Relative Paths & Case Sensitivity',
      'History, Tab Completion & Keyboard Shortcuts',
      'Man Pages & Built-in Help',
    ],
    lessons: [
      {
        id: 'm02-l01',
        moduleId: 'mod-02',
        order: 1,
        title: 'Terminal vs Shell, Prompt Anatomy, and Root vs Normal Users',
        durationMinutes: 10,
        difficulty: 'Beginner',
        definition:
          'A terminal is the window that displays text and captures keystrokes; a shell (like Bash or Zsh) is the interpreter program running inside it that reads your commands and asks the kernel to execute them.',
        whyItExists:
          'Separating the display program (terminal) from the command language (shell) lets you switch shells or connect remotely over SSH while keeping the exact same workflow.',
        whyItMatters:
          'Knowing your prompt tells you immediately who you are, which machine you are logged into, and which directory you are modifying.',
        howItWorks:
          'You type a command into the terminal emulator -> the shell parses tokens, expands variables, and searches $PATH -> the kernel launches the program and sends output back to the terminal.',
        detailedExplanation: [
          'Terminal vs Shell: GNOME Terminal, iTerm2, and our browser terminal are terminal emulators. Bash (Bourne-Again SHell) and Zsh are shells that interpret scripts and commands.',
          'Prompt Anatomy: student@linuxverse:~$ breaks into four pieces: username (student), @ separator, hostname (linuxverse), current folder (~ meaning /home/student), and privilege symbol ($ for regular user, # for root).',
          'Normal User vs Root: Normal users have restricted permissions so accidental typos cannot wipe system files. The root user (UID 0) has unrestricted control over the entire OS.',
          'Case Sensitivity: In Linux, Notes.txt, notes.txt, and NOTES.TXT are three completely different files.',
        ],
        diagram: 'terminal-shell',
        diagramCaption: 'Data path from keyboard input through Terminal Emulator, Shell Parser, and Kernel execution.',
        syntax: 'whoami && id',
        flags: [{ flag: 'whoami', description: 'Prints the effective username of the current session' }],
        examples: [
          {
            command: 'whoami',
            output: 'student',
            lineExplanations: ['Displays the active user account name for this terminal session.'],
          },
          {
            command: 'id',
            output: 'uid=1000(student) gid=1000(student) groups=1000(student),27(sudo),998(docker)',
            lineExplanations: [
              'uid=1000(student) shows numeric User ID and username',
              'gid=1000(student) shows primary Group ID',
              'groups lists supplementary permissions like sudo (admin elevation)',
            ],
          },
        ],
        realWorldUseCases: [
          'Checking whether an SSH session is connected to staging or production via hostname in the prompt',
          'Verifying privilege level ($ vs #) before running administrative commands',
        ],
        commonMistakes: [
          'Running everyday tasks as root instead of using sudo only when needed',
          'Forgetting Linux filenames and commands are strictly case-sensitive',
        ],
        bestPractices: [
          'Always glance at user@host:directory before pressing Enter on destructive commands',
          'Use Tab completion so you never misspell case-sensitive filenames',
        ],
        relatedConcepts: ['Bash Scripting', 'Users & Groups', 'sudo'],
        practice: {
          instruction: 'Check your active username and user/group IDs in the terminal.',
          hint: 'Run whoami or id',
          starterCommand: 'id',
          validationType: 'command-match',
          expectedPattern: '^(whoami|id)$',
          xpReward: 40,
        },
        quiz: [
          {
            id: 'm02-l01-q1',
            type: 'multiple-choice',
            prompt: 'In the prompt root@prod-db:/etc#, what does the # symbol signify?',
            options: [
              'You are operating with root (superuser) privileges',
              'The shell is paused in comment mode',
              'The network interface is disconnected',
              'You are inside a Python virtual environment',
            ],
            correctAnswer: 'You are operating with root (superuser) privileges',
            explanation: 'Regular users see $ at the end of a standard prompt, while root sees # as a visual caution.',
          },
        ],
        summary: [
          'The terminal displays text; the shell (Bash/Zsh) interprets commands.',
          'Prompt shows user@hostname:directory and $ (user) or # (root).',
          'Linux is strictly case-sensitive.',
        ],
      },
      {
        id: 'm02-l02',
        moduleId: 'mod-02',
        order: 2,
        title: 'Command Syntax, Flags, Paths, Shortcuts, and Manual Pages',
        durationMinutes: 12,
        difficulty: 'Beginner',
        definition:
          'Every Linux command follows a predictable grammar: command [options/flags] [arguments], paired with absolute or relative file paths.',
        whyItExists:
          'Consistent syntax allows one command to serve dozens of workflows without needing separate programs for every variation.',
        whyItMatters:
          'Mastering short/long flags, Tab completion, and path resolution multiplies your speed and eliminates memorizing hundreds of edge cases.',
        howItWorks:
          'The shell splits your line by spaces. The first word is the command; words starting with - or -- toggle options; remaining words are target arguments like paths.',
        detailedExplanation: [
          'Short vs Long Options: Single-dash flags (-l, -a) use one letter and can often be combined (-la). Double-dash flags (--all, --human-readable) are full readable words.',
          'Absolute Paths: Always begin at root /, such as /var/log/syslog. They work identically regardless of where you currently stand.',
          'Relative Paths: Resolve from your current working directory using . (current folder), .. (parent folder), and ~ (your home directory).',
          'Productivity Shortcuts: Up/Down arrows cycle history, Tab autocompletes commands and paths, Ctrl+C cancels a line, and Ctrl+L clears the screen.',
          'Getting Help: Use man <command>, <command> --help, or help inside our simulator to inspect flags anytime.',
        ],
        diagram: 'terminal-shell',
        diagramCaption: 'Command Anatomy: [Command] -> [Options/Flags] -> [Target Arguments].',
        syntax: 'command [-shortFlags] [--long-flag] [arguments]',
        flags: [
          { flag: '-l', description: 'Short option example (long listing in ls)' },
          { flag: '--help', description: 'Standard long option supported by GNU tools to display usage' },
        ],
        examples: [
          {
            command: 'ls -lh /etc/os-release',
            output: '-rw-r--r-- 1 root root 118 Dec 12 09:00 /etc/os-release',
            lineExplanations: [
              'ls = command name',
              '-lh = combined short flags (-l long format, -h human-readable sizes)',
              '/etc/os-release = absolute path argument',
            ],
          },
        ],
        realWorldUseCases: [
          'Navigating deep project trees swiftly with cd ../src and Tab completion',
          'Reading command options with man grep when unsure of a flag',
        ],
        commonMistakes: [
          'Missing the space between a command and its flag (typing ls-la instead of ls -la)',
          'Starting a relative path with / by accident, which sends the command to root',
        ],
        bestPractices: [
          'Use Tab after typing 2–3 letters of any path to avoid typos',
          'Use long flags (--recursive) in scripts for readability and short flags (-r) interactively for speed',
        ],
        relatedConcepts: ['Filesystem Hierarchy', 'Command Reference', 'Shell History'],
        practice: {
          instruction: 'Use ls with combined flags -la to list all files including hidden dotfiles in your home directory.',
          hint: 'Run ls -la',
          starterCommand: 'ls -la',
          validationType: 'command-match',
          expectedPattern: '^ls\\s+-(la|al|l\\s+-a|a\\s+-l)',
          xpReward: 40,
        },
        quiz: [
          {
            id: 'm02-l02-q1',
            type: 'multiple-choice',
            prompt: 'Which path is an absolute path?',
            options: ['/home/student/notes.txt', 'Documents/linux-basics.md', '../etc/hosts', './hello.sh'],
            correctAnswer: '/home/student/notes.txt',
            explanation: 'Absolute paths always begin with a leading forward slash (/).',
          },
          {
            id: 'm02-l02-q2',
            type: 'write-command',
            prompt: 'Write the command to list files in long format (-l) including hidden files (-a).',
            correctAnswer: 'ls -la',
            acceptableAnswers: ['ls -al', 'ls -l -a', 'ls -a -l'],
            explanation: 'Combining -l and -a into ls -la displays permissions, owners, sizes, and hidden dotfiles.',
          },
        ],
        summary: [
          'Commands take flags (-l, --all) and positional arguments (files/folders).',
          'Absolute paths start with /; relative paths start from your current folder.',
          'Tab completion and command history dramatically reduce typing errors.',
        ],
      },
    ],
  },
  {
    id: 'mod-03',
    number: '03',
    title: 'Essential Linux Commands',
    subtitle: 'Navigation, file manipulation, reading files, text processing, and archives',
    level: 'Beginner',
    estimatedHours: 3,
    topicsCovered: [
      'Navigation (pwd, ls, cd, tree, find)',
      'File Operations (touch, mkdir, rmdir, cp, mv, rm, file, stat)',
      'Reading Files (cat, less, head, tail, nl, wc)',
      'Text Processing (grep, sed, awk, cut, sort, uniq, tr)',
      'System Info, Disks & Archives (uname, df, free, tar, gzip)',
    ],
    lessons: [
      {
        id: 'm03-l01',
        moduleId: 'mod-03',
        order: 1,
        title: 'Navigating and Creating Files & Directories',
        durationMinutes: 15,
        difficulty: 'Beginner',
        definition:
          'Core navigation and file commands let you inspect where you are, move across directories, create files or folders, copy, rename, and safely delete items.',
        whyItExists:
          'Server administration and automation happen without a graphical file manager. Command-line file operations are scriptable, repeatable, and work over slow connections.',
        whyItMatters:
          'Nearly every Linux task—deploying code, editing configs, organizing logs—starts with pwd, ls, cd, mkdir, cp, mv, and rm.',
        howItWorks:
          'Commands update directory entries and inodes via kernel system calls. Moving (mv) inside the same filesystem only renames the directory pointer instantaneously.',
        detailedExplanation: [
          'pwd prints your current working directory; cd moves you; ls lists contents; tree draws an indented directory diagram; find searches recursively.',
          'mkdir creates directories (-p builds nested parent folders automatically); touch creates empty files or updates timestamps.',
          'cp copies files (-r for directories); mv renames or moves files; rm deletes files (-r for directories, -f forces without prompt). Caution: rm has no Trash bin!',
          'file detects file type by content rather than extension; stat reveals exact permissions, size, and inode metadata.',
        ],
        diagram: 'filesystem-tree',
        diagramCaption: 'Navigating parent/child directory nodes relative to your working directory.',
        syntax: 'mkdir -p <dir> && touch <file> && cp <src> <dst>',
        flags: [
          { flag: 'mkdir -p', description: 'Create parent directories as needed without failing if they exist' },
          { flag: 'cp -r', description: 'Copy directories recursively' },
          { flag: 'rm -r', description: 'Remove directories and their contents recursively' },
        ],
        examples: [
          {
            command: 'mkdir -p lab/scripts && touch lab/scripts/run.sh && tree lab',
            output: 'lab\n└── scripts/\n    └── run.sh\n\n1 directories, 1 files',
            lineExplanations: [
              'mkdir -p lab/scripts creates both lab and nested scripts folder',
              'touch creates an empty run.sh file inside scripts',
              'tree lab visually verifies the new folder structure',
            ],
          },
        ],
        realWorldUseCases: [
          'Scaffolding deployment folders on a fresh server',
          'Finding all .log files modified or located under /var/log with find /var/log -name "*.log"',
        ],
        commonMistakes: [
          'Running rm -rf with an accidental space or wrong path—there is no undo',
          'Forgetting -r when copying a directory with cp',
        ],
        bestPractices: [
          'Run ls on a target path before running rm -r to confirm what will be removed',
          'Use mkdir -p in automation scripts so reruns remain idempotent',
        ],
        relatedConcepts: ['Filesystem Hierarchy', 'Inodes & Links', 'Permissions'],
        practice: {
          instruction: 'Create a directory named sandbox inside your home directory and create a file test.txt inside it.',
          hint: 'Run mkdir sandbox && touch sandbox/test.txt',
          starterCommand: 'mkdir sandbox && touch sandbox/test.txt',
          validationType: 'vfs-exists',
          expectedPattern: 'sandbox/test.txt',
          targetPath: '/home/student/sandbox/test.txt',
          xpReward: 50,
        },
        quiz: [
          {
            id: 'm03-l01-q1',
            type: 'multiple-choice',
            prompt: 'Which flag allows mkdir to create nested parent directories in one command?',
            options: ['-p', '-r', '-f', '-a'],
            correctAnswer: '-p',
            explanation: 'mkdir -p (parents) builds any missing intermediate directories automatically.',
          },
        ],
        summary: [
          'Use pwd, ls, cd, tree, and find to orient and locate files.',
          'Use mkdir -p, touch, cp -r, mv, and rm carefully to manage files.',
          'Always verify paths before running rm -r.',
        ],
      },
      {
        id: 'm03-l02',
        moduleId: 'mod-03',
        order: 2,
        title: 'Reading Files and Text Processing (cat, head, tail, grep, sort, wc)',
        durationMinutes: 15,
        difficulty: 'Beginner',
        definition:
          'Linux treats configuration and logs as plain text streams, giving you razor-sharp filters to inspect, search, count, and transform data in seconds.',
        whyItExists:
          'Production log files can reach gigabytes. Opening them in a GUI editor crashes or freezes, whereas head, tail, and grep scan thousands of lines instantly.',
        whyItMatters:
          'Debugging failed services, analyzing web traffic, and parsing CSV/config files depend directly on grep, cut, sort, uniq, and awk.',
        howItWorks:
          'Each tool reads line-by-line from a file or standard input (stdin), processes only what is needed in memory, and writes clean results to stdout.',
        detailedExplanation: [
          'cat dumps an entire file (great for small files). head -n 5 shows the top lines; tail -n 10 shows the latest lines; nl numbers lines; wc -l counts lines.',
          'grep searches for text patterns (-i case-insensitive, -n line numbers, -v invert match, -c count matches).',
          'sort sorts lines (-n numeric, -r reverse, -u unique); uniq -c collapses adjacent duplicates and counts them.',
          'cut -d "," -f 1 extracts columns from delimited text; sed performs inline find-and-replace; awk extracts whitespace or custom-delimited fields.',
        ],
        diagram: 'pipes-redirection',
        diagramCaption: 'Streaming text through small focused filters like grep, sort, and wc.',
        syntax: 'grep [FLAGS] "pattern" <file>',
        flags: [
          { flag: '-i', description: 'Ignore uppercase/lowercase differences in grep' },
          { flag: '-n', description: 'Show matching line numbers' },
          { flag: '-c', description: 'Return only the count of matching lines' },
        ],
        examples: [
          {
            command: 'grep -in "error" /var/log/syslog',
            output: '3:Dec 12 09:05:11 linuxverse app[1420]: ERROR database connection timeout on 10.0.1.20:5432',
            lineExplanations: [
              '3: is the line number inside /var/log/syslog (-n)',
              'Matched "ERROR" even though we searched lowercase "error" (-i)',
            ],
          },
        ],
        realWorldUseCases: [
          'Finding 404 or 500 errors inside /var/log/nginx/access.log',
          'Counting unique client IP addresses hitting a server with cut | sort | uniq -c',
        ],
        commonMistakes: [
          'Running uniq without sorting first (uniq only removes adjacent duplicate lines)',
          'Running cat on a 5 GB binary or log file instead of head or tail',
        ],
        bestPractices: [
          'Always sort before piping to uniq -c',
          'Combine grep -i with wc -l to measure incident frequency quickly',
        ],
        relatedConcepts: ['Pipes & Redirection', 'Regular Expressions', 'Log Investigation'],
        practice: {
          instruction: 'Search /var/log/syslog for lines containing "error" (case-insensitive) using grep.',
          hint: 'Run grep -i "error" /var/log/syslog',
          starterCommand: 'grep -i "error" /var/log/syslog',
          validationType: 'output-contains',
          expectedPattern: 'database connection timeout',
          xpReward: 50,
        },
        quiz: [
          {
            id: 'm03-l02-q1',
            type: 'multiple-choice',
            prompt: 'Why is sort almost always placed right before uniq?',
            options: [
              'Because uniq only collapses identical lines that are adjacent to each other',
              'Because uniq deletes lines unless sorted alphabetically',
              'Because sort converts binary files to ASCII',
              'Because uniq requires root privileges otherwise',
            ],
            correctAnswer: 'Because uniq only collapses identical lines that are adjacent to each other',
            explanation: 'Sorting groups identical lines together so uniq can count or deduplicate them accurately.',
          },
        ],
        summary: [
          'Use head, tail, and wc to inspect file boundaries and counts.',
          'Use grep -in to locate errors across logs fast.',
          'Use sort | uniq -c to summarize frequency patterns.',
        ],
      },
    ],
  },
  {
    id: 'mod-04',
    number: '04',
    title: 'Linux Filesystem Hierarchy',
    subtitle: 'Understanding /, /etc, /var, /home, /usr, /bin, /proc, /dev, and /tmp',
    level: 'Beginner',
    estimatedHours: 1.5,
    topicsCovered: [
      'Filesystem Hierarchy Standard (FHS)',
      '/bin, /sbin, /usr, /lib, /lib64',
      '/etc, /var, /tmp, /opt, /srv',
      '/home, /root, /boot, /media, /mnt',
      'Virtual Filesystems: /proc, /sys, /dev, /run',
    ],
    lessons: [
      {
        id: 'm04-l01',
        moduleId: 'mod-04',
        order: 1,
        title: 'The Filesystem Hierarchy Standard (FHS) Explained',
        durationMinutes: 15,
        difficulty: 'Beginner',
        definition:
          'The Filesystem Hierarchy Standard (FHS) defines the standard directory layout under root (/) so administrators and software know exactly where binaries, configs, logs, and user files belong.',
        whyItExists:
          'Without a universal layout, every Linux distribution would hide configuration files and logs in unpredictable locations.',
        whyItMatters:
          'When an application breaks, you immediately know configs are in /etc, logs are in /var/log, and runtime process data is in /proc.',
        howItWorks:
          'Every partition, USB drive, and virtual kernel interface is mounted onto a directory inside the single tree starting at /.',
        detailedExplanation: [
          '/ (root): The top of the entire directory tree. Only root can write directly inside /.',
          '/bin & /sbin: Essential user and system administration binaries needed during boot or recovery (/usr/bin and /usr/sbin hold most user/admin apps, often symlinked today).',
          '/etc: Plain-text system configuration files (passwd, fstab, sshd_config). Never store large media or temporary caches here.',
          '/home & /root: Personal folders for normal users (/home/student) and the separate isolated home for the root administrator (/root).',
          '/var: Variable data that grows over time—especially /var/log for logs, /var/cache, and databases.',
          '/tmp & /run: /tmp is world-writable temporary scratch space (often cleared on reboot); /run holds transient runtime PIDs and sockets.',
          '/boot: Linux kernel image (vmlinuz), initramfs, and GRUB bootloader configs.',
          '/dev, /proc, /sys: Special virtual filesystems! /dev exposes hardware devices (/dev/sda, /dev/null); /proc exposes live kernel/process telemetry (/proc/cpuinfo); /sys exposes hardware driver attributes.',
          '/opt, /srv, /mnt, /media: /opt holds third-party add-on apps; /srv holds served data; /mnt is for manual admin mounts; /media is for auto-mounted USB drives.',
        ],
        diagram: 'filesystem-tree',
        diagramCaption: 'Complete Linux directory tree starting from / with purpose annotations.',
        syntax: 'ls -la /',
        flags: [{ flag: 'tree -L 1 /', description: 'Display top-level FHS directories cleanly' }],
        examples: [
          {
            command: 'cat /proc/cpuinfo',
            output: 'processor\t: 0\nvendor_id\t: GenuineIntel\nmodel name\t: Virtual x86_64 CPU @ 3.20GHz\ncpu cores\t: 4',
            lineExplanations: [
              '/proc/cpuinfo is not stored on disk—the kernel generates it live when read!',
            ],
          },
        ],
        realWorldUseCases: [
          'Checking /var/log/auth.log to investigate failed SSH logins',
          'Editing /etc/fstab to mount a new data drive automatically at boot',
        ],
        commonMistakes: [
          'Confusing / (root directory) with /root (the root user home directory)',
          'Saving important scripts inside /tmp, which may be wiped automatically on reboot',
        ],
        bestPractices: [
          'Use the interactive Filesystem Explorer simulator to inspect real sample files inside every folder',
          'Keep custom server configurations organized in /etc and application logs in /var/log',
        ],
        relatedConcepts: ['Storage & Mount Points', 'Special Permissions (/tmp Sticky Bit)'],
        recommendedSimulator: 'filesystem',
        practice: {
          instruction: 'List the top-level directories under / to inspect the FHS root.',
          hint: 'Run ls /',
          starterCommand: 'ls /',
          validationType: 'command-match',
          expectedPattern: '^ls(\\s+-[la]+)?\\s+/$',
          xpReward: 40,
        },
        quiz: [
          {
            id: 'm04-l01-q1',
            type: 'multiple-choice',
            prompt: 'Where should you look first for system and service log files?',
            options: ['/var/log', '/etc/log', '/usr/logs', '/proc/log'],
            correctAnswer: '/var/log',
            explanation: '/var stores variable growing data, with /var/log dedicated to syslog, auth.log, and service logs.',
          },
          {
            id: 'm04-l01-q2',
            type: 'multiple-choice',
            prompt: 'Which directory exposes live kernel and process information directly from memory?',
            options: ['/proc', '/opt', '/srv', '/boot'],
            correctAnswer: '/proc',
            explanation: '/proc is a virtual procfs interface generated on the fly by the Linux kernel.',
          },
        ],
        summary: [
          'All Linux storage attaches beneath one root directory (/).',
          '/etc holds configs, /var holds logs/variable data, /home holds users, /tmp holds temporary files.',
          '/dev, /proc, and /sys expose hardware and kernel telemetry as readable files.',
        ],
      },
    ],
  },
];
