export interface SimProcess {
  pid: number;
  ppid: number;
  user: string;
  name: string;
  command: string;
  state: 'R' | 'S' | 'Z' | 'T';
  cpu: number;
  mem: number;
  nice: number;
  tty: string;
}

export interface SimPackage {
  name: string;
  version: string;
  category: string;
  sizeMb: number;
  description: string;
  dependencies: string[];
  installed: boolean;
}

export interface SimService {
  name: string;
  description: string;
  status: 'active' | 'inactive' | 'failed';
  enabled: boolean;
  pid: number | null;
}

export interface VirtualSystemState {
  hostname: string;
  user: string;
  processes: SimProcess[];
  packages: SimPackage[];
  services: SimService[];
  ipAddress: string;
  gateway: string;
  dnsServers: string[];
}

export function createInitialSystemState(): VirtualSystemState {
  return {
    hostname: 'linuxverse',
    user: 'student',
    ipAddress: '10.0.2.15/24',
    gateway: '10.0.2.2',
    dnsServers: ['1.1.1.1', '8.8.8.8'],
    processes: [
      { pid: 1, ppid: 0, user: 'root', name: 'systemd', command: '/lib/systemd/systemd --system', state: 'S', cpu: 0.2, mem: 0.8, nice: 0, tty: '?' },
      { pid: 412, ppid: 1, user: 'root', name: 'systemd-journald', command: '/lib/systemd/systemd-journald', state: 'S', cpu: 0.1, mem: 0.5, nice: 0, tty: '?' },
      { pid: 842, ppid: 1, user: 'root', name: 'sshd', command: 'sshd: /usr/sbin/sshd -D', state: 'S', cpu: 0.0, mem: 0.4, nice: 0, tty: '?' },
      { pid: 1024, ppid: 1, user: 'www-data', name: 'nginx', command: 'nginx: worker process', state: 'S', cpu: 1.4, mem: 1.8, nice: 0, tty: '?' },
      { pid: 1180, ppid: 842, user: 'student', name: 'bash', command: '-bash', state: 'S', cpu: 0.1, mem: 0.3, nice: 0, tty: 'pts/0' },
      { pid: 1420, ppid: 1, user: 'student', name: 'node', command: 'node /opt/app/server.js', state: 'R', cpu: 12.6, mem: 4.5, nice: 0, tty: 'pts/0' },
      { pid: 1502, ppid: 1, user: 'postgres', name: 'postgres', command: '/usr/lib/postgresql/16/bin/postgres', state: 'S', cpu: 2.1, mem: 6.2, nice: -2, tty: '?' },
    ],
    packages: [
      {
        name: 'nginx',
        version: '1.24.0-2ubuntu7',
        category: 'Web Server',
        sizeMb: 4.2,
        description: 'High-performance HTTP and reverse proxy server.',
        dependencies: ['libc6', 'libpcre2-8-0', 'zlib1g'],
        installed: true,
      },
      {
        name: 'htop',
        version: '3.3.0-4',
        category: 'Monitoring',
        sizeMb: 0.6,
        description: 'Interactive process viewer for Unix systems.',
        dependencies: ['libc6', 'libncursesw6'],
        installed: false,
      },
      {
        name: 'tree',
        version: '2.1.1-2',
        category: 'Utilities',
        sizeMb: 0.2,
        description: 'Displays an indented directory tree in color.',
        dependencies: ['libc6'],
        installed: true,
      },
      {
        name: 'jq',
        version: '1.7.1-3',
        category: 'Text Processing',
        sizeMb: 0.8,
        description: 'Lightweight and flexible command-line JSON processor.',
        dependencies: ['libc6', 'libonig5'],
        installed: false,
      },
      {
        name: 'docker-ce',
        version: '26.1.0-1',
        category: 'Containers',
        sizeMb: 42.5,
        description: 'Container runtime and engine for building isolated workloads.',
        dependencies: ['containerd.io', 'iptables', 'ca-certificates'],
        installed: false,
      },
      {
        name: 'ufw',
        version: '0.36.2-6',
        category: 'Security',
        sizeMb: 0.5,
        description: 'Uncomplicated Firewall frontend for netfilter iptables/nftables.',
        dependencies: ['iptables', 'python3'],
        installed: true,
      },
      {
        name: 'curl',
        version: '8.5.0-2',
        category: 'Networking',
        sizeMb: 1.1,
        description: 'Command-line tool for transferring data with URLs.',
        dependencies: ['libcurl4', 'zlib1g'],
        installed: true,
      },
      {
        name: 'nmap',
        version: '7.94-3',
        category: 'Networking',
        sizeMb: 6.4,
        description: 'Network exploration tool and port scanner for authorized audits.',
        dependencies: ['libc6', 'libpcap0.8', 'libssl3'],
        installed: false,
      },
      {
        name: 'libc6',
        version: '2.39-0ubuntu8',
        category: 'Core Library',
        sizeMb: 12.0,
        description: 'GNU C Library shared libraries.',
        dependencies: [],
        installed: true,
      },
      {
        name: 'containerd.io',
        version: '1.6.31-1',
        category: 'Containers',
        sizeMb: 28.0,
        description: 'Industry-standard container runtime daemon.',
        dependencies: ['libc6'],
        installed: false,
      },
    ],
    services: [
      { name: 'ssh', description: 'OpenBSD Secure Shell server', status: 'active', enabled: true, pid: 842 },
      { name: 'nginx', description: 'A high performance web server', status: 'active', enabled: true, pid: 1024 },
      { name: 'postgresql', description: 'PostgreSQL RDBMS cluster', status: 'active', enabled: true, pid: 1502 },
      { name: 'ufw', description: 'Uncomplicated Firewall', status: 'active', enabled: true, pid: null },
      { name: 'cron', description: 'Regular background program processing daemon', status: 'active', enabled: true, pid: 910 },
      { name: 'docker', description: 'Docker Application Container Engine', status: 'inactive', enabled: false, pid: null },
    ],
  };
}
