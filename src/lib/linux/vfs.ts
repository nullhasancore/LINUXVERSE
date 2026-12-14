export type VfsNodeType = 'dir' | 'file' | 'symlink';

export interface VfsNode {
  name: string;
  type: VfsNodeType;
  permissions: string; // e.g., '0755', '0644', '1777'
  owner: string;
  group: string;
  content?: string;
  target?: string;
  children?: Record<string, VfsNode>;
  mtime: string;
  inode: number;
}

let nextInode = 1000;
function allocInode(): number {
  nextInode += 1;
  return nextInode;
}

function makeFile(
  name: string,
  content: string,
  permissions = '0644',
  owner = 'student',
  group = 'student',
  mtime = 'Dec 12 10:15'
): VfsNode {
  return {
    name,
    type: 'file',
    permissions,
    owner,
    group,
    content,
    mtime,
    inode: allocInode(),
  };
}

function makeDir(
  name: string,
  children: VfsNode[] = [],
  permissions = '0755',
  owner = 'root',
  group = 'root',
  mtime = 'Dec 12 09:00'
): VfsNode {
  const map: Record<string, VfsNode> = {};
  for (const child of children) {
    map[child.name] = child;
  }
  return {
    name,
    type: 'dir',
    permissions,
    owner,
    group,
    children: map,
    mtime,
    inode: allocInode(),
  };
}

function makeSymlink(
  name: string,
  target: string,
  owner = 'root',
  group = 'root'
): VfsNode {
  return {
    name,
    type: 'symlink',
    permissions: '0777',
    owner,
    group,
    target,
    mtime: 'Dec 12 09:00',
    inode: allocInode(),
  };
}

