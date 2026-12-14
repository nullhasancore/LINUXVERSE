import { Module } from '../../types/linux';

export const MODULES_PART_3: Module[] = [
  {
    id: 'mod-09',
    number: '09',
    title: 'Linux Networking',
    subtitle: 'IP, CIDR, DNS, ports, TCP/UDP, routing tables, ip, ping, ss, dig, and curl',
    level: 'Intermediate',
    estimatedHours: 2.5,
    topicsCovered: [
      'IPv4, IPv6, MAC Addresses, Subnets & CIDR',
      'DNS, DHCP, Gateway & Routing Tables',
      'Ports, TCP, UDP, ICMP, HTTP, HTTPS, SSH',
      'ip, ping, traceroute, ss, netstat, dig, curl, scp, nc',
    ],
    lessons: [
      {
        id: 'm09-l01',
        moduleId: 'mod-09',
        order: 1,
        title: 'IP Addressing, Subnets, DNS, Ports, and Diagnostic Tools',
        durationMinutes: 16,
        difficulty: 'Intermediate',
        definition:
          'Linux networking connects interfaces (eth0, lo) to local subnets and the internet using IP addresses, routing gateways, DNS name resolution, and TCP/UDP ports.',
        whyItExists:
          'Modern servers exist to communicate—serving APIs, querying databases, and authenticating remote administrators over SSH.',
        whyItMatters:
          'Whether a site is unreachable due to a closed port, wrong gateway, or broken DNS record, systematic CLI checks pinpoint the layer in seconds.',
        howItWorks:
          'Applications bind to TCP/UDP ports (22 for SSH, 80 for HTTP, 443 for HTTPS). Packets leaving the local subnet travel through the default gateway listed in the routing table.',
        detailedExplanation: [
          'Interfaces & Addresses: lo (127.0.0.1) is the internal loopback interface for local testing. eth0/ens5 holds your LAN/cloud IP (e.g., 10.0.2.15/24 where /24 means 256 addresses in the subnet).',
          'DNS Resolution: Translates hostnames like example.com into IP addresses using /etc/hosts first, then nameservers configured in /etc/resolv.conf or systemd-resolved.',
          'TCP vs UDP: TCP guarantees ordered, acknowledged delivery (SSH, HTTP, Postgres). UDP sends fast connectionless datagrams (DNS queries, video streaming).',
          'Diagnostic Toolkit: ip addr inspects IPs; ip route inspects the default gateway; ping tests ICMP reachability; dig queries DNS; ss -tulnp lists listening sockets; curl tests HTTP endpoints.',
        ],
        diagram: 'network-dns-tcp',
        diagramCaption: 'Packet flow from DNS resolution through local gateway to destination TCP port.',
        syntax: 'ip addr  |  ip route  |  ss -tulnp  |  dig <domain>',
        flags: [
          { flag: 'ip addr', description: 'Display network interfaces and assigned IPv4/IPv6 addresses' },
          { flag: 'ss -tulnp', description: 'List listening TCP/UDP ports with owning processes' },
          { flag: 'dig +short', description: 'Resolve domain names quickly to IP records' },
        ],
        examples: [
          {
            command: 'ss',
            output:
              'Netid  State   Recv-Q  Send-Q   Local Address:Port    Peer Address:Port\ntcp    LISTEN  0       128      0.0.0.0:22            0.0.0.0:*        users:(("sshd",pid=842))\ntcp    LISTEN  0       511      0.0.0.0:80            0.0.0.0:*        users:(("nginx",pid=1024))',
            lineExplanations: [
              '0.0.0.0:22 means sshd is listening for SSH connections on all network interfaces',
              '0.0.0.0:80 means nginx is accepting HTTP web traffic on port 80',
            ],
          },
        ],
        realWorldUseCases: [
          'Checking ss to confirm whether Nginx or PostgreSQL is actually listening on the expected port',
          'Separating DNS failure (dig fails) from routing failure (ping 8.8.8.8 fails)',
        ],
        commonMistakes: [
          'Assuming "the network is down" without testing raw IP ping vs DNS name resolution separately',
          'Binding a database to 0.0.0.0 publicly instead of 127.0.0.1 or a private subnet',
        ],
        bestPractices: [
          'Debug bottom-up: ip addr -> ping gateway -> ping 8.8.8.8 -> dig domain -> curl URL',
          'Explore packet hops and DNS lookups inside the Networking Playground simulator',
        ],
        relatedConcepts: ['Firewalls (UFW/nftables)', 'SSH Hardening', 'DNS Troubleshooting'],
        recommendedSimulator: 'networking',
        practice: {
          instruction: 'Inspect your network interface IP and listening ports using ip addr and ss.',
          hint: 'Run ip addr && ss',
          starterCommand: 'ip addr && ss',
          validationType: 'command-match',
          expectedPattern: '^(ip\\s+a|ss)',
          xpReward: 50,
        },
        quiz: [
          {
            id: 'm09-l01-q1',
            type: 'multiple-choice',
            prompt: 'If "ping 8.8.8.8" succeeds, but "ping example.com" fails, which layer is most likely broken?',
            options: ['DNS resolution', 'Physical network cable', 'Loopback interface', 'CPU scheduler'],
            correctAnswer: 'DNS resolution',
            explanation: 'Reaching 8.8.8.8 proves IP routing works; failing only on domain names points directly to DNS.',
          },
        ],
        summary: [
          'Use ip addr and ip route to check interfaces and default gateways.',
          'Use ss to inspect open listening TCP/UDP ports.',
          'Use dig and ping to isolate DNS issues from raw IP connectivity.',
        ],
      },
    ],
  },
  {
    id: 'mod-10',
    number: '10',
    title: 'Bash Shell and Scripting',
    subtitle: 'Shebangs, variables, conditionals, loops, exit codes, functions, and cron jobs',
    level: 'Intermediate',
    estimatedHours: 2.5,
    topicsCovered: [
      'Shebang (#!/bin/bash) & Script Permissions',
      'Variables, Environment Variables & Positional Arguments ($1, $@)',
      'Exit Codes ($?) & Operators',
      'If / Elif / Else & Case Statements',
      'For, While & Until Loops',
      'Functions, Arrays, Command Substitution & Cron Jobs',
    ],
    lessons: [
      {
        id: 'm10-l01',
        moduleId: 'mod-10',
        order: 1,
        title: 'Writing Reliable Bash Scripts: Variables, Conditionals, and Loops',
        durationMinutes: 16,
        difficulty: 'Intermediate',
        definition:
          'Bash scripting automates repetitive command sequences into reusable, logic-driven programs with variables, exit codes, conditionals, and loops.',
        whyItExists:
          'Manual server administration does not scale. A 15-line Bash script can back up databases, rotate logs, and verify service health reliably every night.',
        whyItMatters:
          'Reading and writing Bash scripts is essential for CI/CD pipelines, Docker entrypoints, systemd wrappers, and cron automation.',
        howItWorks:
          'Line 1 starts with #!/bin/bash (the shebang), telling the kernel which interpreter executes the file. Every command returns an exit code ($?): 0 means success; non-zero means failure.',
        detailedExplanation: [
          'Variables: Assign with NAME="value" (no spaces around =!). Read with "$NAME" in double quotes to preserve spaces.',
          'Positional Arguments & Exit Codes: $1, $2 hold script arguments; $# holds count; $? holds the exit status of the previous command (0 = success).',
          'Conditionals: if [ -f "/etc/hosts" ]; then ... fi tests file existence, numeric comparisons (-eq, -gt, -lt), or strings (=, !=). Note the spaces inside [ ... ] are mandatory!',
          'Loops: for item in 1 2 3; do echo "$item"; done iterates cleanly over lists or command outputs $(ls).',
          'Automation with Cron: crontab -e schedules scripts by minute, hour, day, month, weekday (e.g., 0 2 * * * /home/student/backup.sh runs daily at 02:00).',
        ],
        diagram: 'bash-execution',
        diagramCaption: 'Bash script execution flow: Shebang -> Variable Expansion -> Conditional Branch -> Exit Code.',
        syntax: '#!/bin/bash\nVAR="value"\nif [ -f "$VAR" ]; then echo "found"; fi',
        flags: [
          { flag: 'set -e', description: 'Exit script immediately if any command returns a non-zero status' },
          { flag: 'chmod +x', description: 'Mark script executable before running ./script.sh' },
        ],
        examples: [
          {
            command: 'bash Projects/hello.sh',
            output: 'Hello, Linux Learner!\nStep 1 complete\nStep 2 complete\nStep 3 complete',
            lineExplanations: [
              'bash reads Projects/hello.sh line by line',
              'Expands $NAME and runs the for loop across 1, 2, and 3',
            ],
          },
        ],
        realWorldUseCases: [
          'Automating nightly log cleanup and archive backups via cron',
          'Writing CI/CD build and healthcheck scripts',
        ],
        commonMistakes: [
          'Putting spaces around = in variable assignment (NAME = "bob" breaks in Bash)',
          'Omitting spaces inside square brackets ([ "$a" = "$b" ] requires spaces around brackets)',
        ],
        bestPractices: [
          'Quote variable expansions ("$FILE") so filenames with spaces never split unexpectedly',
          'Test scripts interactively inside the Bash Scripting Playground before scheduling them in cron',
        ],
        relatedConcepts: ['Pipes & Redirection', 'Permissions (+x)', 'systemd Timers'],
        recommendedSimulator: 'bash',
        practice: {
          instruction: 'Execute the existing script Projects/hello.sh using bash.',
          hint: 'Run bash Projects/hello.sh or ./Projects/hello.sh',
          starterCommand: 'bash Projects/hello.sh',
          validationType: 'output-contains',
          expectedPattern: 'Step 3 complete',
          xpReward: 50,
        },
        quiz: [
          {
            id: 'm10-l01-q1',
            type: 'multiple-choice',
            prompt: 'In Bash, what does exit code 0 ($? = 0) indicate?',
            options: [
              'The previous command completed successfully with no errors',
              'The previous command failed',
              'The script has zero variables',
              'Standard output was redirected to /dev/null',
            ],
            correctAnswer: 'The previous command completed successfully with no errors',
            explanation: 'In Unix/Linux conventions, exit status 0 means success; 1–255 indicate specific error conditions.',
          },
        ],
        summary: [
          'Start scripts with #!/bin/bash and grant +x permission.',
          'Never place spaces around = when assigning Bash variables.',
          'Use $? to inspect command success (0) vs error (non-zero).',
        ],
      },
    ],
  },
  {
    id: 'mod-11',
    number: '11',
    title: 'Linux Redirection and Pipes',
    subtitle: 'stdin (0), stdout (1), stderr (2), >, >>, 2>, |, /dev/null, &&, and ||',
    level: 'Intermediate',
    estimatedHours: 1.5,
    topicsCovered: [
      'Standard Streams: stdin (0), stdout (1), stderr (2)',
      'Output Redirection (> and >>) & Input Redirection (<)',
      'Pipes (|) & Command Composition',
      'Chaining Operators (&&, ||, ;)',
      '/dev/null, Here Documents & Here Strings',
    ],
    lessons: [
      {
        id: 'm11-l01',
        moduleId: 'mod-11',
        order: 1,
        title: 'Standard Streams, Pipes, Redirection, and Command Chaining',
        durationMinutes: 14,
        difficulty: 'Intermediate',
        definition:
          'Every Linux process opens three standard data channels: standard input (fd 0), standard output (fd 1), and standard error (fd 2), which can be redirected to files or piped into other commands.',
        whyItExists:
          'The UNIX philosophy builds small, single-purpose tools. Pipes connect them into custom data pipelines without temporary files.',
        whyItMatters:
          'Separating normal output (stdout) from error messages (stderr) ensures automated pipelines do not corrupt output files with error warnings.',
        howItWorks:
          'The shell wires file descriptor 1 of Command A directly into file descriptor 0 of Command B when you use |, or points fd 1/2 to a disk file when you use > or 2>.',
        detailedExplanation: [
          'File Descriptors: 0 = stdin (keyboard/input), 1 = stdout (normal results), 2 = stderr (error diagnostics).',
          'Redirection: > overwrites a target file; >> appends without erasing; 2>/dev/null discards noisy errors into the kernel bit-bucket (/dev/null).',
          'Pipes (|): Streams stdout of the left command into stdin of the right command (e.g., cat access.log | grep 404 | wc -l).',
          'Command Chaining: A && B runs B only if A succeeded (exit 0); A || B runs B only if A failed; A ; B runs B unconditionally.',
        ],
        diagram: 'pipes-redirection',
        diagramCaption: 'Data flow across file descriptors 0 (stdin), 1 (stdout), and 2 (stderr) through a pipe.',
        syntax: 'cmd1 | cmd2 > output.txt 2>/dev/null',
        flags: [
          { flag: '>', description: 'Redirect stdout and overwrite destination file' },
          { flag: '>>', description: 'Redirect stdout and append to destination file' },
          { flag: '|', description: 'Pipe stdout of left command to stdin of right command' },
        ],
        examples: [
          {
            command: 'grep "404" /var/log/nginx/access.log | wc -l',
            output: '2',
            lineExplanations: [
              'grep filters only lines containing HTTP 404 from Nginx access logs',
              'wc -l receives those matching lines via pipe and counts 2 requests',
            ],
          },
        ],
        realWorldUseCases: [
          'Building one-line incident reports from logs using grep | sort | uniq -c',
          'Running apt update && apt upgrade so upgrade skips if update failed',
        ],
        commonMistakes: [
          'Using > instead of >> when adding a line to a config file, accidentally wiping the whole file!',
          'Using > file.txt < file.txt on the same file, truncating it before reading',
        ],
        bestPractices: [
          'Use && for dependent build/deployment steps',
          'Visualize stdout vs stderr routing inside the Pipes & Redirection Lab',
        ],
        relatedConcepts: ['Text Processing', 'Bash Scripting', 'Cron Logging'],
        recommendedSimulator: 'pipes',
        practice: {
          instruction: 'Count how many lines in /var/log/nginx/access.log contain "404" using a pipe to wc -l.',
          hint: 'Run grep "404" /var/log/nginx/access.log | wc -l',
          starterCommand: 'grep "404" /var/log/nginx/access.log | wc -l',
          validationType: 'output-contains',
          expectedPattern: '2',
          xpReward: 50,
        },
        quiz: [
          {
            id: 'm11-l01-q1',
            type: 'multiple-choice',
            prompt: 'Which operator appends command output to an existing file without overwriting its previous contents?',
            options: ['>>', '>', '|', '&&'],
            correctAnswer: '>>',
            explanation: 'Double greater-than (>>) appends to the end of a file, whereas single > truncates and overwrites.',
          },
        ],
        summary: [
          '0 = stdin, 1 = stdout, 2 = stderr.',
          '> overwrites, >> appends, | chains command outputs, && runs on success.',
        ],
      },
    ],
  },
  {
    id: 'mod-12',
    number: '12',
    title: 'Linux Services and System Administration',
    subtitle: 'BIOS/UEFI, GRUB, kernel init, systemd, systemctl, journalctl, cron, and daemons',
    level: 'Intermediate',
    estimatedHours: 2,
    topicsCovered: [
      'Boot Sequence (UEFI, GRUB, Kernel, Initramfs, systemd)',
      'systemd Units, Daemons & Targets',
      'systemctl (start, stop, restart, enable, status)',
      'journalctl & /var/log Investigation',
      'cron, at & systemd Timers',
    ],
    lessons: [
      {
        id: 'm12-l01',
        moduleId: 'mod-12',
        order: 1,
        title: 'Linux Boot Sequence, systemd, and Service Management',
        durationMinutes: 15,
        difficulty: 'Intermediate',
        definition:
          'systemd is the modern initialization system and service manager (PID 1) responsible for booting Linux, supervising background daemons, and recording structured logs via journald.',
        whyItExists:
          'Background servers like SSH, Nginx, and PostgreSQL must start automatically in the right dependency order, restart if they crash, and log failures consistently.',
        whyItMatters:
          'Every production service administration task—restarting a web server, enabling SSH on boot, reading startup crashes—uses systemctl and journalctl.',
        howItWorks:
          'Power on -> BIOS/UEFI initializes hardware -> GRUB loads the kernel + initramfs -> Kernel mounts root filesystem and starts systemd (PID 1) -> systemd activates multi-user.target services in parallel.',
        detailedExplanation: [
          'Boot Chain: Firmware -> Bootloader (GRUB2 in /boot/grub/grub.cfg) -> Linux Kernel (vmlinuz) + Initramfs (temporary root drivers) -> systemd (PID 1) -> Login Prompt.',
          'start vs enable: systemctl start nginx launches it right now; systemctl enable nginx configures it to start automatically on future reboots. Use enable --now for both.',
          'Daemons & Units: Background services end in .service (defined in /lib/systemd/system or /etc/systemd/system). Targets group units like runlevels (multi-user.target for server CLI, graphical.target for desktop).',
          'Logs & Scheduling: journalctl -u nginx inspects service logs; rsyslog writes classic text logs to /var/log; cron and systemd timers schedule recurring tasks.',
        ],
        diagram: 'boot-systemd',
        diagramCaption: '7-stage Linux boot sequence from UEFI firmware through GRUB, Kernel, Initramfs, and systemd.',
        syntax: 'systemctl [status|start|stop|restart|enable] <service>',
        flags: [
          { flag: 'systemctl status', description: 'Show active state, PID, and recent journal entries' },
          { flag: 'systemctl enable --now', description: 'Enable boot autostart and start immediately' },
          { flag: 'journalctl -u <svc>', description: 'Filter binary system journal by specific service unit' },
        ],
        examples: [
          {
            command: 'systemctl status nginx',
            output:
              '● nginx.service - A high performance web server\n   Loaded: loaded (/lib/systemd/system/nginx.service; enabled)\n   Active: active (running)',
            lineExplanations: [
              'Loaded shows unit path and whether boot autostart is enabled',
              'Active confirms the daemon is currently running cleanly',
            ],
          },
        ],
        realWorldUseCases: [
          'Reloading or restarting nginx after editing configuration files',
          'Diagnosing why a service failed to start using systemctl status and journalctl',
        ],
        commonMistakes: [
          'Running systemctl start docker and forgetting systemctl enable docker, causing an outage after reboot',
          'Modifying unit files under /lib/systemd/system instead of /etc/systemd/system (package updates overwrite /lib)',
        ],
        bestPractices: [
          'Step through the animated Linux Boot Process Visualizer to cement the 7 stages',
          'Always verify configuration syntax (e.g., nginx -t) before restarting live services',
        ],
        relatedConcepts: ['Process Management', 'Boot Troubleshooting', 'Cron Automation'],
        recommendedSimulator: 'boot',
        practice: {
          instruction: 'Check the status of the nginx service and start the docker service using systemctl.',
          hint: 'Run systemctl status nginx && systemctl start docker',
          starterCommand: 'systemctl status nginx && systemctl start docker',
          validationType: 'command-match',
          expectedPattern: 'systemctl\\s+(status|start|list-units)',
          xpReward: 50,
        },
        quiz: [
          {
            id: 'm12-l01-q1',
            type: 'multiple-choice',
            prompt: 'What is the difference between "systemctl start nginx" and "systemctl enable nginx"?',
            options: [
              'start runs the service immediately; enable configures it to launch automatically on boot',
              'start installs nginx; enable removes it',
              'enable starts nginx now; start schedules it via cron',
              'They are exact aliases',
            ],
            correctAnswer: 'start runs the service immediately; enable configures it to launch automatically on boot',
            explanation: 'start affects the current runtime state; enable creates symlinks for future system boots.',
          },
        ],
        summary: [
          'Boot passes control: Firmware -> GRUB -> Kernel + Initramfs -> systemd (PID 1).',
          'Use systemctl status/start/restart/enable to manage services.',
        ],
      },
    ],
  },
];
