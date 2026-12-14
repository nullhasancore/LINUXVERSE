import { Module } from '../../types/linux';

export const MODULES_PART_4: Module[] = [
  {
    id: 'mod-13',
    number: '13',
    title: 'Storage, Disks and Filesystems',
    subtitle: 'Partitions (MBR/GPT), ext4/XFS/Btrfs, swap, UUID, fstab, LVM, RAID, inodes, and links',
    level: 'Advanced',
    estimatedHours: 2,
    topicsCovered: [
      'HDD, SSD, Partitions & MBR vs GPT',
      'Filesystems (ext4, XFS, Btrfs) & Swap',
      'Mount Points, UUID & /etc/fstab',
      'LVM & RAID Concepts',
      'Inodes, Hard Links vs Symbolic Links',
    ],
    lessons: [
      {
        id: 'm13-l01',
        moduleId: 'mod-13',
        order: 1,
        title: 'Partitions, Mounting, /etc/fstab, Inodes, and Links',
        durationMinutes: 15,
        difficulty: 'Advanced',
        definition:
          'Linux abstracts physical disks (/dev/sda, /dev/nvme0n1) into partitions formatted with filesystems (ext4, XFS, Btrfs) and attached to directory mount points using stable UUIDs.',
        whyItExists:
          'Hardware device names (/dev/sdb) can shift across reboots. Mounting by UUID inside /etc/fstab guarantees the right disk always mounts to the right folder.',
        whyItMatters:
          'Adding cloud volumes, preventing "No space left on device" (even when df shows free GB because inodes ran out!), and managing symlinks are daily admin tasks.',
        howItWorks:
          'Every file has an inode storing metadata (permissions, size, disk block pointers)—filenames are merely human labels pointing to inode numbers.',
        detailedExplanation: [
          'Partition Tables: MBR supports disks up to 2 TB and 4 primary partitions. Modern GPT supports huge disks, 128+ partitions, and UEFI booting.',
          'Filesystems: ext4 is the rock-solid default; XFS excels at massive parallel files; Btrfs adds snapshots and copy-on-write.',
          'UUID & /etc/fstab: blkid prints unique filesystem UUIDs. /etc/fstab declares persistent mounts (device, mountpoint, type, options, dump, fsck pass).',
          'LVM & RAID: LVM adds flexible logical volumes you can resize online; RAID combines disks for redundancy (RAID 1/10) or performance.',
          'Hard vs Symbolic Links: A hard link (ln target link) points directly to the same inode—deleting the original preserves the data. A symlink (ln -s target link) is a shortcut by path that breaks if the target moves.',
        ],
        diagram: 'storage-inodes',
        diagramCaption: 'Relationship between directory entries (filenames), inodes, and physical disk data blocks.',
        syntax: 'lsblk  |  df -h  |  ln -s <target> <link>',
        flags: [
          { flag: 'lsblk', description: 'Visualize block devices, partitions, and mount points' },
          { flag: 'df -h', description: 'Check disk space usage on mounted filesystems' },
          { flag: 'ln -s', description: 'Create a symbolic link (works across filesystems and directories)' },
        ],
        examples: [
          {
            command: 'lsblk && cat /etc/fstab',
            output:
              'NAME   MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS\nsda      8:0    0  100G  0 disk \n├─sda1   8:1    0  512M  0 part /boot/efi\n└─sda2   8:2    0 99.5G  0 part /\nUUID=a1b2-c3d4-e5f6  /  ext4  errors=remount-ro  0  1',
            lineExplanations: [
              'sda2 (99.5G) is mounted at root /',
              '/etc/fstab mounts it by UUID so hardware reordering never breaks boot',
            ],
          },
        ],
        realWorldUseCases: [
          'Attaching a secondary EBS/cloud volume and persisting it in /etc/fstab',
          'Using symlinks (ln -s) to switch Nginx active sites or release directories atomically',
        ],
        commonMistakes: [
          'Editing /etc/fstab and rebooting without running mount -a first to catch syntax errors',
          'Creating a relative symlink without realizing it resolves relative to the link’s directory, not your current pwd',
        ],
        bestPractices: [
          'Always reference disks by UUID in /etc/fstab and test with sudo mount -a',
          'Inspect inode metadata anytime with stat <filename>',
        ],
        relatedConcepts: ['Filesystem Hierarchy', 'Disk Space Troubleshooting', 'Boot Failures'],
        practice: {
          instruction: 'Inspect block devices with lsblk and view /etc/fstab.',
          hint: 'Run lsblk && cat /etc/fstab',
          starterCommand: 'lsblk && cat /etc/fstab',
          validationType: 'command-match',
          expectedPattern: 'lsblk',
          xpReward: 50,
        },
        quiz: [
          {
            id: 'm13-l01-q1',
            type: 'multiple-choice',
            prompt: 'What happens if you delete the original file that a symbolic link (ln -s) points to?',
            options: [
              'The symlink becomes a dangling/broken link because it stores the target path rather than the inode',
              'The symlink retains a full duplicate copy of the file data',
              'The kernel automatically deletes the symlink',
              'It converts into a hard link',
            ],
            correctAnswer: 'The symlink becomes a dangling/broken link because it stores the target path rather than the inode',
            explanation: 'Symlinks point to a pathname; hard links share the underlying inode directly.',
          },
        ],
        summary: [
          'Use GPT for modern drives and UUIDs inside /etc/fstab.',
          'Hard links share an inode; symlinks store a path and can span filesystems.',
        ],
      },
    ],
  },
  {
    id: 'mod-14',
    number: '14',
    title: 'Linux Security Fundamentals',
    subtitle: 'Least privilege, SSH hardening, UFW/nftables firewalls, AppArmor/SELinux, and Fail2ban',
    level: 'Advanced',
    estimatedHours: 2,
    topicsCovered: [
      'Authentication, Authorization & Least Privilege',
      'SSH Key Auth & Hardening (/etc/ssh/sshd_config)',
      'Firewalls (UFW, iptables, nftables)',
      'Mandatory Access Control (SELinux & AppArmor)',
      'Audit Logs, Fail2ban & Security Updates',
    ],
    lessons: [
      {
        id: 'm14-l01',
        moduleId: 'mod-14',
        order: 1,
        title: 'Defense in Depth: SSH Hardening, Firewalls, and Mandatory Access Control',
        durationMinutes: 15,
        difficulty: 'Advanced',
        definition:
          'Linux security relies on layered defenses—strong authentication, least privilege, network firewalls, mandatory access control, and continuous log auditing—so no single breach compromises the system.',
        whyItExists:
          'Public servers face automated SSH brute-force bots within minutes of going online. Default open configurations invite trivial compromise.',
        whyItMatters:
          'Hardening SSH, locking firewall ports, and monitoring /var/log/auth.log are baseline responsibilities for every engineer deploying to the cloud.',
        howItWorks:
          'UFW/nftables filter packets before reaching applications; sshd verifies asymmetric cryptographic keys; AppArmor/SELinux confine processes even if an attacker exploits an app bug.',
        detailedExplanation: [
          'SSH Hardening (/etc/ssh/sshd_config): Disable root login (PermitRootLogin no), require SSH keys (PasswordAuthentication no), and keep PubkeyAuthentication yes.',
          'Firewalls (UFW / nftables): Default-deny incoming traffic while explicitly allowing required ports (ufw allow 22/tcp, ufw allow 443/tcp, ufw enable).',
          'SELinux & AppArmor: Traditional DAC relies on file permissions; MAC (SELinux on RHEL/Fedora, AppArmor on Ubuntu) enforces strict kernel policies limiting which files a daemon like Nginx can touch.',
          'Monitoring & Fail2ban: Inspect /var/log/auth.log for repeated "Failed password" probes. Fail2ban automatically bans offending IPs in the firewall.',
        ],
        diagram: 'security-layers',
        diagramCaption: 'Defense-in-depth layers: Firewall -> SSH Keys -> User Least Privilege -> AppArmor/SELinux.',
        syntax: 'cat /etc/ssh/sshd_config  |  grep "Failed" /var/log/auth.log',
        flags: [
          { flag: 'PermitRootLogin no', description: 'Block direct root SSH logins in sshd_config' },
          { flag: 'PasswordAuthentication no', description: 'Enforce SSH public-key cryptography only' },
        ],
        examples: [
          {
            command: 'grep "Failed password" /var/log/auth.log',
            output:
              'Dec 12 08:55:19 linuxverse sshd[904]: Failed password for invalid user admin from 203.0.113.77 port 44120 ssh2\nDec 12 08:55:22 linuxverse sshd[904]: Failed password for invalid user admin from 203.0.113.77 port 44120 ssh2',
            lineExplanations: [
              'Shows brute-force SSH attempts against an invalid "admin" account from 203.0.113.77',
            ],
          },
        ],
        realWorldUseCases: [
          'Hardening a brand-new cloud VPS in the first 5 minutes',
          'Investigating unauthorized login attempts in /var/log/auth.log',
        ],
        commonMistakes: [
          'Enabling UFW before allowing port 22 (SSH), immediately locking yourself out of a remote server!',
          'Disabling SELinux completely instead of diagnosing and labeling the denied context',
        ],
        bestPractices: [
          'Always allow SSH (ufw allow 22/tcp) BEFORE running ufw enable',
          'Keep SSH keys in ~/.ssh with 600 permissions and automate security updates',
        ],
        relatedConcepts: ['Permissions', 'Networking & Ports', 'Log Investigation'],
        practice: {
          instruction: 'Audit /etc/ssh/sshd_config and search /var/log/auth.log for failed login attempts.',
          hint: 'Run cat /etc/ssh/sshd_config && grep "Failed" /var/log/auth.log',
          starterCommand: 'cat /etc/ssh/sshd_config && grep "Failed" /var/log/auth.log',
          validationType: 'output-contains',
          expectedPattern: 'PermitRootLogin',
          xpReward: 55,
        },
        quiz: [
          {
            id: 'm14-l01-q1',
            type: 'multiple-choice',
            prompt: 'Which step MUST you perform before enabling UFW on a remote SSH server?',
            options: [
              'Allow SSH traffic (ufw allow 22/tcp) so you do not lock yourself out',
              'Delete /etc/ssh/sshd_config',
              'Set permissions on /etc/passwd to 777',
              'Disable the loopback interface',
            ],
            correctAnswer: 'Allow SSH traffic (ufw allow 22/tcp) so you do not lock yourself out',
            explanation: 'UFW denies incoming connections by default once enabled; allowing SSH first preserves your active management channel.',
          },
        ],
        summary: [
          'Harden SSH by disabling root login and password authentication.',
          'Always allow SSH before enabling a default-deny firewall.',
          'Monitor /var/log/auth.log and pair with Fail2ban and MAC (AppArmor/SELinux).',
        ],
      },
    ],
  },
  {
    id: 'mod-15',
    number: '15',
    title: 'Advanced Linux Concepts',
    subtitle: 'Kernel modules, sysctl, /proc & /sys, namespaces, cgroups, and container fundamentals',
    level: 'Expert',
    estimatedHours: 2.5,
    topicsCovered: [
      'Kernel Modules (lsmod, modprobe, insmod, rmmod)',
      'Kernel Tuning (sysctl) & /proc / /sys',
      'Namespaces & Control Groups (cgroups)',
      'How Containers & Docker Work Under the Hood',
      'Linux Capabilities & Resource Limits (ulimit)',
    ],
    lessons: [
      {
        id: 'm15-l01',
        moduleId: 'mod-15',
        order: 1,
        title: 'Kernel Modules, Namespaces, Cgroups, and Container Internals',
        durationMinutes: 16,
        difficulty: 'Expert',
        definition:
          'Containers are not mini virtual machines—they are standard Linux processes isolated by kernel Namespaces (what a process can see) and constrained by Cgroups (how much CPU/RAM it can use).',
        whyItExists:
          'Hardware virtualization duplicates an entire guest OS kernel per VM. Kernel-native isolation lets thousands of isolated workloads share one kernel with near-zero overhead.',
        whyItMatters:
          'Understanding namespaces, cgroups, capabilities, and sysctl turns Docker and Kubernetes from magic black boxes into debuggable Linux systems.',
        howItWorks:
          'PID, Net, Mount, and User namespaces give a process its own private view of processes, IPs, and root filesystem, while cgroups cap memory and CPU shares.',
        detailedExplanation: [
          'Kernel Modules: Loadable drivers (modprobe adds with dependencies; lsmod lists active modules; rmmod unloads) expand hardware and filesystem support without recompiling the kernel.',
          'sysctl & /proc/sys: Dynamically tune kernel parameters (e.g., enabling IP forwarding net.ipv4.ip_forward=1 or tuning socket buffers).',
          'Namespaces (Isolation): PID namespace hides host processes; NET namespace creates virtual network interfaces; MNT namespace isolates root filesystem mounts.',
          'Cgroups (Resource Limits): Prevent one runaway container from consuming 100% of host RAM or CPU.',
          'Capabilities: Split monolithic root power into granular rights (e.g., CAP_NET_BIND_SERVICE lets a non-root process bind port 80).',
        ],
        diagram: 'containers-cgroups',
        diagramCaption: 'How Linux Namespaces and Cgroups isolate multiple container processes atop a single shared kernel.',
        syntax: 'cat /proc/version && cat /proc/meminfo',
        flags: [
          { flag: 'lsmod / modprobe', description: 'Inspect and load kernel modules with dependency resolution' },
          { flag: 'sysctl -a', description: 'Inspect live tunable kernel parameters' },
        ],
        examples: [
          {
            command: 'cat /proc/version && cat /proc/meminfo',
            output:
              'Linux version 6.8.0-linuxverse (gcc 13.2.0) #1 SMP PREEMPT_DYNAMIC\nMemTotal:        8192000 kB\nMemAvailable:    6140200 kB',
            lineExplanations: [
              'Reads kernel build signature and real-time memory accounting directly from /proc',
            ],
          },
        ],
        realWorldUseCases: [
          'Tuning kernel networking parameters with sysctl on high-throughput load balancers',
          'Debugging container OOMKills caused by strict cgroup memory limits',
        ],
        commonMistakes: [
          'Assuming Docker containers run their own separate Linux kernel like VirtualBox VMs',
          'Running containers with --privileged, bypassing namespace and capability isolation',
        ],
        bestPractices: [
          'Follow least privilege in containers: drop unused Linux capabilities and set explicit cgroup memory/CPU limits',
        ],
        relatedConcepts: ['Process Management', 'Storage & Mounts', 'Security Least Privilege'],
        practice: {
          instruction: 'Inspect the kernel version and memory metrics from the /proc virtual filesystem.',
          hint: 'Run cat /proc/version && cat /proc/meminfo',
          starterCommand: 'cat /proc/version && cat /proc/meminfo',
          validationType: 'output-contains',
          expectedPattern: 'Linux version',
          xpReward: 60,
        },
        quiz: [
          {
            id: 'm15-l01-q1',
            type: 'multiple-choice',
            prompt: 'Which two Linux kernel primitives power container isolation and resource limits?',
            options: [
              'Namespaces (visibility isolation) and Cgroups (CPU/memory limits)',
              'GRUB and /etc/fstab',
              'cron and rsyslog',
              'apt and dpkg',
            ],
            correctAnswer: 'Namespaces (visibility isolation) and Cgroups (CPU/memory limits)',
            explanation: 'Namespaces isolate process trees, networks, and mounts; Cgroups meter and cap hardware resources.',
          },
        ],
        summary: [
          'Namespaces isolate what a process sees; Cgroups limit what resources it can consume.',
          'modprobe loads kernel modules; sysctl tunes kernel runtime behavior via /proc/sys.',
        ],
      },
    ],
  },
  {
    id: 'mod-16',
    number: '16',
    title: 'Linux Troubleshooting and Practical Administration',
    subtitle: 'Systematic root-cause triage for boot, service, disk, permission, network, and OOM failures',
    level: 'Expert',
    estimatedHours: 2.5,
    topicsCovered: [
      'Troubleshooting Methodology (Observe -> Isolate -> Verify -> Remediate)',
      'Boot & Service Failures',
      'Disk Full & Inode Exhaustion',
      'Permission, Network & DNS Failures',
      'Memory Leaks, Log Investigation & Recovery',
    ],
    lessons: [
      {
        id: 'm16-l01',
        moduleId: 'mod-16',
        order: 1,
        title: 'Systematic Linux Troubleshooting Playbook',
        durationMinutes: 16,
        difficulty: 'Expert',
        definition:
          'Systematic troubleshooting replaces guesswork with an evidence-driven checklist spanning logs, disk space, processes, permissions, and network layers.',
        whyItExists:
          'Randomly restarting services or applying chmod 777 during an outage hides root causes and often creates secondary failures.',
        whyItMatters:
          'Calm, methodical diagnostics under pressure separate senior systems engineers from beginners.',
        howItWorks:
          'Start with symptoms -> inspect logs (/var/log/syslog, journalctl) -> check resources (df -h, free -h, ps aux) -> verify config & permissions -> test network layers -> fix root cause and confirm.',
        detailedExplanation: [
          '1. Service Failure: Run systemctl status <svc> and journalctl -xeu <svc>. 80% of crashes report exact missing files, syntax errors, or port conflicts right there.',
          '2. Disk Full: Check df -h (space) AND df -i (inodes). A folder with millions of tiny files can exhaust 100% of inodes even with 50 GB free.',
          '3. Permission Denied: Inspect ls -l on the file AND every parent directory along its path, plus effective user (whoami / id).',
          '4. Network Outage: Verify local IP (ip addr) -> gateway reachability -> external IP ping -> DNS (dig) -> listening socket (ss -tulnp).',
          '5. High CPU / Memory: Check top/ps aux for runaway processes and free -h for available RAM vs swap thrashing.',
        ],
        diagram: 'process-lifecycle',
        diagramCaption: 'Structured incident triage funnel across logs, compute, storage, permissions, and network.',
        syntax: 'systemctl status <svc> && df -h && free -h && tail -n 20 /var/log/syslog',
        flags: [
          { flag: 'df -h / df -i', description: 'Check both disk block usage and inode exhaustion' },
          { flag: 'tail -n 20', description: 'Inspect the most recent error lines in a log file' },
        ],
        examples: [
          {
            command: 'tail -n 5 /var/log/syslog && df -h',
            output:
              'Dec 12 09:05:11 linuxverse app[1420]: ERROR database connection timeout on 10.0.1.20:5432\nDec 12 09:05:15 linuxverse app[1420]: INFO connection established.\nFilesystem      Size  Used Avail Use% Mounted on\n/dev/sda2        98G   24G   69G  26% /',
            lineExplanations: [
              'Log shows a transient database connection timeout that recovered at 09:05:15',
              'df -h confirms disk usage on / is healthy at 26%',
            ],
          },
        ],
        realWorldUseCases: [
          'Resolving a 502 Bad Gateway by finding a crashed backend daemon and port mismatch',
          'Clearing runaway log files causing a read-only database crash',
        ],
        commonMistakes: [
          'Deleting an open log file with rm while a process still holds its file descriptor—disk space stays full until the service reloads or is truncated cleanly',
          'Changing permissions blindly without reading the exact error in journalctl or syslog',
        ],
        bestPractices: [
          'Document root causes and test fixes safely before closing an incident',
          'Practice realistic incident scenarios in the Challenges section',
        ],
        relatedConcepts: ['All Challenges & Incident Missions', 'systemd & Logs', 'Storage & Inodes'],
        practice: {
          instruction: 'Run a quick health check combining df -h, free -h, and tail -n 5 /var/log/syslog.',
          hint: 'Run df -h && free -h && tail -n 5 /var/log/syslog',
          starterCommand: 'df -h && free -h && tail -n 5 /var/log/syslog',
          validationType: 'output-contains',
          expectedPattern: 'Mounted on',
          xpReward: 60,
        },
        quiz: [
          {
            id: 'm16-l01-q1',
            type: 'multiple-choice',
            prompt: 'A server reports "No space left on device" when creating tiny files, even though "df -h" shows 40% free space. What should you check next?',
            options: [
              'Inode exhaustion with df -i (millions of tiny files used up all inodes)',
              'Whether the monitor cable is plugged in',
              'The hostname in /etc/hostname',
              'The Bash history file',
            ],
            correctAnswer: 'Inode exhaustion with df -i (millions of tiny files used up all inodes)',
            explanation: 'Every file consumes one inode. Exhausting the inode table prevents new file creation even when disk blocks remain free.',
          },
        ],
        summary: [
          'Always follow evidence: Logs -> Disk/Inodes -> Memory/CPU -> Permissions -> Network.',
          'Never apply blind chmod 777 or kill -9 without diagnosing the root cause.',
        ],
      },
    ],
  },
];