export function createInitialVfs(): VfsNode {
  return makeDir('/', [
    makeDir('bin', [
      makeFile('bash', '#!/bin/sh\n# GNU Bourne-Again SHell binary (simulated)', '0755', 'root', 'root'),
      makeFile('ls', '# ELF binary: list directory contents', '0755', 'root', 'root'),
      makeFile('cat', '# ELF binary: concatenate files and print on stdout', '0755', 'root', 'root'),
      makeFile('grep', '# ELF binary: print lines that match patterns', '0755', 'root', 'root'),
      makeSymlink('sh', '/bin/bash'),
    ]),
    makeDir('sbin', [
      makeFile('init', '# System manager binary -> /lib/systemd/systemd', '0755', 'root', 'root'),
      makeFile('fdisk', '# Partition table manipulator', '0755', 'root', 'root'),
      makeFile('iptables', '# Administration tool for IPv4 packet filtering', '0755', 'root', 'root'),
    ]),
    makeDir('boot', [
      makeFile('vmlinuz-6.8.0-generic', '[Compressed Linux Kernel Image 14.2 MB]', '0600', 'root', 'root'),
      makeFile('initrd.img-6.8.0-generic', '[Initial RAM Filesystem 62.4 MB]', '0644', 'root', 'root'),
      makeDir('grub', [
        makeFile(
          'grub.cfg',
          '# GRUB2 Bootloader Configuration\nset default="0"\nset timeout=5\nmenuentry "Ubuntu Linux 24.04 LTS" {\n  linux /boot/vmlinuz-6.8.0-generic root=UUID=a1b2-c3d4 ro quiet\n  initrd /boot/initrd.img-6.8.0-generic\n}\n',
          '0644',
          'root',
          'root'
        ),
      ]),
    ]),
    makeDir('dev', [
      makeFile('null', '', '0666', 'root', 'root'),
      makeFile('zero', '', '0666', 'root', 'root'),
      makeFile('sda', '[Block Device: Primary NVMe/SATA Disk 100G]', '0660', 'root', 'disk'),
      makeFile('sda1', '[Block Device: EFI System Partition 512M]', '0660', 'root', 'disk'),
      makeFile('sda2', '[Block Device: Linux ext4 Root Partition 99.5G]', '0660', 'root', 'disk'),
      makeFile('tty0', '[Character Device: Virtual Console 0]', '0620', 'root', 'tty'),
    ]),
    makeDir('etc', [
      makeFile('hostname', 'linuxverse\n', '0644', 'root', 'root'),
      makeFile(
        'hosts',
        '127.0.0.1\tlocalhost\n127.0.1.1\tlinuxverse\n::1\t\tlocalhost ip6-localhost\n10.0.2.15\tweb-node-01\n',
        '0644',
        'root',
        'root'
      ),
      makeFile(
        'os-release',
        'PRETTY_NAME="Linuxverse Learning OS 24.04 LTS"\nNAME="Linuxverse"\nVERSION_ID="24.04"\nID=ubuntu\nHOME_URL="https://linuxverse.edu"\n',
        '0644',
        'root',
        'root'
      ),
      makeFile(
        'passwd',
        'root:x:0:0:root:/root:/bin/bash\ndaemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\nstudent:x:1000:1000:Linux Student:/home/student:/bin/bash\ndevops:x:1001:1001:DevOps Engineer:/home/devops:/bin/bash\n',
        '0644',
        'root',
        'root'
      ),
      makeFile(
        'shadow',
        'root:!:19800:0:99999:7:::\nstudent:$6$rounds=656000$examplehash:19800:0:99999:7:::\n',
        '0640',
        'root',
        'shadow'
      ),
      makeFile(
        'group',
        'root:x:0:\nsudo:x:27:student,devops\nwww-data:x:33:www-data\nstudent:x:1000:\ndocker:x:998:student\n',
        '0644',
        'root',
        'root'
      ),
      makeFile(
        'fstab',
        '# <file system> <mount point> <type> <options> <dump> <pass>\nUUID=a1b2-c3d4-e5f6  /          ext4  errors=remount-ro  0  1\nUUID=9988-7766       /boot/efi  vfat  umask=0077         0  1\n/swapfile            none       swap  sw                 0  0\n',
        '0644',
        'root',
        'root'
      ),
      makeFile(
        'resolv.conf',
        '# Generated by systemd-resolved\nnameserver 1.1.1.1\nnameserver 8.8.8.8\nsearch linuxverse.local\n',
        '0644',
        'root',
        'root'
      ),
      makeDir('ssh', [
        makeFile(
          'sshd_config',
          '# OpenSSH Server Configuration\nPort 22\nPermitRootLogin no\nPasswordAuthentication no\nPubkeyAuthentication yes\nMaxAuthTries 3\n',
          '0644',
          'root',
          'root'
        ),
      ]),
    ]),
    makeDir('home', [
      makeDir(
        'student',
        [
          makeFile(
            'welcome.txt',
            'Welcome to LINUXVERSE Terminal!\n\nThis is a real virtual Linux filesystem.\nTry running:\n  ls -la\n  cat notes.txt\n  mkdir workspace && cd workspace\n  grep -i "error" /var/log/syslog\n',
            '0644',
            'student',
            'student'
          ),
          makeFile(
            'notes.txt',
            'Linux Study Notes\n1. Everything in Linux is treated as a file.\n2. Paths starting with / are absolute paths.\n3. Use Tab to autocomplete commands and filenames.\n4. Pipe commands together with | to filter output.\n',
            '0644',
            'student',
            'student'
          ),
          makeFile(
            '.bashrc',
            '# ~/.bashrc: executed by bash for non-login shells\nexport EDITOR=nano\nexport PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin\nalias ll="ls -alF"\n',
            '0644',
            'student',
            'student'
          ),
          makeDir(
            'Documents',
            [
              makeFile(
                'linux-basics.md',
                '# Linux Core Concepts\n- Kernel: Manages CPU, memory, and hardware.\n- Shell: Interprets your commands (Bash/Zsh).\n- FHS: Standardized directory hierarchy starting at /.\n',
                '0644',
                'student',
                'student'
              ),
              makeFile(
                'servers.csv',
                'host,ip,role,status\nweb-01,10.0.1.10,nginx,active\ndb-01,10.0.1.20,postgres,active\ncache-01,10.0.1.30,redis,standby\n',
                '0644',
                'student',
                'student'
              ),
            ],
            '0755',
            'student',
            'student'
          ),
          makeDir(
            'Downloads',
            [
              makeFile(
                'sample-logs.txt',
                '2026-12-12 09:01:12 INFO Service nginx started\n2026-12-12 09:03:45 WARN High memory usage 84%\n2026-12-12 09:05:11 ERROR Failed to bind port 8080\n2026-12-12 09:06:02 INFO Healthcheck passed\n',
                '0644',
                'student',
                'student'
              ),
            ],
            '0755',
            'student',
            'student'
          ),
          makeDir(
            'Projects',
            [
              makeFile(
                'hello.sh',
                '#!/bin/bash\nNAME="Linux Learner"\necho "Hello, $NAME!"\nfor i in 1 2 3; do\n  echo "Step $i complete"\ndone\n',
                '0755',
                'student',
                'student'
              ),
              makeFile(
                'deploy.conf',
                'APP_ENV=staging\nPORT=3000\nLOG_LEVEL=info\n',
                '0644',
                'student',
                'student'
              ),
            ],
            '0755',
            'student',
            'student'
          ),
        ],
        '0755',
        'student',
        'student'
      ),
    ]),
    makeDir('lib', [
      makeFile('libc.so.6', '[GNU C Shared Library]', '0755', 'root', 'root'),
      makeDir('systemd', [
        makeDir('system', [
          makeFile(
            'nginx.service',
            '[Unit]\nDescription=A high performance web server\nAfter=network.target\n\n[Service]\nType=forking\nExecStart=/usr/sbin/nginx\n\n[Install]\nWantedBy=multi-user.target\n',
            '0644',
            'root',
            'root'
          ),
        ]),
      ]),
    ]),
    makeDir('lib64', [makeSymlink('ld-linux-x86-64.so.2', '/lib/x86_64-linux-gnu/ld-linux-x86-64.so.2')]),
    makeDir('media', []),
    makeDir('mnt', []),
    makeDir('opt', [
      makeDir('monitoring', [
        makeFile('README.txt', 'Third-party optional software packages live under /opt.\n', '0644', 'root', 'root'),
      ]),
    ]),
    makeDir('proc', [
      makeFile(
        'cpuinfo',
        'processor\t: 0\nvendor_id\t: GenuineIntel\nmodel name\t: Virtual x86_64 CPU @ 3.20GHz\ncpu cores\t: 4\n',
        '0444',
        'root',
        'root'
      ),
      makeFile(
        'meminfo',
        'MemTotal:        8192000 kB\nMemFree:         4821400 kB\nMemAvailable:    6140200 kB\nBuffers:          312000 kB\nCached:          1280400 kB\n',
        '0444',
        'root',
        'root'
      ),
      makeFile('version', 'Linux version 6.8.0-linuxverse (gcc 13.2.0) #1 SMP PREEMPT_DYNAMIC\n', '0444', 'root', 'root'),
    ]),
    makeDir('root', [
      makeFile('admin-notes.txt', 'Restricted root administrator home directory.\n', '0600', 'root', 'root'),
    ], '0700', 'root', 'root'),
    makeDir('run', [
      makeFile('sshd.pid', '842\n', '0644', 'root', 'root'),
    ]),
    makeDir('srv', [
      makeDir('www', [
        makeFile('index.html', '<h1>Served from /srv/www</h1>\n', '0644', 'www-data', 'www-data'),
      ]),
    ]),
    makeDir('sys', [
      makeDir('class', [makeDir('net', [makeDir('eth0', [])])]),
    ]),
    makeDir(
      'tmp',
      [
        makeFile('session.tmp', 'temporary lock data\n', '0644', 'student', 'student'),
      ],
      '1777',
      'root',
      'root'
    ),
    makeDir('usr', [
      makeDir('bin', [
        makeFile('python3', '# Python 3.12 interpreter', '0755', 'root', 'root'),
        makeFile('git', '# Distributed version control', '0755', 'root', 'root'),
        makeFile('curl', '# Transfer a URL', '0755', 'root', 'root'),
      ]),
      makeDir('local', [makeDir('bin', [])]),
      makeDir('share', [makeDir('doc', [])]),
    ]),
    makeDir('var', [
      makeDir('log', [
        makeFile(
          'syslog',
          'Dec 12 08:40:01 linuxverse systemd[1]: Started OpenSSH server daemon.\nDec 12 08:42:18 linuxverse kernel: [    4.120411] ext4-fs (sda2): mounted filesystem.\nDec 12 09:05:11 linuxverse app[1420]: ERROR database connection timeout on 10.0.1.20:5432\nDec 12 09:05:14 linuxverse app[1420]: INFO retrying connection pool...\nDec 12 09:05:15 linuxverse app[1420]: INFO connection established.\nDec 12 09:12:00 linuxverse cron[910]: (root) CMD (run-parts /etc/cron.hourly)\n',
          '0640',
          'root',
          'adm'
        ),
        makeFile(
          'auth.log',
          'Dec 12 08:41:02 linuxverse sshd[842]: Accepted publickey for student from 192.168.1.42 port 51322 ssh2\nDec 12 08:55:19 linuxverse sshd[904]: Failed password for invalid user admin from 203.0.113.77 port 44120 ssh2\nDec 12 08:55:22 linuxverse sshd[904]: Failed password for invalid user admin from 203.0.113.77 port 44120 ssh2\nDec 12 09:10:05 linuxverse sudo: student : TTY=pts/0 ; PWD=/home/student ; USER=root ; COMMAND=/usr/bin/apt update\n',
          '0640',
          'root',
          'adm'
        ),
        makeDir('nginx', [
          makeFile(
            'access.log',
            '192.168.1.10 - - [12/Dec/2026:09:00:01 +0000] "GET / HTTP/1.1" 200 1842\n192.168.1.12 - - [12/Dec/2026:09:00:15 +0000] "GET /api/health HTTP/1.1" 200 64\n203.0.113.55 - - [12/Dec/2026:09:01:02 +0000] "GET /admin.php HTTP/1.1" 404 162\n203.0.113.55 - - [12/Dec/2026:09:01:05 +0000] "GET /.env HTTP/1.1" 404 162\n192.168.1.10 - - [12/Dec/2026:09:02:40 +0000] "POST /login HTTP/1.1" 200 512\n',
            '0644',
            'www-data',
            'adm'
          ),
        ]),
      ]),
    ]),
  ]);
}

