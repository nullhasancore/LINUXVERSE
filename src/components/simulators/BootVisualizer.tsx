import React, { useEffect, useState } from 'react';
import { ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';

interface BootStage {
  id: number;
  name: string;
  short: string;
  happens: string;
  keyPath: string;
  sampleLog: string;
}

const BOOT_STAGES: BootStage[] = [
  {
    id: 0,
    name: '1. BIOS / UEFI Firmware',
    short: 'POST & Hardware Check',
    happens: 'Power-On Self Test checks CPU, RAM, and storage, then reads the EFI System Partition to hand off execution to the bootloader.',
    keyPath: '/boot/efi/EFI/ubuntu/grubx64.efi',
    sampleLog: 'UEFI v2.80: Memory test passed (8192 MB). Loading EFI boot entry 0001...',
  },
  {
    id: 1,
    name: '2. Bootloader (GRUB2)',
    short: 'Kernel Selection',
    happens: 'GRUB displays the OS menu, reads /boot/grub/grub.cfg, loads the compressed Linux kernel image (vmlinuz) and initramfs into RAM.',
    keyPath: '/boot/grub/grub.cfg',
    sampleLog: 'GRUB2: Loading Linux 6.8.0-generic and initial ramdisk...',
  },
  {
    id: 2,
    name: '3. Linux Kernel Initialization',
    short: 'CPU, Memory & Drivers',
    happens: 'The kernel decompresses itself in memory, sets up virtual memory paging, detects CPU cores, and mounts the temporary initramfs.',
    keyPath: '/boot/vmlinuz-6.8.0-generic',
    sampleLog: 'kernel: [    0.000000] Linux version 6.8.0-linuxverse #1 SMP PREEMPT_DYNAMIC',
  },
  {
    id: 3,
    name: '4. Initramfs Stage',
    short: 'Temporary Root Drivers',
    happens: 'Provides storage, RAID, LVM, and encryption drivers needed to unlock and mount the real root partition (/dev/sda2) cleanly.',
    keyPath: '/boot/initrd.img-6.8.0-generic',
    sampleLog: 'initramfs: Unlocked UUID=a1b2-c3d4; mounting /dev/sda2 as ext4 root...',
  },
  {
    id: 4,
    name: '5. systemd (PID 1)',
    short: 'First User-Space Process',
    happens: 'Kernel passes control to /sbin/init (systemd), which mounts filesystems listed in /etc/fstab and establishes targets.',
    keyPath: '/etc/fstab -> /lib/systemd/systemd',
    sampleLog: 'systemd[1]: systemd 255 running in system mode. Reached target Local File Systems.',
  },
  {
    id: 5,
    name: '6. System Services & Daemons',
    short: 'Networking, SSH, Nginx',
    happens: 'systemd launches enabled services in parallel—network interfaces, journald, sshd, cron, and web/database servers.',
    keyPath: '/etc/systemd/system/multi-user.target.wants/',
    sampleLog: 'systemd[1]: Started OpenBSD Secure Shell server (sshd) & nginx.service.',
  },
  {
    id: 6,
    name: '7. Login Prompt & Shell',
    short: 'Ready for User Session',
    happens: 'getty/sshd presents a login prompt. After authentication, Linux launches /bin/bash inside your home directory.',
    keyPath: '/home/student/.bashrc',
    sampleLog: 'linuxverse login: student (authenticated) -> Launching /bin/bash',
  },
];

export const BootVisualizer: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => {
        if (prev >= BOOT_STAGES.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1500);
    return () => clearInterval(timer);
  }, [playing]);

  const stage = BOOT_STAGES[activeIdx];

  return (
    <div className="space-y-6">
      {/* Playback Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (activeIdx >= BOOT_STAGES.length - 1) setActiveIdx(0);
              setPlaying((p) => !p);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {playing ? 'Pause Boot' : 'Animate Boot'}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setActiveIdx((i) => Math.min(BOOT_STAGES.length - 1, i + 1));
            }}
            disabled={activeIdx >= BOOT_STAGES.length - 1}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs font-medium text-slate-700 dark:text-zinc-200 disabled:opacity-40"
          >
            Step Forward
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setActiveIdx(0);
            }}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs font-medium text-slate-700 dark:text-zinc-200"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        <div className="text-xs font-mono text-slate-500 dark:text-zinc-400 tabular-nums">
          Stage {activeIdx + 1} of {BOOT_STAGES.length}
        </div>
      </div>

      {/* 7-Stage Pipeline */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2">
        {BOOT_STAGES.map((s, idx) => {
          const isCurrent = idx === activeIdx;
          const isDone = idx < activeIdx;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setPlaying(false);
                setActiveIdx(idx);
              }}
              className={`p-3 rounded-xl border text-left transition-all ${
                isCurrent
                  ? 'border-emerald-500 bg-emerald-500/15 ring-1 ring-emerald-500'
                  : isDone
                  ? 'border-emerald-500/40 bg-emerald-500/5 text-slate-800 dark:text-zinc-200'
                  : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 opacity-70 hover:opacity-100'
              }`}
            >
              <div className="text-xs font-semibold text-slate-900 dark:text-zinc-100">{s.name}</div>
              <div className="mt-1 text-[11px] text-slate-500 dark:text-zinc-400">{s.short}</div>
            </button>
          );
        })}
      </div>

      {/* Active Stage Deep Inspection */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-base font-semibold text-slate-900 dark:text-zinc-100">{stage.name}</h4>
          <code className="text-xs font-mono text-emerald-700 dark:text-emerald-400">{stage.keyPath}</code>
        </div>
        <p className="text-sm text-slate-700 dark:text-zinc-300 leading-relaxed">{stage.happens}</p>
        <pre className="rounded-lg bg-[#0D1117] text-emerald-300 font-mono text-xs p-3 overflow-x-auto">
          {stage.sampleLog}
        </pre>
      </div>
    </div>
  );
};
