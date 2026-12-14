import { CommandReferenceItem } from '../types/linux';

export const COMMAND_REFERENCE: CommandReferenceItem[] = [
  {
    name: 'pwd',
    category: 'Navigation',
    summary: 'Print the absolute path of your current working directory.',
    syntax: 'pwd',
    options: [
      { flag: '-P', description: 'Resolve any symbolic links to show the true physical path' },
    ],
    examples: [
      {
        command: 'pwd',
        output: '/home/student',
        lineExplanations: ['Displays your exact current location starting from root /.'],
      },
    ],
    related: ['cd', 'ls', 'tree'],
    exercisePrompt: 'Check your current directory inside the terminal.',
    exerciseHint: 'Type pwd and press Enter.',
  },
  {
    name: 'ls',
    category: 'Navigation',
    summary: 'List files and directories inside the current or specified directory.',
    syntax: 'ls [OPTIONS] [PATH]',
    options: [
      { flag: '-l', description: 'Long listing showing permissions, owner, group, size, and modified time' },
      { flag: '-a', description: 'Include hidden files starting with a dot (.)' },
      { flag: '-h', description: 'Show human-readable file sizes (K, M, G) alongside -l' },
    ],
    examples: [
      {
        command: 'ls -la',
        output: 'drwxr-xr-x 2 student student 4096 Dec 12 09:00 .\n-rw-r--r-- 1 student student  220 Dec 12 09:00 .bashrc\n-rw-r--r-- 1 student student  192 Dec 12 10:15 notes.txt',
        lineExplanations: [
          'First column shows file type (d or -) and permissions',
          '.bashrc appears because -a includes hidden dotfiles',
        ],
      },
    ],
    related: ['tree', 'cd', 'stat', 'find'],
    exercisePrompt: 'List all files including hidden ones in long format inside /home/student.',
    exerciseHint: 'Run ls -la',
  },
  {
    name: 'cd',
    category: 'Navigation',
    summary: 'Change the current working directory.',
    syntax: 'cd [DIRECTORY]',
    options: [
      { flag: '~', description: 'Jump directly back to your home directory (/home/student)' },
      { flag: '..', description: 'Move up one level to the parent directory' },
    ],
    examples: [
      {
        command: 'cd /var/log && pwd',
        output: '/var/log',
        lineExplanations: ['Moves directly to /var/log using an absolute path, then prints location.'],
      },
    ],
    related: ['pwd', 'ls'],
    exercisePrompt: 'Navigate to /etc and verify with pwd.',
    exerciseHint: 'Run cd /etc && pwd',
  },
  {
    name: 'tree',
    category: 'Navigation',
    summary: 'Display directories and files in a visual indented tree.',
    syntax: 'tree [PATH]',
    options: [
      { flag: '-L level', description: 'Limit tree depth to a specified number of directory levels' },
    ],
    examples: [
      {
        command: 'tree Projects',
        output: 'Projects\n├── deploy.conf\n└── hello.sh\n\n0 directories, 2 files',
        lineExplanations: ['Draws branch connectors for every child file and folder.'],
      },
    ],
    related: ['ls', 'find'],
    exercisePrompt: 'Visualize the directory tree inside your home folder.',
    exerciseHint: 'Run tree ~',
  },
  {
    name: 'find',
    category: 'Navigation',
    summary: 'Recursively search directory trees for files matching names or types.',
    syntax: 'find <path> [-type f|d] [-name pattern]',
    options: [
      { flag: '-name', description: 'Match filenames using wildcard patterns such as "*.log"' },
      { flag: '-type f / d', description: 'Filter strictly for regular files (f) or directories (d)' },
    ],
    examples: [
      {
        command: 'find /var/log -name "*.log"',
        output: '/var/log/syslog\n/var/log/auth.log\n/var/log/nginx/access.log',
        lineExplanations: ['Recursively walks /var/log and prints every matching .log file path.'],
      },
    ],
    related: ['ls', 'grep', 'tree'],
    exercisePrompt: 'Find all .txt files inside /home/student.',
    exerciseHint: 'Run find ~ -name "*.txt"',
  },
  {
    name: 'mkdir',
    category: 'File Operations',
    summary: 'Create one or more new directories.',
    syntax: 'mkdir [-p] <directory...>',
    options: [
      { flag: '-p', description: 'Create parent directories automatically if they do not exist' },
    ],
    examples: [
      {
        command: 'mkdir -p backups/2026/dec',
        output: '',
        lineExplanations: ['Creates backups, 2026, and dec cleanly in a single command.'],
      },
    ],
    related: ['rmdir', 'touch', 'rm'],
    exercisePrompt: 'Create a nested folder path alpha/beta in your home directory.',
    exerciseHint: 'Run mkdir -p alpha/beta',
  },
  {
    name: 'touch',
    category: 'File Operations',
    summary: 'Create an empty file or update an existing file timestamp.',
    syntax: 'touch <file...>',
    options: [],
    examples: [
      {
        command: 'touch app.log',
        output: '',
        lineExplanations: ['Creates an empty 0-byte file named app.log if it does not exist.'],
      },
    ],
    related: ['mkdir', 'echo', 'stat'],
    exercisePrompt: 'Create an empty file called practice.txt.',
    exerciseHint: 'Run touch practice.txt',
  },
  {
    name: 'cp',
    category: 'File Operations',
    summary: 'Copy files or entire directory trees to a new location.',
    syntax: 'cp [-r] <source> <destination>',
    options: [
      { flag: '-r', description: 'Copy directories and all nested contents recursively' },
    ],
    examples: [
      {
        command: 'cp notes.txt notes-backup.txt',
        output: '',
        lineExplanations: ['Duplicates notes.txt into notes-backup.txt while keeping the original intact.'],
      },
    ],
    related: ['mv', 'rm', 'ln'],
    exercisePrompt: 'Copy welcome.txt to welcome-copy.txt.',
    exerciseHint: 'Run cp welcome.txt welcome-copy.txt',
  },
  {
    name: 'mv',
    category: 'File Operations',
    summary: 'Move or rename files and directories.',
    syntax: 'mv <source> <destination>',
    options: [
      { flag: '-i', description: 'Prompt before overwriting an existing destination file' },
    ],
    examples: [
      {
        command: 'mv draft.txt final.txt',
        output: '',
        lineExplanations: ['Renames draft.txt to final.txt in the current directory.'],
      },
    ],
    related: ['cp', 'rm'],
    exercisePrompt: 'Create temp.txt and rename it to archive.txt.',
    exerciseHint: 'Run touch temp.txt && mv temp.txt archive.txt',
  },
  {
    name: 'rm',
    category: 'File Operations',
    summary: 'Permanently remove files or directories.',
    syntax: 'rm [-r] [-f] <target...>',
    options: [
      { flag: '-r', description: 'Recursively remove directories and everything inside them' },
      { flag: '-f', description: 'Force removal without prompts and ignore nonexistent targets' },
    ],
    safetyWarning: 'rm deletes directly without a Trash bin. Double-check paths before running rm -rf.',
    examples: [
      {
        command: 'rm old-file.txt',
        output: '',
        lineExplanations: ['Unlinks old-file.txt permanently from the directory.'],
      },
    ],
    related: ['rmdir', 'mv'],
    exercisePrompt: 'Create scratch.txt and remove it cleanly with rm.',
    exerciseHint: 'Run touch scratch.txt && rm scratch.txt',
  },
  {
    name: 'cat',
    category: 'Reading Files',
    summary: 'Read and print file contents or concatenate multiple files to stdout.',
    syntax: 'cat [-n] <file...>',
    options: [
      { flag: '-n', description: 'Prefix every output line with its line number' },
    ],
    examples: [
      {
        command: 'cat -n /etc/hostname',
        output: '     1  linuxverse',
        lineExplanations: ['Reads /etc/hostname and displays line 1 numbered.'],
      },
    ],
    related: ['head', 'tail', 'less', 'nl'],
    exercisePrompt: 'Display the contents of /etc/os-release with line numbers.',
    exerciseHint: 'Run cat -n /etc/os-release',
  },
  {
    name: 'head',
    category: 'Reading Files',
    summary: 'Display the first N lines of a file or stream (default 10).',
    syntax: 'head [-n N] <file>',
    options: [
      { flag: '-n N', description: 'Specify exact number of top lines to output' },
    ],
    examples: [
      {
        command: 'head -n 2 /etc/passwd',
        output: 'root:x:0:0:root:/root:/bin/bash\ndaemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin',
        lineExplanations: ['Prints only the first 2 lines of /etc/passwd.'],
      },
    ],
    related: ['tail', 'cat', 'wc'],
    exercisePrompt: 'Show only the first 3 lines of /var/log/syslog.',
    exerciseHint: 'Run head -n 3 /var/log/syslog',
  },
  {
    name: 'tail',
    category: 'Reading Files',
    summary: 'Display the last N lines of a file—essential for checking recent logs.',
    syntax: 'tail [-n N] <file>',
    options: [
      { flag: '-n N', description: 'Print the last N lines' },
      { flag: '-f', description: 'Follow live appended log lines in real time on Linux hosts' },
    ],
    examples: [
      {
        command: 'tail -n 2 /var/log/syslog',
        output: 'Dec 12 09:05:15 linuxverse app[1420]: INFO connection established.\nDec 12 09:12:00 linuxverse cron[910]: (root) CMD (run-parts /etc/cron.hourly)',
        lineExplanations: ['Shows the two newest log lines at the end of syslog.'],
      },
    ],
    related: ['head', 'grep', 'journalctl'],
    exercisePrompt: 'Print the last 2 lines of /var/log/auth.log.',
    exerciseHint: 'Run tail -n 2 /var/log/auth.log',
  },
  {
    name: 'wc',
    category: 'Reading Files',
    summary: 'Count lines, words, and bytes in files or piped input.',
    syntax: 'wc [-l] [-w] [-c] [file]',
    options: [
      { flag: '-l', description: 'Print only the line count' },
      { flag: '-w', description: 'Print only the word count' },
      { flag: '-c', description: 'Print only the byte count' },
    ],
    examples: [
      {
        command: 'wc -l /etc/passwd',
        output: '5 /etc/passwd',
        lineExplanations: ['Reports 5 user account lines in /etc/passwd.'],
      },
    ],
    related: ['cat', 'grep', 'sort'],
    exercisePrompt: 'Count the lines in /var/log/nginx/access.log.',
    exerciseHint: 'Run wc -l /var/log/nginx/access.log',
  },
  {
    name: 'grep',
    category: 'Text Processing',
    summary: 'Search files or piped output for lines matching a text or regex pattern.',
    syntax: 'grep [OPTIONS] <pattern> [file...]',
    options: [
      { flag: '-i', description: 'Case-insensitive matching' },
      { flag: '-n', description: 'Show matching line numbers' },
      { flag: '-v', description: 'Invert match (show lines NOT matching pattern)' },
      { flag: '-c', description: 'Count matching lines instead of printing them' },
    ],
    examples: [
      {
        command: 'grep -i "error" /var/log/syslog',
        output: 'Dec 12 09:05:11 linuxverse app[1420]: ERROR database connection timeout on 10.0.1.20:5432',
        lineExplanations: ['Filters syslog down to lines containing "error" regardless of case.'],
      },
    ],
    related: ['sed', 'awk', 'find'],
    exercisePrompt: 'Search /var/log/auth.log for "Failed".',
    exerciseHint: 'Run grep "Failed" /var/log/auth.log',
  },
  {
    name: 'sort',
    category: 'Text Processing',
    summary: 'Sort lines of text alphabetically, numerically, or in reverse.',
    syntax: 'sort [-r] [-n] [-u] [file]',
    options: [
      { flag: '-r', description: 'Reverse sort order' },
      { flag: '-n', description: 'Sort numerically instead of lexicographically' },
      { flag: '-u', description: 'Remove duplicate lines while sorting' },
    ],
    examples: [
      {
        command: 'cut -d "," -f 1 Documents/servers.csv | sort',
        output: 'cache-01\ndb-01\nhost\nweb-01',
        lineExplanations: ['Extracts column 1 from CSV and sorts names alphabetically.'],
      },
    ],
    related: ['uniq', 'cut', 'awk'],
    exercisePrompt: 'Sort lines in notes.txt alphabetically.',
    exerciseHint: 'Run sort notes.txt',
  },
  {
    name: 'sed',
    category: 'Text Processing',
    summary: 'Stream editor for automated text substitution and transformation.',
    syntax: "sed 's/old/new/g' [file]",
    options: [
      { flag: 's/a/b/g', description: 'Substitute all occurrences of "a" with "b" on every line' },
    ],
    examples: [
      {
        command: 'echo "staging server" | sed "s/staging/production/g"',
        output: 'production server',
        lineExplanations: ['Replaces staging with production inside the piped text stream.'],
      },
    ],
    related: ['awk', 'grep', 'tr'],
    exercisePrompt: 'Replace "INFO" with "NOTICE" in Downloads/sample-logs.txt output.',
    exerciseHint: 'Run sed "s/INFO/NOTICE/g" Downloads/sample-logs.txt',
  },
  {
    name: 'awk',
    category: 'Text Processing',
    summary: 'Pattern-scanning and column-extraction language for structured text.',
    syntax: "awk [-F delim] '{print $N}' [file]",
    options: [
      { flag: '-F delim', description: 'Set custom column delimiter (e.g., -F : for /etc/passwd)' },
    ],
    examples: [
      {
        command: 'awk -F : "{print $1}" /etc/passwd',
        output: 'root\ndaemon\nwww-data\nstudent\ndevops',
        lineExplanations: ['Splits /etc/passwd on ":" and prints column 1 (usernames).'],
      },
    ],
    related: ['cut', 'sed', 'grep'],
    exercisePrompt: 'Extract all usernames from /etc/passwd using awk.',
    exerciseHint: 'Run awk -F : "{print $1}" /etc/passwd',
  },
  {
    name: 'chmod',
    category: 'Users & Permissions',
    summary: 'Change file or directory permission bits using octal (755) or symbolic (+x) mode.',
    syntax: 'chmod <mode> <target>',
    options: [
      { flag: '755 / 644 / 600', description: 'Octal permission modes for Owner, Group, and Others' },
      { flag: '+x / -w', description: 'Symbolic additions or removals of r, w, x bits' },
    ],
    examples: [
      {
        command: 'chmod 755 Projects/hello.sh && ls -l Projects/hello.sh',
        output: '-rwxr-xr-x 1 student student 94 Dec 12 10:15 Projects/hello.sh',
        lineExplanations: ['Applies rwxr-xr-x permissions so hello.sh is executable.'],
      },
    ],
    related: ['chown', 'stat', 'ls'],
    exercisePrompt: 'Make a script file executable using chmod +x.',
    exerciseHint: 'Run touch run.sh && chmod +x run.sh && ls -l run.sh',
  },
  {
    name: 'chown',
    category: 'Users & Permissions',
    summary: 'Change the owning user and/or group of files or directories.',
    syntax: 'chown <user>[:<group>] <target>',
    options: [
      { flag: '-R', description: 'Recursively update ownership of a directory and all its contents' },
    ],
    examples: [
      {
        command: 'sudo chown www-data:www-data /srv/www/index.html',
        output: '',
        lineExplanations: ['Assigns file ownership to the web server account www-data.'],
      },
    ],
    related: ['chmod', 'id', 'groups'],
    exercisePrompt: 'Inspect current file owners with ls -l.',
    exerciseHint: 'Run ls -l',
  },
  {
    name: 'uname',
    category: 'System Info',
    summary: 'Print Linux kernel name, release version, hostname, and CPU architecture.',
    syntax: 'uname [-a | -r | -s]',
    options: [
      { flag: '-a', description: 'Print all kernel and machine information' },
      { flag: '-r', description: 'Print only the kernel release version' },
    ],
    examples: [
      {
        command: 'uname -a',
        output: 'Linux linuxverse 6.8.0-linuxverse #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux',
        lineExplanations: ['Confirms 64-bit Linux kernel 6.8.0 running on host linuxverse.'],
      },
    ],
    related: ['hostname', 'uptime', 'free'],
    exercisePrompt: 'Display only the kernel release string using uname -r.',
    exerciseHint: 'Run uname -r',
  },
  {
    name: 'df',
    category: 'Disks & Storage',
    summary: 'Report filesystem disk space usage across mounted partitions.',
    syntax: 'df [-h]',
    options: [
      { flag: '-h', description: 'Human-readable sizes in GB and MB' },
    ],
    examples: [
      {
        command: 'df -h',
        output: 'Filesystem      Size  Used Avail Use% Mounted on\n/dev/sda2        98G   24G   69G  26% /',
        lineExplanations: ['Shows root partition / is 26% full with 69G available.'],
      },
    ],
    related: ['du', 'lsblk'],
    exercisePrompt: 'Check free disk space in human-readable units.',
    exerciseHint: 'Run df -h',
  },
  {
    name: 'lsblk',
    category: 'Disks & Storage',
    summary: 'List block storage devices, partitions, and mount points in tree view.',
    syntax: 'lsblk',
    options: [
      { flag: '-f', description: 'Include filesystem types and UUIDs' },
    ],
    examples: [
      {
        command: 'lsblk',
        output: 'NAME   MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS\nsda      8:0    0  100G  0 disk \n└─sda2   8:2    0 99.5G  0 part /',
        lineExplanations: ['Displays disk sda and its root partition sda2 mounted at /.'],
      },
    ],
    related: ['df', 'du'],
    exercisePrompt: 'Inspect attached disks and partitions using lsblk.',
    exerciseHint: 'Run lsblk',
  },
  {
    name: 'ps',
    category: 'Processes',
    summary: 'Capture a snapshot of currently running processes and resource usage.',
    syntax: 'ps [aux]',
    options: [
      { flag: 'aux', description: 'Show all users processes with CPU%, MEM%, PID, and command' },
    ],
    examples: [
      {
        command: 'ps aux',
        output: 'USER         PID %CPU %MEM    TTY      STAT COMMAND\nroot           1  0.2  0.8    ?        S    /lib/systemd/systemd --system',
        lineExplanations: ['Shows PID, CPU%, memory%, state, and full command line.'],
      },
    ],
    related: ['kill', 'free', 'systemctl'],
    exercisePrompt: 'List all running processes with ps aux.',
    exerciseHint: 'Run ps aux',
  },
  {
    name: 'kill',
    category: 'Processes',
    summary: 'Send a signal (such as SIGTERM 15 or SIGKILL 9) to a process by PID.',
    syntax: 'kill [-9|-15] <PID>',
    options: [
      { flag: '-15', description: 'SIGTERM — polite shutdown request (default)' },
      { flag: '-9', description: 'SIGKILL — immediate kernel termination' },
    ],
    safetyWarning: 'Avoid kill -9 unless SIGTERM (-15) fails to stop an unresponsive process.',
    examples: [
      {
        command: 'kill -15 1420',
        output: 'Sent signal to process 1420',
        lineExplanations: ['Requests PID 1420 to shut down gracefully.'],
      },
    ],
    related: ['ps', 'systemctl'],
    exercisePrompt: 'Inspect PIDs with ps aux first so you see which processes are active.',
    exerciseHint: 'Run ps aux',
  },
  {
    name: 'free',
    category: 'Processes',
    summary: 'Display system RAM and swap memory usage.',
    syntax: 'free [-h]',
    options: [
      { flag: '-h', description: 'Show values in GiB / MiB instead of kilobytes' },
    ],
    examples: [
      {
        command: 'free -h',
        output: 'Mem: 7.8Gi total, 1.9Gi used, 4.6Gi free, 1.5Gi buff/cache, 5.9Gi available',
        lineExplanations: ['Focus on "available" (5.9Gi) to know how much RAM apps can immediately claim.'],
      },
    ],
    related: ['ps', 'df'],
    exercisePrompt: 'View available memory in human-readable units.',
    exerciseHint: 'Run free -h',
  },
  {
    name: 'apt',
    category: 'Packages',
    summary: 'High-level package manager for Debian and Ubuntu systems.',
    syntax: 'sudo apt <update | list | install | remove> [package]',
    options: [
      { flag: 'update', description: 'Refresh local repository package index' },
      { flag: 'install', description: 'Install a package and resolve dependencies' },
      { flag: 'list --installed', description: 'List currently installed packages' },
    ],
    examples: [
      {
        command: 'sudo apt install jq',
        output: 'The following NEW packages will be installed:\n  jq\nSetting up jq (1.7.1-3) ...',
        lineExplanations: ['Installs the jq JSON utility from the package repository.'],
      },
    ],
    related: ['systemctl'],
    exercisePrompt: 'List packages in the simulated APT repository.',
    exerciseHint: 'Run apt list',
  },
  {
    name: 'ip',
    category: 'Networking',
    summary: 'Inspect and configure network interfaces, IP addresses, and routing tables.',
    syntax: 'ip [addr | route]',
    options: [
      { flag: 'addr', description: 'Show IPv4/IPv6 addresses assigned to lo and eth0' },
      { flag: 'route', description: 'Display kernel routing table and default gateway' },
    ],
    examples: [
      {
        command: 'ip route',
        output: 'default via 10.0.2.2 dev eth0 proto dhcp src 10.0.2.15',
        lineExplanations: ['Shows outbound internet packets leave via gateway 10.0.2.2 on eth0.'],
      },
    ],
    related: ['ping', 'ss', 'dig'],
    exercisePrompt: 'Inspect interface IP addresses with ip addr.',
    exerciseHint: 'Run ip addr',
  },
  {
    name: 'ping',
    category: 'Networking',
    summary: 'Send ICMP echo packets to verify network reachability and round-trip latency.',
    syntax: 'ping <host_or_ip>',
    options: [
      { flag: '-c N', description: 'Stop automatically after sending N packets' },
    ],
    examples: [
      {
        command: 'ping 8.8.8.8',
        output: '64 bytes from 8.8.8.8: icmp_seq=1 ttl=57 time=12.4 ms',
        lineExplanations: ['Confirms IP connectivity and measures ~12ms latency.'],
      },
    ],
    related: ['ip', 'dig', 'curl'],
    exercisePrompt: 'Test connectivity to 8.8.8.8 with ping.',
    exerciseHint: 'Run ping 8.8.8.8',
  },
  {
    name: 'ss',
    category: 'Networking',
    summary: 'Inspect open network sockets and listening TCP/UDP ports.',
    syntax: 'ss [-tulnp]',
    options: [
      { flag: '-tulnp', description: 'Show TCP/UDP listening sockets with process names' },
    ],
    examples: [
      {
        command: 'ss',
        output: 'tcp LISTEN 0 128 0.0.0.0:22 0.0.0.0:* users:(("sshd",pid=842))',
        lineExplanations: ['Shows SSH daemon listening on port 22.'],
      },
    ],
    related: ['ip', 'curl', 'ps'],
    exercisePrompt: 'List active listening sockets on this machine.',
    exerciseHint: 'Run ss',
  },
  {
    name: 'dig',
    category: 'Networking',
    summary: 'Query DNS servers directly to inspect A, AAAA, MX, or TXT records.',
    syntax: 'dig <domain>',
    options: [
      { flag: '+short', description: 'Return only the resolved IP address concisely' },
    ],
    examples: [
      {
        command: 'dig example.com',
        output: 'example.com. 300 IN A 93.184.216.34',
        lineExplanations: ['Shows the authoritative DNS A record mapping example.com to 93.184.216.34.'],
      },
    ],
    related: ['ping', 'curl', 'ip'],
    exercisePrompt: 'Resolve linuxverse.edu using dig.',
    exerciseHint: 'Run dig linuxverse.edu',
  },
  {
    name: 'curl',
    category: 'Networking',
    summary: 'Transfer data over HTTP/HTTPS from the command line—essential for testing APIs.',
    syntax: 'curl [URL]',
    options: [
      { flag: '-I', description: 'Fetch HTTP response headers only' },
      { flag: '-s', description: 'Silent mode without progress meter' },
    ],
    examples: [
      {
        command: 'curl http://localhost',
        output: '<!doctype html><html><body><h1>200 OK from http://localhost</h1></body></html>',
        lineExplanations: ['Sends an HTTP GET request and prints the server response body.'],
      },
    ],
    related: ['dig', 'ss', 'ping'],
    exercisePrompt: 'Test a local web endpoint with curl http://localhost.',
    exerciseHint: 'Run curl http://localhost',
  },
  {
    name: 'systemctl',
    category: 'Services & Shell',
    summary: 'Control and inspect systemd services and system units.',
    syntax: 'systemctl <status|start|stop|restart|enable|list-units> [service]',
    options: [
      { flag: 'status', description: 'Show whether a service is active, loaded, and enabled' },
      { flag: 'enable', description: 'Start the service automatically at system boot' },
    ],
    examples: [
      {
        command: 'systemctl status ssh',
        output: '● ssh.service - OpenBSD Secure Shell server\n   Active: active (running)',
        lineExplanations: ['Confirms OpenSSH daemon is running cleanly.'],
      },
    ],
    related: ['ps', 'kill'],
    exercisePrompt: 'List all loaded systemd services.',
    exerciseHint: 'Run systemctl list-units',
  },
  {
    name: 'bash',
    category: 'Services & Shell',
    summary: 'Invoke the Bourne-Again SHell interpreter to run a shell script file.',
    syntax: 'bash <script.sh> [args...]',
    options: [
      { flag: '-x', description: 'Print each command before executing it for debugging' },
    ],
    examples: [
      {
        command: 'bash Projects/hello.sh',
        output: 'Hello, Linux Learner!\nStep 1 complete\nStep 2 complete\nStep 3 complete',
        lineExplanations: ['Executes the Bash script file inside a subshell.'],
      },
    ],
    related: ['chmod', 'echo', 'env'],
    exercisePrompt: 'Run the sample script in Projects/hello.sh.',
    exerciseHint: 'Run bash Projects/hello.sh',
  },
  {
    name: 'less',
    category: 'Reading Files',
    summary: 'View large text files interactively one page at a time without loading the entire file at once.',
    syntax: 'less <file>',
    options: [
      { flag: '-N', description: 'Display line numbers alongside file content' },
    ],
    examples: [
      {
        command: 'less /var/log/syslog',
        output: 'Dec 12 08:40:01 linuxverse systemd[1]: Started OpenSSH server daemon.\n...',
        lineExplanations: ['In real Linux terminals, press Space to page down, / to search, and q to quit.'],
      },
    ],
    related: ['cat', 'head', 'tail'],
    exercisePrompt: 'Preview /etc/os-release using less.',
    exerciseHint: 'Run less /etc/os-release',
  },
  {
    name: 'printf',
    category: 'Services & Shell',
    summary: 'Format and print text with explicit escape sequences like newlines (\\n) and tabs (\\t).',
    syntax: 'printf "<format>" [args...]',
    options: [],
    examples: [
      {
        command: 'printf "Host: linuxverse\\nStatus: ready\\n"',
        output: 'Host: linuxverse\nStatus: ready',
        lineExplanations: ['Prints formatted lines cleanly without adding an automatic trailing newline unless \\n is specified.'],
      },
    ],
    related: ['echo', 'bash'],
    exercisePrompt: 'Print two lines using printf with \\n.',
    exerciseHint: 'Run printf "Line 1\\nLine 2\\n"',
  },
  {
    name: 'rmdir',
    category: 'File Operations',
    summary: 'Remove empty directories safely (fails if the directory still contains files).',
    syntax: 'rmdir <directory>',
    options: [],
    examples: [
      {
        command: 'mkdir empty_dir && rmdir empty_dir',
        output: '',
        lineExplanations: ['Removes empty_dir only because it contains zero files or subfolders.'],
      },
    ],
    related: ['mkdir', 'rm'],
    exercisePrompt: 'Create an empty folder named temp_dir and delete it with rmdir.',
    exerciseHint: 'Run mkdir temp_dir && rmdir temp_dir',
  },
  {
    name: 'uniq',
    category: 'Text Processing',
    summary: 'Filter or count repeated adjacent lines from sorted input.',
    syntax: 'uniq [-c] [file]',
    options: [
      { flag: '-c', description: 'Prefix each unique line with its occurrence count' },
    ],
    examples: [
      {
        command: 'sort Downloads/sample-logs.txt | uniq -c',
        output: '      1 2026-12-12 09:01:12 INFO Service nginx started',
        lineExplanations: ['Counts consecutive identical lines after sorting.'],
      },
    ],
    related: ['sort', 'wc', 'grep'],
    exercisePrompt: 'Sort and deduplicate lines in notes.txt.',
    exerciseHint: 'Run sort notes.txt | uniq',
  },
  {
    name: 'hostname',
    category: 'System Info',
    summary: 'Display the network hostname of the current Linux system.',
    syntax: 'hostname',
    options: [],
    examples: [
      {
        command: 'hostname',
        output: 'linuxverse',
        lineExplanations: ['Matches the hostname stored in /etc/hostname.'],
      },
    ],
    related: ['uname', 'ip'],
    exercisePrompt: 'Display this machine hostname.',
    exerciseHint: 'Run hostname',
  },
  {
    name: 'date',
    category: 'System Info',
    summary: 'Print the current system date and time in UTC or formatted strings.',
    syntax: 'date',
    options: [],
    examples: [
      {
        command: 'date',
        output: 'Sun, 13 Dec 2026 16:18:00 GMT',
        lineExplanations: ['Displays the system clock timestamp.'],
      },
    ],
    related: ['uptime', 'uname'],
    exercisePrompt: 'Check the current system clock with date.',
    exerciseHint: 'Run date',
  },
  {
    name: 'history',
    category: 'Services & Shell',
    summary: 'Display numbered list of previously executed commands in the current shell session.',
    syntax: 'history',
    options: [],
    examples: [
      {
        command: 'history',
        output: '    1  pwd\n    2  ls -la',
        lineExplanations: ['Lists every command entered in this terminal tab.'],
      },
    ],
    related: ['clear', 'alias'],
    exercisePrompt: 'View your recent command history.',
    exerciseHint: 'Run history',
  },
  {
    name: 'clear',
    category: 'Services & Shell',
    summary: 'Clear previous output from the terminal viewport (shortcut: Ctrl+L).',
    syntax: 'clear',
    options: [],
    examples: [
      {
        command: 'clear',
        output: '',
        lineExplanations: ['Scrolls and clears the terminal screen while keeping files and history intact.'],
      },
    ],
    related: ['history'],
    exercisePrompt: 'Clear your terminal output.',
    exerciseHint: 'Run clear',
  },
  {
    name: 'man',
    category: 'Services & Shell',
    summary: 'Display the reference manual entry for a Linux command.',
    syntax: 'man <command>',
    options: [],
    examples: [
      {
        command: 'man grep',
        output: 'NAME\n  grep - Search files or piped output for lines matching a pattern.',
        lineExplanations: ['Shows synopsis, description, and common flags for the requested command.'],
      },
    ],
    related: ['help', 'which'],
    exercisePrompt: 'Open the manual summary for chmod.',
    exerciseHint: 'Run man chmod',
  },
  {
    name: 'top',
    category: 'Processes',
    summary: 'Inspect live system uptime, CPU/memory summary, and top resource-consuming processes.',
    syntax: 'top',
    options: [
      { flag: '-bn1', description: 'Batch snapshot mode returning a single process table frame' },
    ],
    examples: [
      {
        command: 'top',
        output: 'top - 16:18:00 up 4 days, load average: 0.18, 0.24, 0.19\nTasks: 7 total, 1 running, 6 sleeping',
        lineExplanations: ['Summarizes CPU load, memory footprint, and processes sorted by CPU usage.'],
      },
    ],
    related: ['ps', 'free', 'kill'],
    exercisePrompt: 'View the simulated top snapshot.',
    exerciseHint: 'Run top',
  },
  {
    name: 'du',
    category: 'Disks & Storage',
    summary: 'Estimate disk space usage for files and directories.',
    syntax: 'du [-s] [-h] [path]',
    options: [
      { flag: '-s', description: 'Summarize total size of the target instead of every subfolder' },
      { flag: '-h', description: 'Display human-readable units (K, M)' },
    ],
    examples: [
      {
        command: 'du -sh /var/log',
        output: '4.0K\t/var/log',
        lineExplanations: ['Calculates total size occupied by /var/log.'],
      },
    ],
    related: ['df', 'lsblk'],
    exercisePrompt: 'Summarize disk usage of your home directory.',
    exerciseHint: 'Run du -sh ~',
  },
  {
    name: 'tar',
    category: 'Archives',
    summary: 'Bundle multiple files and directories into a single .tar archive or extract them.',
    syntax: 'tar <-cf|-xf|-tf> <archive.tar> [paths...]',
    options: [
      { flag: '-c', description: 'Create a new tar archive' },
      { flag: '-x', description: 'Extract files from an archive' },
      { flag: '-t', description: 'List files inside an archive' },
      { flag: '-v', description: 'Verbose output listing processed files' },
      { flag: '-f', description: 'Specify archive filename' },
    ],
    examples: [
      {
        command: 'tar -cvf projects.tar Projects',
        output: 'Projects/\nProjects/hello.sh\nProjects/deploy.conf',
        lineExplanations: ['Packs the Projects directory into projects.tar.'],
      },
    ],
    related: ['gzip', 'cp'],
    exercisePrompt: 'Create an archive projects.tar from the Projects directory.',
    exerciseHint: 'Run tar -cvf projects.tar Projects',
  },
  {
    name: 'gzip',
    category: 'Archives',
    summary: 'Compress files using Lempel-Ziv (.gz) compression, or decompress with gunzip.',
    syntax: 'gzip <file>  |  gunzip <file.gz>',
    options: [
      { flag: '-d', description: 'Decompress (equivalent to gunzip)' },
    ],
    examples: [
      {
        command: 'gzip notes.txt && ls notes.txt*',
        output: 'notes.txt.gz',
        lineExplanations: ['Compresses notes.txt into notes.txt.gz.'],
      },
    ],
    related: ['tar'],
    exercisePrompt: 'Compress a copy of notes.txt with gzip.',
    exerciseHint: 'Run cp notes.txt notes.bak && gzip notes.bak',
  },
  {
    name: 'sudo',
    category: 'Users & Permissions',
    summary: 'Execute a single command with elevated root privileges (for authorized sudoers).',
    syntax: 'sudo <command>',
    options: [],
    safetyWarning: 'Commands run with sudo bypass normal user file protections. Double-check arguments before pressing Enter.',
    examples: [
      {
        command: 'sudo cat /etc/shadow',
        output: 'root:!:19800:0:99999:7:::',
        lineExplanations: ['Reads /etc/shadow which is normally unreadable by student without sudo.'],
      },
    ],
    related: ['whoami', 'id', 'chmod'],
    exercisePrompt: 'Inspect /root using sudo ls /root.',
    exerciseHint: 'Run sudo ls /root',
  },
];