export function cloneVfs(node: VfsNode): VfsNode {
  const copy: VfsNode = {
    ...node,
  };
  if (node.children) {
    copy.children = {};
    for (const [k, child] of Object.entries(node.children)) {
      copy.children[k] = cloneVfs(child);
    }
  }
  return copy;
}

export function normalizePath(absPath: string): string {
  const parts = absPath.split('/').filter(Boolean);
  const stack: string[] = [];
  for (const part of parts) {
    if (part === '.') continue;
    if (part === '..') {
      stack.pop();
    } else {
      stack.push(part);
    }
  }
  return '/' + stack.join('/');
}

export function resolvePath(cwd: string, inputPath: string, home = '/home/student'): string {
  if (!inputPath || inputPath === '~') return home;
  let expanded = inputPath;
  if (expanded.startsWith('~/')) {
    expanded = home + expanded.slice(1);
  }
  if (expanded.startsWith('/')) {
    return normalizePath(expanded);
  }
  const base = cwd === '/' ? '' : cwd;
  return normalizePath(`${base}/${expanded}`);
}

export function getNode(root: VfsNode, absPath: string): VfsNode | null {
  const norm = normalizePath(absPath);
  if (norm === '/') return root;
  const parts = norm.split('/').filter(Boolean);
  let curr: VfsNode = root;
  for (const part of parts) {
    if (curr.type !== 'dir' || !curr.children || !curr.children[part]) {
      return null;
    }
    curr = curr.children[part];
  }
  return curr;
}

