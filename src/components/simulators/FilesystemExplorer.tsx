import React, { useState } from 'react';
import { ChevronDown, ChevronRight, FileText, Folder, FolderOpen } from 'lucide-react';
import { VfsNode, getNode, resolvePath } from '../../lib/linux/vfs';
import { useTerminal } from '../../context/TerminalContext';

interface FhsDirectoryGuide {
  path: string;
  stores: string;
  whyExists: string;
  whoUses: string;
  keyFiles: string[];
  example: string;
  mistake: string;
}

const FHS_GUIDE: Record<string, FhsDirectoryGuide> = {
  '/': {
    path: '/',
    stores: 'Top-level root of the entire Linux directory tree.',
    whyExists: 'Unifies all disks, partitions, and virtual filesystems under one hierarchy without Windows-style drive letters.',
    whoUses: 'The Linux kernel at mount time and administrators navigating via absolute paths.',
    keyFiles: ['/etc', '/home', '/var', '/usr', '/proc'],
    example: 'ls /',
    mistake: 'Confusing / (filesystem root) with /root (the root user home folder).',
  },
  '/bin': {
    path: '/bin',
    stores: 'Essential user command binaries (ls, cat, bash, cp) needed even in single-user recovery.',
    whyExists: 'Ensures basic recovery commands remain available before /usr or network drives mount.',
    whoUses: 'All users and boot scripts.',
    keyFiles: ['/bin/bash', '/bin/ls', '/bin/cat', '/bin/sh'],
    example: 'ls /bin',
    mistake: 'Trying to save personal scripts inside /bin instead of ~/bin or /usr/local/bin.',
  },
  '/sbin': {
    path: '/sbin',
    stores: 'System administration binaries (init, fdisk, iptables) meant primarily for root.',
    whyExists: 'Separates privileged system maintenance tools from everyday user utilities.',
    whoUses: 'System administrators and root services.',
    keyFiles: ['/sbin/init', '/sbin/fdisk', '/sbin/iptables'],
    example: 'ls /sbin',
    mistake: 'Expecting normal non-sudo users to run disk partitioning tools without privilege elevation.',
  },
  '/boot': {
    path: '/boot',
    stores: 'Static files needed to start Linux: kernel image (vmlinuz), initramfs, and GRUB configs.',
    whyExists: 'Keeps boot-critical binaries accessible to the bootloader before the main OS starts.',
    whoUses: 'UEFI/BIOS and GRUB2 bootloader.',
    keyFiles: ['/boot/vmlinuz-6.8.0-generic', '/boot/initrd.img-6.8.0-generic', '/boot/grub/grub.cfg'],
    example: 'cat /boot/grub/grub.cfg',
    mistake: 'Deleting old files in /boot manually without using apt autoremove.',
  },
  '/dev': {
    path: '/dev',
    stores: 'Device files representing physical and virtual hardware (/dev/sda, /dev/null, /dev/tty0).',
    whyExists: 'Enables Linux to treat hardware devices like readable/writable files.',
    whoUses: 'Kernel drivers, disk utilities, and shell redirections (/dev/null).',
    keyFiles: ['/dev/sda', '/dev/sda1', '/dev/null', '/dev/zero'],
    example: 'ls -l /dev',
    mistake: 'Redirecting a command to > /dev/sda by mistake, which overwrites raw disk sectors.',
  },
  '/etc': {
    path: '/etc',
    stores: 'Host-specific plain-text system configuration files.',
    whyExists: 'Centralizes all system and daemon configuration in one predictable place for easy auditing and backup.',
    whoUses: 'Administrators and system daemons at startup.',
    keyFiles: ['/etc/passwd', '/etc/group', '/etc/fstab', '/etc/hostname', '/etc/ssh/sshd_config'],
    example: 'cat /etc/os-release',
    mistake: 'Editing /etc/sudoers with a normal editor instead of visudo.',
  },
  '/home': {
    path: '/home',
    stores: 'Personal directories for standard users (e.g., /home/student).',
    whyExists: 'Isolates user documents, dotfiles, and projects from system binaries.',
    whoUses: 'Everyday logged-in users.',
    keyFiles: ['/home/student/welcome.txt', '/home/student/.bashrc', '/home/student/Projects'],
    example: 'cd ~ && ls -la',
    mistake: 'Assuming /home contains the root user folder (root lives at /root).',
  },
  '/lib': {
    path: '/lib',
    stores: 'Essential shared libraries (like libc.so.6) and systemd unit definitions.',
    whyExists: 'Provides shared code required by /bin and /sbin programs at boot.',
    whoUses: 'Dynamic linker and systemd.',
    keyFiles: ['/lib/libc.so.6', '/lib/systemd/system/nginx.service'],
    example: 'ls /lib/systemd/system',
    mistake: 'Editing /lib/systemd/system directly instead of placing overrides in /etc/systemd/system.',
  },
  '/lib64': {
    path: '/lib64',
    stores: '64-bit shared dynamic linker and libraries on x86_64 systems.',
    whyExists: 'Supports 64-bit binary runtime linking alongside multi-arch compatibility.',
    whoUses: 'Compiled 64-bit executables.',
    keyFiles: ['/lib64/ld-linux-x86-64.so.2'],
    example: 'ls -l /lib64',
    mistake: 'Deleting /lib64 symlinks, which immediately breaks executing 64-bit commands.',
  },
  '/media': {
    path: '/media',
    stores: 'Automatic mount points for removable media such as USB drives and SD cards.',
    whyExists: 'Keeps desktop plug-and-play mounts cleanly separated from manual admin mounts.',
    whoUses: 'Desktop automounters and normal users.',
    keyFiles: ['/media/usb-drive (when inserted)'],
    example: 'ls /media',
    mistake: 'Unplugging a drive before running umount or safely ejecting.',
  },
  '/mnt': {
    path: '/mnt',
    stores: 'Temporary mount point for administrators mounting filesystems manually.',
    whyExists: 'Provides a clean neutral directory for rescue or NFS/SMB testing mounts.',
    whoUses: 'System administrators.',
    keyFiles: ['/mnt (empty until mounted)'],
    example: 'mount /dev/sdb1 /mnt',
    mistake: 'Expecting files inside /mnt before mounting a partition onto it.',
  },
  '/opt': {
    path: '/opt',
    stores: 'Self-contained optional third-party commercial or add-on software packages.',
    whyExists: 'Keeps large standalone vendor bundles separate from distro package directories.',
    whoUses: 'Proprietary agents, monitoring tools, and custom enterprise apps.',
    keyFiles: ['/opt/monitoring/README.txt'],
    example: 'ls /opt',
    mistake: 'Installing OS-managed distro packages into /opt manually.',
  },
  '/proc': {
    path: '/proc',
    stores: 'Virtual kernel-generated files exposing live CPU, memory, and process info.',
    whyExists: 'Allows tools like ps, top, and free to read live kernel data using plain file reads.',
    whoUses: 'Kernel telemetry tools and system monitors.',
    keyFiles: ['/proc/cpuinfo', '/proc/meminfo', '/proc/version'],
    example: 'cat /proc/meminfo',
    mistake: 'Thinking /proc files consume real hard drive space (they live only in RAM).',
  },
  '/root': {
    path: '/root',
    stores: 'Home directory exclusively for the root superuser (UID 0).',
    whyExists: 'Keeps root private files accessible even if /home is on a separate unmounted partition.',
    whoUses: 'Root administrator only (0700 permissions).',
    keyFiles: ['/root/admin-notes.txt'],
    example: 'sudo ls /root',
    mistake: 'Confusing /root with the root filesystem /.',
  },
  '/run': {
    path: '/run',
    stores: 'Volatile runtime PID files, UNIX sockets, and daemon state created since last boot.',
    whyExists: 'Provides a fast tmpfs location cleared cleanly on every reboot.',
    whoUses: 'systemd, sshd, and background daemons.',
    keyFiles: ['/run/sshd.pid'],
    example: 'cat /run/sshd.pid',
    mistake: 'Storing persistent data in /run (it vanishes on reboot).',
  },
  '/srv': {
    path: '/srv',
    stores: 'Site-specific data served by this machine (web roots, FTP trees, Git repos).',
    whyExists: 'Offers a dedicated FHS location for served public assets.',
    whoUses: 'Web/file servers such as Nginx or Caddy.',
    keyFiles: ['/srv/www/index.html'],
    example: 'cat /srv/www/index.html',
    mistake: 'Serving files directly out of /home/user where permissions block www-data.',
  },
  '/sys': {
    path: '/sys',
    stores: 'sysfs virtual interface exposing kernel devices, buses, power, and network attributes.',
    whyExists: 'Provides a structured hierarchy for hardware/driver configuration.',
    whoUses: 'udev, kernel drivers, and hardware inspection tools.',
    keyFiles: ['/sys/class/net/eth0'],
    example: 'ls /sys/class/net',
    mistake: 'Treating /sys like ordinary disk storage.',
  },
  '/tmp': {
    path: '/tmp',
    stores: 'World-writable temporary scratch files (mode 1777 with Sticky Bit).',
    whyExists: 'Gives every program and user a safe place to write short-lived working files.',
    whoUses: 'All users and compilers.',
    keyFiles: ['/tmp/session.tmp'],
    example: 'ls -ld /tmp',
    mistake: 'Storing important scripts or credentials inside /tmp (often wiped on reboot).',
  },
  '/usr': {
    path: '/usr',
    stores: 'Secondary read-mostly hierarchy holding user applications, libraries, and docs.',
    whyExists: 'Holds the majority of installed software (/usr/bin, /usr/local/bin, /usr/share).',
    whoUses: 'Users and installed distro packages.',
    keyFiles: ['/usr/bin/python3', '/usr/bin/git', '/usr/bin/curl'],
    example: 'ls /usr/bin',
    mistake: 'Thinking /usr stands for "user home files"—it stands for Unix System Resources.',
  },
  '/var': {
    path: '/var',
    stores: 'Variable data that grows during normal operation: logs (/var/log), caches, spools.',
    whyExists: 'Isolates growing files so log bursts do not easily corrupt static system configs.',
    whoUses: 'rsyslog, nginx, databases, and apt.',
    keyFiles: ['/var/log/syslog', '/var/log/auth.log', '/var/log/nginx/access.log'],
    example: 'tail -n 5 /var/log/syslog',
    mistake: 'Allowing /var/log to fill 100% of disk without log rotation.',
  },
};

