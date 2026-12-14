import { Module } from '../../types/linux';

export const MODULES_PART_2: Module[] = [
  {
    id: 'mod-05',
    number: '05',
    title: 'Linux Users and Groups',
    subtitle: 'UIDs, GIDs, /etc/passwd, /etc/shadow, account tools, su, and sudo',
    level: 'Beginner',
    estimatedHours: 1.5,
    topicsCovered: [
      'Root, System & Regular Users',
      'UIDs, GIDs, Primary & Secondary Groups',
      '/etc/passwd, /etc/shadow, /etc/group, /etc/gshadow',
      'useradd, adduser, usermod, userdel, passwd',
      'groupadd, groupmod, groupdel, id, groups',
      'su, sudo, /etc/sudoers & visudo',
    ],
    lessons: [
      {
        id: 'm05-l01',
        moduleId: 'mod-05',
        order: 1,
        title: 'User Accounts, Groups, and /etc/passwd & /etc/shadow',
        durationMinutes: 12,
        difficulty: 'Beginner',
        definition:
          'Linux is a multi-user operating system where every person and background service operates under a numeric User ID (UID) and Group ID (GID) to enforce strict boundaries.',
        whyItExists:
          'Isolating web servers (www-data), databases (postgres), and human users prevents a bug in one service from compromising the entire machine.',
        whyItMatters:
          'Controlling who owns files and which users belong to privileged groups like sudo or docker is foundational to Linux security.',
        howItWorks:
          'Account metadata lives in /etc/passwd (world-readable, no passwords), hashed credentials live in /etc/shadow (root-only), and group memberships live in /etc/group.',
        detailedExplanation: [
          'Three Account Types: Root (UID 0, unrestricted), System Users (UID 1–999, non-login service accounts like www-data), and Regular Users (UID 1000+, human accounts).',
          '/etc/passwd Format: username:x:UID:GID:comment:home_dir:shell. The "x" means the password hash is safely stored inside /etc/shadow.',
          '/etc/shadow & /etc/gshadow: Protected files (0640 root:shadow) storing salted password hashes and expiration policies so ordinary users cannot read them.',
          'Primary vs Secondary Groups: Every user has one primary group (assigned to new files they create) and any number of secondary groups (such as sudo or docker) granting shared access.',
          'Account Commands: useradd/adduser create accounts, usermod -aG adds supplementary groups (always use -a with -G!), userdel removes accounts, and groupadd/groupmod/groupdel manage groups.',
        ],
        diagram: 'users-groups',
        diagramCaption: 'Field-by-field breakdown of /etc/passwd and group membership mapping.',
        syntax: 'usermod -aG <group> <username>',
        flags: [
          { flag: '-aG', description: 'Append supplementary group(s) without overwriting existing groups' },
          { flag: '-m', description: 'Create user home directory during useradd -m' },
        ],
        examples: [
          {
            command: 'cat /etc/passwd',
            output:
              'root:x:0:0:root:/root:/bin/bash\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\nstudent:x:1000:1000:Linux Student:/home/student:/bin/bash',
            lineExplanations: [
              'root has UID 0 and GID 0 with /bin/bash shell',
              'www-data has /usr/sbin/nologin so nobody can SSH in as the web server account',
              'student is a standard user at UID 1000 with /home/student',
            ],
          },
        ],
        realWorldUseCases: [
          'Adding a developer to the docker or sudo group without giving away the root password',
          'Auditing /etc/passwd to verify service accounts use /usr/sbin/nologin',
        ],
        commonMistakes: [
          'Running usermod -G docker alice without -a, which removes Alice from sudo and all other secondary groups!',
          'Editing /etc/sudoers with a plain editor instead of visudo (which checks syntax before saving)',
        ],
        bestPractices: [
          'Always use visudo when modifying /etc/sudoers so a syntax typo never locks out admin access',
          'Prefer sudo for audited single-command privilege escalation instead of logging in directly as root',
        ],
        relatedConcepts: ['Permissions & Ownership', 'SSH Hardening', 'Least Privilege'],
        practice: {
          instruction: 'Inspect /etc/passwd and /etc/group to examine the accounts and groups on this system.',
          hint: 'Run cat /etc/passwd',
          starterCommand: 'cat /etc/passwd',
          validationType: 'command-match',
          expectedPattern: 'cat\\s+/etc/(passwd|group)',
          xpReward: 40,
        },
        quiz: [
          {
            id: 'm05-l01-q1',
            type: 'multiple-choice',
            prompt: 'Why are password hashes stored in /etc/shadow instead of /etc/passwd?',
            options: [
              '/etc/passwd must be world-readable for tools like ls, while /etc/shadow restricts read access to root',
              '/etc/passwd only accepts numeric IDs',
              '/etc/shadow automatically encrypts home directories',
              'Because Bash cannot read /etc/passwd',
            ],
            correctAnswer: '/etc/passwd must be world-readable for tools like ls, while /etc/shadow restricts read access to root',
            explanation: 'Separating public UID/username mappings from sensitive password hashes protects against offline cracking.',
          },
        ],
        summary: [
          'UID 0 is root, UID 1–999 are system accounts, UID 1000+ are human users.',
          'Always pass -aG to usermod when adding supplementary groups.',
          'Use visudo to edit sudo privileges safely.',
        ],
      },
    ],
  },
  {
    id: 'mod-06',
    number: '06',
    title: 'Linux Permissions and Ownership',
    subtitle: 'rwx bits, symbolic & octal modes, chmod, chown, umask, SUID, SGID, Sticky Bit, ACLs',
    level: 'Intermediate',
    estimatedHours: 2,
    topicsCovered: [
      'Read (4), Write (2), Execute (1)',
      'Owner, Group & Others',
      'Symbolic vs Numeric chmod',
      'chown, chgrp & umask',
      'Special Permissions (SUID, SGID, Sticky Bit)',
      'Access Control Lists (getfacl & setfacl)',
    ],
    lessons: [
      {
        id: 'm06-l01',
        moduleId: 'mod-06',
        order: 1,
        title: 'Mastering File Permissions, Octal Math, and Special Bits',
        durationMinutes: 15,
        difficulty: 'Intermediate',
        definition:
          'Linux enforces access control on every file and folder using three permission bits—Read (r=4), Write (w=2), Execute (x=1)—across three audiences: Owner (u), Group (g), and Others (o).',
        whyItExists:
          'Granular permissions allow shared servers to host multiple users and services securely without exposing private keys or configs.',
        whyItMatters:
          'Broken permissions cause half of deployment errors ("Permission denied") and critical security leaks (world-readable SSH keys or 777 directories).',
        howItWorks:
          'Each audience gets a 3-bit score from 0 to 7 by adding Read(4) + Write(2) + Execute(1). Combining the three digits yields familiar modes like 755 or 644.',
        detailedExplanation: [
          'Files vs Directories: On a file, r=read content, w=modify content, x=run as program. On a directory, r=list filenames, w=create/delete files inside, x=enter (cd) into the directory.',
          'Octal Calculation: rwx = 4+2+1 = 7. r-x = 4+0+1 = 5. rw- = 4+2+0 = 6. r-- = 4. So -rwxr-xr-x equals 755, and -rw-r--r-- equals 644.',
          'chmod & chown: chmod changes permissions (chmod 755 script.sh or chmod +x script.sh); chown user:group file transfers ownership.',
          'umask: Default mask subtracted when creating files (standard umask 022 yields 644 for files and 755 for directories).',
          'Special Bits: SUID (4xxx) runs a binary as its owner (e.g., passwd); SGID (2xxx) inherits folder group; Sticky Bit (1xxx, seen on /tmp as 1777) prevents users from deleting others’ files.',
          'ACLs (getfacl / setfacl): Grant fine-grained permissions to multiple specific users beyond the single owner/group model.',
        ],
        diagram: 'permissions-matrix',
        diagramCaption: 'Interactive bitmask layout: Owner (4+2+1), Group (4+2+1), Others (4+2+1).',
        syntax: 'chmod [MODE] <file>  |  chown <user>:<group> <file>',
        flags: [
          { flag: 'chmod +x', description: 'Add execute permission so a script can be invoked with ./script.sh' },
          { flag: 'chmod 600', description: 'Owner read/write only; mandatory for SSH private keys' },
          { flag: '-R', description: 'Apply chmod or chown recursively across directories' },
        ],
        examples: [
          {
            command: 'chmod 755 Projects/hello.sh && ls -l Projects/hello.sh',
            output: '-rwxr-xr-x 1 student student 94 Dec 12 10:15 Projects/hello.sh',
            lineExplanations: [
              '- = regular file',
              'rwx = Owner (student) can read, write, execute (7)',
              'r-x = Group (student) can read and execute (5)',
              'r-x = Others can read and execute (5)',
            ],
          },
        ],
        realWorldUseCases: [
          'Securing SSH keys with chmod 600 ~/.ssh/id_ed25519',
          'Making a deployment script executable with chmod +x deploy.sh',
        ],
        commonMistakes: [
          'Running chmod -R 777 to "fix" permission errors—this exposes files to every user on the system',
          'Forgetting directories need the execute (x) bit in order to cd into them',
        ],
        bestPractices: [
          'Use the visual Permissions Calculator simulator to double-check octal modes before applying',
          'Apply least privilege: 644 for normal files, 755 for scripts/folders, 600 for secrets',
        ],
        relatedConcepts: ['Users & Groups', 'SSH Hardening', 'umask'],
        recommendedSimulator: 'permissions',
        practice: {
          instruction: 'Create a file secret.key and lock its permissions to 600 (owner read/write only).',
          hint: 'Run touch secret.key && chmod 600 secret.key',
          starterCommand: 'touch secret.key && chmod 600 secret.key',
          validationType: 'vfs-exists',
          expectedPattern: 'secret.key',
          targetPath: '/home/student/secret.key',
          xpReward: 50,
        },
        quiz: [
          {
            id: 'm06-l01-q1',
            type: 'multiple-choice',
            prompt: 'What symbolic permission corresponds to octal mode 640?',
            options: ['-rw-r-----', '-rwxr-x---', '-rw-rw-r--', '-r--r--r--'],
            correctAnswer: '-rw-r-----',
            explanation: '6 = rw- (4+2), 4 = r-- (4), 0 = --- (0).',
          },
          {
            id: 'm06-l01-q2',
            type: 'multiple-choice',
            prompt: 'Which special permission on /tmp ensures users can only delete files they own?',
            options: ['Sticky Bit (1777)', 'SUID (4777)', 'umask 077', 'ACL mask'],
            correctAnswer: 'Sticky Bit (1777)',
            explanation: 'The Sticky Bit (displayed as t in drwxrwxrwt) restricts deletion inside shared folders to the file owner or root.',
          },
        ],
        summary: [
          'Read = 4, Write = 2, Execute = 1 across Owner, Group, and Others.',
          '644 is standard for files, 755 for directories/scripts, 600 for private secrets.',
          'SUID, SGID, and Sticky Bit provide elevated execution or shared folder safety.',
        ],
      },
    ],
  },
  {
    id: 'mod-07',
    number: '07',
    title: 'Linux Processes and System Monitoring',
    subtitle: 'PIDs, PPIDs, process states, ps, top, htop, signals, kill, nice, free, and lsof',
    level: 'Intermediate',
    estimatedHours: 2,
    topicsCovered: [
      'Processes, PID & PPID Hierarchy',
      'Process States (R, S, D, T, Z)',
      'Foreground vs Background (jobs, bg, fg)',
      'ps, top, htop, pgrep, pkill, kill, killall',
      'Signals (SIGTERM 15, SIGKILL 9, SIGHUP 1)',
      'nice, renice, free, vmstat, iostat, lsof',
    ],
    lessons: [
      {
        id: 'm07-l01',
        moduleId: 'mod-07',
        order: 1,
        title: 'Process Lifecycle, Monitoring, and Signals',
        durationMinutes: 14,
        difficulty: 'Intermediate',
        definition:
          'A process is a running instance of a program in memory, tracked by the kernel with a unique Process ID (PID) and linked to a Parent PID (PPID).',
        whyItExists:
          'Thousands of tasks compete for finite CPU cores and RAM. Process isolation and scheduling keep your system responsive even if one app freezes.',
        whyItMatters:
          'When a server slows down or refuses to bind a port, inspecting processes and memory tells you instantly which workload is misbehaving.',
        howItWorks:
          'systemd starts at PID 1 and spawns child services via fork/exec. The kernel transitions processes between Running (R), Sleeping (S), Stopped (T), and Zombie (Z) states.',
        detailedExplanation: [
          'PID & PPID: Every process except PID 1 (systemd) has a parent. Inspecting the tree helps trace which shell or service spawned a rogue worker.',
          'Monitoring Tools: ps aux prints a process snapshot; top/htop show live CPU/RAM consumption; pgrep finds PIDs by name; lsof lists open files and network sockets.',
          'Signals & Termination: Never jump straight to kill -9 (SIGKILL)! Start with kill -15 (SIGTERM, the default) so the program can flush buffers and close databases cleanly. Use SIGHUP (1) to reload configs.',
          'CPU Priority & Memory: nice/renice adjusts scheduler priority (-20 highest to +19 lowest). free -h reports RAM vs cache—remember Linux uses unused RAM for disk caching ("available" is the real free memory metric).',
        ],
        diagram: 'process-lifecycle',
        diagramCaption: 'PID 1 systemd hierarchy and kernel scheduler state transitions.',
        syntax: 'ps aux  |  kill [-15|-9] <PID>  |  free -h',
        flags: [
          { flag: 'ps aux', description: 'Show all running processes across all users with CPU/RAM %' },
          { flag: '-15 (SIGTERM)', description: 'Request graceful shutdown (default for kill)' },
          { flag: '-9 (SIGKILL)', description: 'Kernel-forced immediate termination without cleanup' },
        ],
        examples: [
          {
            command: 'ps aux',
            output:
              'USER         PID %CPU %MEM    TTY      STAT COMMAND\nroot           1  0.2  0.8    ?        S    /lib/systemd/systemd --system\nstudent     1420 12.6  4.5    pts/0    R    node /opt/app/server.js',
            lineExplanations: [
              'PID 1 is systemd running as root in Sleeping (S) state',
              'PID 1420 is a student Node.js server actively Running (R) at 12.6% CPU',
            ],
          },
        ],
        realWorldUseCases: [
          'Checking free -h and ps aux during an out-of-memory incident',
          'Gracefully shutting down a stuck background worker with SIGTERM',
        ],
        commonMistakes: [
          'Using kill -9 as a first resort, risking corrupted database writes or orphaned lock files',
          'Panicking at low "free" RAM in free -h instead of checking the "available" column',
        ],
        bestPractices: [
          'Always try SIGTERM (kill <pid>) before SIGKILL (kill -9 <pid>)',
          'Use the interactive Process Manager simulator to practice sorting and sending signals safely',
        ],
        relatedConcepts: ['systemd Services', 'Background Jobs', 'Performance Troubleshooting'],
        recommendedSimulator: 'processes',
        practice: {
          instruction: 'Inspect running processes with ps aux and check available memory with free -h.',
          hint: 'Run ps aux && free -h',
          starterCommand: 'ps aux && free -h',
          validationType: 'command-match',
          expectedPattern: 'ps\\s+aux',
          xpReward: 45,
        },
        quiz: [
          {
            id: 'm07-l01-q1',
            type: 'multiple-choice',
            prompt: 'Which signal allows an application to save state and shut down cleanly?',
            options: ['SIGTERM (15)', 'SIGKILL (9)', 'SIGSTOP (19)', 'SIGSEGV (11)'],
            correctAnswer: 'SIGTERM (15)',
            explanation: 'SIGTERM asks the application to terminate gracefully, whereas SIGKILL terminates it immediately at the kernel level.',
          },
        ],
        summary: [
          'PID 1 (systemd) is the ancestor of user-space processes.',
          'Use ps aux, free -h, and lsof to diagnose CPU, RAM, and open files.',
          'Prefer SIGTERM (15) before SIGKILL (9).',
        ],
      },
    ],
  },
  {
    id: 'mod-08',
    number: '08',
    title: 'Linux Package Management',
    subtitle: 'Repositories, dependency resolution, APT, DPKG, DNF, RPM, Pacman, and Zypper',
    level: 'Beginner',
    estimatedHours: 1.5,
    topicsCovered: [
      'Packages, Repositories & Dependencies',
      'APT & DPKG (Debian / Ubuntu)',
      'DNF, YUM & RPM (Fedora / RHEL)',
      'Pacman (Arch) & Zypper (openSUSE)',
      'Update vs Upgrade & Package Verification',
    ],
    lessons: [
      {
        id: 'm08-l01',
        moduleId: 'mod-08',
        order: 1,
        title: 'How Linux Package Managers Install, Resolve, and Verify Software',
        durationMinutes: 12,
        difficulty: 'Beginner',
        definition:
          'A package manager downloads cryptographically signed software archives from trusted repositories, automatically resolves shared library dependencies, and tracks every installed file.',
        whyItExists:
          'Downloading random installers from websites creates security risks and dependency conflicts ("DLL hell"). Package managers verify signatures and keep the entire OS patched in one command.',
        whyItMatters:
          'Installing web servers, compilers, or security updates cleanly relies on understanding update vs upgrade and dependency resolution.',
        howItWorks:
          'Low-level tools (dpkg, rpm) unpack single files without fetching dependencies. High-level managers (apt, dnf, pacman, zypper) read repository indexes, compute dependency graphs, verify GPG keys, and invoke the low-level unpacker.',
        detailedExplanation: [
          'APT (Ubuntu/Debian): Uses .deb packages via dpkg. Run apt update to refresh the package index, apt install <pkg> to install, and apt upgrade to patch installed software.',
          'DNF / YUM (Fedora/RHEL): Uses .rpm packages via rpm. Commands mirror APT: dnf check-update, dnf install <pkg>, dnf upgrade.',
          'Pacman (Arch) & Zypper (openSUSE): Pacman uses concise flags (pacman -Syu updates the system, pacman -S installs). Zypper uses zypper refresh and zypper install.',
          'update vs upgrade: In APT, "apt update" ONLY refreshes the catalog of available versions; "apt upgrade" actually installs the newer software.',
        ],
        diagram: 'package-workflow',
        diagramCaption: 'Repository index refresh, GPG verification, dependency resolution, and installation flow.',
        syntax: 'sudo apt update && sudo apt install <package>',
        flags: [
          { flag: 'apt update', description: 'Download fresh package metadata from configured repositories' },
          { flag: 'apt install', description: 'Resolve dependencies and install requested packages' },
          { flag: 'apt remove / purge', description: 'Remove binaries (purge also removes system config files)' },
        ],
        examples: [
          {
            command: 'sudo apt update && sudo apt install htop',
            output:
              'Hit:1 http://archive.ubuntu.com/ubuntu noble InRelease\nReading package lists... Done\nThe following NEW packages will be installed:\n  htop\nSetting up htop (3.3.0-4) ...',
            lineExplanations: [
              'apt update refreshes available versions from repositories',
              'apt install htop resolves dependencies and sets up htop',
            ],
          },
        ],
        realWorldUseCases: [
          'Patching production servers reliably with apt update && apt upgrade',
          'Building minimal Docker images with apt-get install --no-install-recommends',
        ],
        commonMistakes: [
          'Running apt install right after booting a fresh VM without running apt update first',
          'Using dpkg -i on a package and wondering why missing dependencies fail',
        ],
        bestPractices: [
          'Always refresh indexes (apt update) before installing packages',
          'Test dependency trees interactively inside the Package Manager Simulator',
        ],
        relatedConcepts: ['Linux Distributions', 'Security Updates', 'Troubleshooting Broken Dependencies'],
        recommendedSimulator: 'packages',
        practice: {
          instruction: 'Update the package list and install the htop package in the terminal.',
          hint: 'Run sudo apt update && sudo apt install htop',
          starterCommand: 'sudo apt update && sudo apt install htop',
          validationType: 'output-contains',
          expectedPattern: 'Setting up htop',
          xpReward: 45,
        },
        quiz: [
          {
            id: 'm08-l01-q1',
            type: 'multiple-choice',
            prompt: 'What does running "sudo apt update" do?',
            options: [
              'Refreshes the local index of available package versions from repositories',
              'Upgrades the Linux kernel immediately',
              'Deletes unused packages',
              'Reboots systemd services',
            ],
            correctAnswer: 'Refreshes the local index of available package versions from repositories',
            explanation: 'apt update updates the catalog; apt upgrade actually installs the newer versions.',
          },
        ],
        summary: [
          'High-level package managers (apt, dnf, pacman, zypper) verify signatures and resolve dependencies.',
          'apt update fetches metadata; apt upgrade installs updates.',
        ],
      },
    ],
  },
];