export function getParentAndName(
  root: VfsNode,
  absPath: string
): { parent: VfsNode | null; name: string; parentPath: string } {
  const norm = normalizePath(absPath);
  if (norm === '/') return { parent: null, name: '/', parentPath: '/' };
  const idx = norm.lastIndexOf('/');
  const parentPath = idx === 0 ? '/' : norm.slice(0, idx);
  const name = norm.slice(idx + 1);
  return {
    parent: getNode(root, parentPath),
    name,
    parentPath,
  };
}

export function formatPermissions(type: VfsNodeType, octalStr: string): string {
  const clean = octalStr.padStart(4, '0').slice(-4);
  const special = parseInt(clean[0], 10);
  const digits = clean.slice(1).split('').map((d) => parseInt(d, 10));

  const typeChar = type === 'dir' ? 'd' : type === 'symlink' ? 'l' : '-';

  const triad = (val: number, execChar: string, specialActive: boolean, specialExec: string, specialNoExec: string) => {
    const r = val & 4 ? 'r' : '-';
    const w = val & 2 ? 'w' : '-';
    let x = val & 1 ? execChar : '-';
    if (specialActive) {
      x = val & 1 ? specialExec : specialNoExec;
    }
    return `${r}${w}${x}`;
  };

  const u = triad(digits[0] || 0, 'x', Boolean(special & 4), 's', 'S');
  const g = triad(digits[1] || 0, 'x', Boolean(special & 2), 's', 'S');
  const o = triad(digits[2] || 0, 'x', Boolean(special & 1), 't', 'T');

  return `${typeChar}${u}${g}${o}`;
}

export function applySymbolicChmod(currentOctal: string, expr: string): string | null {
  const clean = currentOctal.padStart(4, '0').slice(-4);
  const special = parseInt(clean[0], 10);
  let u = parseInt(clean[1], 10);
  let g = parseInt(clean[2], 10);
  let o = parseInt(clean[3], 10);

  const clauses = expr.split(',').map((c) => c.trim()).filter(Boolean);
  for (const clause of clauses) {
    const match = clause.match(/^([ugoa]*)([+\-=])([rwx]+)$/);
    if (!match) return null;
    const who = match[1] || 'a';
    const op = match[2];
    const perms = match[3];
    let mask = 0;
    if (perms.includes('r')) mask |= 4;
    if (perms.includes('w')) mask |= 2;
    if (perms.includes('x')) mask |= 1;

    const applyTo = (val: number) => {
      if (op === '+') return val | mask;
      if (op === '-') return val & ~mask;
      return mask;
    };

    if (who.includes('u') || who.includes('a')) u = applyTo(u);
    if (who.includes('g') || who.includes('a')) g = applyTo(g);
    if (who.includes('o') || who.includes('a')) o = applyTo(o);
  }

  return `${special}${u}${g}${o}`;
}