export const FilesystemExplorer: React.FC = () => {
  const { activeTab } = useTerminal();
  const vfs = activeTab.state.vfs;

  const [selectedPath, setSelectedPath] = useState<string>('/etc');
  const [expandedPaths, setExpandedPaths] = useState<Record<string, boolean>>({
    '/': true,
    '/etc': true,
    '/home': true,
    '/home/student': true,
    '/var': true,
    '/var/log': true,
  });
  const [pathInput, setPathInput] = useState('../var/log');
  const [baseCwd, setBaseCwd] = useState('/home/student');

  const toggleExpand = (path: string) => {
    setExpandedPaths((prev) => ({ ...prev, [path]: !prev[path] }));
  };

  const selectedNode = getNode(vfs, selectedPath);
  const topSegment = selectedPath === '/' ? '/' : '/' + selectedPath.split('/').filter(Boolean)[0];
  const guide = FHS_GUIDE[selectedPath] || FHS_GUIDE[topSegment] || FHS_GUIDE['/'];

  const resolvedTester = resolvePath(baseCwd, pathInput, '/home/student');
  const resolvedExists = Boolean(getNode(vfs, resolvedTester));

  const renderTree = (node: VfsNode, path: string, depth: number) => {
    const isDir = node.type === 'dir';
    const isExpanded = Boolean(expandedPaths[path]);
    const isSelected = selectedPath === path;
    const children = isDir && node.children ? Object.values(node.children).sort((a, b) => {
      if (a.type !== b.type) return a.type === 'dir' ? -1 : 1;
      return a.name.localeCompare(b.name);
    }) : [];

    return (
      <div key={path}>
        <button
          type="button"
          onClick={() => {
            setSelectedPath(path);
            if (isDir) toggleExpand(path);
          }}
          style={{ paddingLeft: `${depth * 14 + 8}px` }}
          className={`w-full flex items-center gap-1.5 py-1.5 pr-2 rounded-md text-left text-xs font-mono transition-colors ${
            isSelected
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold'
              : 'text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800/70'
          }`}
        >
          {isDir ? (
            isExpanded ? (
              <ChevronDown className="w-3.5 h-3.5 shrink-0 text-slate-400" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 shrink-0 text-slate-400" />
            )
          ) : (
            <span className="w-3.5 shrink-0" />
          )}
          {isDir ? (
            isExpanded ? (
              <FolderOpen className="w-3.5 h-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Folder className="w-3.5 h-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            )
          ) : (
            <FileText className="w-3.5 h-3.5 shrink-0 text-slate-400" />
          )}
          <span className="truncate">{path === '/' ? '/ (root)' : node.name}</span>
        </button>
        {isDir && isExpanded && children.map((child) => {
          const childPath = path === '/' ? `/${child.name}` : `${path}/${child.name}`;
          return renderTree(child, childPath, depth + 1);
        })}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Quick jump bar for all 20 FHS directories */}
      <div className="flex flex-wrap items-center gap-1.5 p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60">
        {Object.keys(FHS_GUIDE).map((dirPath) => (
          <button
            key={dirPath}
            type="button"
            onClick={() => {
              setSelectedPath(dirPath);
              setExpandedPaths((prev) => ({ ...prev, '/': true, [dirPath]: true }));
            }}
            className={`px-2.5 py-1 rounded-md text-xs font-mono transition-colors ${
              selectedPath === dirPath
                ? 'bg-emerald-600 text-white'
                : 'text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800'
            }`}
          >
            {dirPath}
          </button>
        ))}
      </div>

      {/* Two-zone sandbox: Tree on left, Inspector on right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-3 max-h-[460px] overflow-y-auto lv-scroll">
          <div className="text-xs font-medium text-slate-500 dark:text-zinc-400 px-2 pb-2 border-b border-zinc-200 dark:border-zinc-800 mb-2">
            Interactive Filesystem Tree (synced with Terminal)
          </div>
          {renderTree(vfs, '/', 0)}
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-3">
              <div>
                <div className="text-xs text-slate-500 dark:text-zinc-400">Selected Path</div>
                <h3 className="text-xl font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                  {selectedPath}
                </h3>
              </div>
              {selectedNode && (
                <div className="text-xs font-mono text-slate-600 dark:text-zinc-400 tabular-nums">
                  mode {selectedNode.permissions} · {selectedNode.owner}:{selectedNode.group} · inode {selectedNode.inode}
                </div>
              )}
            </div>

            {selectedNode?.type === 'file' ? (
              <div className="space-y-2">
                <div className="text-xs font-medium text-slate-500 dark:text-zinc-400">File Contents</div>
                <pre className="p-3 rounded-lg bg-[#0D1117] text-zinc-200 font-mono text-xs overflow-x-auto whitespace-pre-wrap">
                  {selectedNode.content || '(empty file)'}
                </pre>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400 mb-1">What It Stores</div>
                  <p className="text-slate-800 dark:text-zinc-200 leading-relaxed">{guide.stores}</p>
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400 mb-1">Why It Exists</div>
                  <p className="text-slate-800 dark:text-zinc-200 leading-relaxed">{guide.whyExists}</p>
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400 mb-1">Who Uses It</div>
                  <p className="text-slate-700 dark:text-zinc-300">{guide.whoUses}</p>
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400 mb-1">Common Mistake</div>
                  <p className="text-amber-700 dark:text-amber-300">{guide.mistake}</p>
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="text-slate-600 dark:text-zinc-400">
                Key paths:{' '}
                <span className="font-mono text-slate-800 dark:text-zinc-200">{guide.keyFiles.join(', ')}</span>
              </div>
              <code className="px-2 py-1 rounded bg-slate-100 dark:bg-zinc-800 font-mono text-emerald-700 dark:text-emerald-300">
                {guide.example}
              </code>
            </div>
          </div>

          {/* Lightweight Absolute vs Relative Path Tester */}
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4 space-y-3">
            <div className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
              Absolute vs Relative Path Tester
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block text-xs">
                <span className="text-slate-500 dark:text-zinc-400">Current Directory (pwd)</span>
                <select
                  value={baseCwd}
                  onChange={(e) => setBaseCwd(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 font-mono text-xs text-slate-900 dark:text-zinc-100"
                >
                  <option value="/home/student">/home/student</option>
                  <option value="/home/student/Projects">/home/student/Projects</option>
                  <option value="/var/log">/var/log</option>
                  <option value="/etc">/etc</option>
                  <option value="/">/</option>
                </select>
              </label>
              <label className="block text-xs">
                <span className="text-slate-500 dark:text-zinc-400">Typed Path Argument</span>
                <input
                  type="text"
                  value={pathInput}
                  onChange={(e) => setPathInput(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 font-mono text-xs text-slate-900 dark:text-zinc-100"
                  placeholder="e.g. ../Documents or /etc/hosts"
                />
              </label>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
              <div>
                <span className="text-slate-500 dark:text-zinc-400">Type: </span>
                <span className="font-medium text-slate-800 dark:text-zinc-200">
                  {pathInput.startsWith('/') ? 'Absolute Path (starts at /)' : 'Relative Path (resolved from pwd)'}
                </span>
              </div>
              <div className="font-mono">
                <span className="text-slate-500 dark:text-zinc-400">Resolves to: </span>
                <span className={resolvedExists ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-amber-600 dark:text-amber-400'}>
                  {resolvedTester} ({resolvedExists ? 'exists' : 'not found'})
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
