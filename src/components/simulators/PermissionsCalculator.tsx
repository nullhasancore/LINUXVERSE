import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface RoleBits {
  r: boolean;
  w: boolean;
  x: boolean;
}

const PRESETS = [
  { label: 'Standard File (0644)', u: 6, g: 4, o: 4, special: 0, target: 'notes.txt', note: 'Owner reads/writes; everyone else can only read.' },
  { label: 'Executable Script (0755)', u: 7, g: 5, o: 5, special: 0, target: 'deploy.sh', note: 'Owner has full access; group/others can read and run.' },
  { label: 'SSH Private Key (0600)', u: 6, g: 0, o: 0, special: 0, target: '~/.ssh/id_ed25519', note: 'Strictly private to owner; SSH refuses looser modes.' },
  { label: 'Shared /tmp Sticky (1777)', u: 7, g: 7, o: 7, special: 1, target: '/tmp', note: 'Anyone can create files, but only file owners can delete their own files.' },
];

function digitToBits(d: number): RoleBits {
  return { r: Boolean(d & 4), w: Boolean(d & 2), x: Boolean(d & 1) };
}

function bitsToDigit(b: RoleBits): number {
  return (b.r ? 4 : 0) + (b.w ? 2 : 0) + (b.x ? 1 : 0);
}

export const PermissionsCalculator: React.FC = () => {
  const [owner, setOwner] = useState<RoleBits>({ r: true, w: true, x: true });
  const [group, setGroup] = useState<RoleBits>({ r: true, w: false, x: true });
  const [others, setOthers] = useState<RoleBits>({ r: true, w: false, x: true });
  const [suid, setSuid] = useState(false);
  const [sgid, setSgid] = useState(false);
  const [sticky, setSticky] = useState(false);
  const [filename, setFilename] = useState('script.sh');
  const [isDir, setIsDir] = useState(false);
  const [copied, setCopied] = useState(false);

  const specialDigit = (suid ? 4 : 0) + (sgid ? 2 : 0) + (sticky ? 1 : 0);
  const uDigit = bitsToDigit(owner);
  const gDigit = bitsToDigit(group);
  const oDigit = bitsToDigit(others);

  const octalFull = specialDigit > 0 ? `${specialDigit}${uDigit}${gDigit}${oDigit}` : `${uDigit}${gDigit}${oDigit}`;

  const fmtTriad = (b: RoleBits, specialOn: boolean, execChar: string, noExecChar: string) => {
    const xChar = specialOn ? (b.x ? execChar : noExecChar) : b.x ? 'x' : '-';
    return `${b.r ? 'r' : '-'}${b.w ? 'w' : '-'}${xChar}`;
  };

  const symbolic = `${isDir ? 'd' : '-'}${fmtTriad(owner, suid, 's', 'S')}${fmtTriad(group, sgid, 's', 'S')}${fmtTriad(others, sticky, 't', 'T')}`;
  const chmodCommand = `chmod ${octalFull} ${filename || 'file.txt'}`;

  const copyCmd = () => {
    navigator.clipboard?.writeText(chmodCommand);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  const applyPreset = (p: (typeof PRESETS)[number]) => {
    setOwner(digitToBits(p.u));
    setGroup(digitToBits(p.g));
    setOthers(digitToBits(p.o));
    setSuid(Boolean(p.special & 4));
    setSgid(Boolean(p.special & 2));
    setSticky(Boolean(p.special & 1));
    setFilename(p.target);
    setIsDir(p.target === '/tmp');
  };

  const roles: { title: string; subtitle: string; state: RoleBits; setter: React.Dispatch<React.SetStateAction<RoleBits>>; digit: number }[] = [
    { title: 'Owner (u)', subtitle: 'File creator/owner', state: owner, setter: setOwner, digit: uDigit },
    { title: 'Group (g)', subtitle: 'Assigned team group', state: group, setter: setGroup, digit: gDigit },
    { title: 'Others (o)', subtitle: 'Everyone else', state: others, setter: setOthers, digit: oDigit },
  ];

  return (
    <div className="space-y-6">
      {/* Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">Presets:</span>
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => applyPreset(p)}
            className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-emerald-500/60 text-xs font-medium text-slate-700 dark:text-zinc-200 transition-colors"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Live Output Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5">
        <div>
          <div className="text-xs text-slate-500 dark:text-zinc-400">Octal Mode</div>
          <div className="mt-1 font-mono text-3xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {octalFull}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500 dark:text-zinc-400">Symbolic Representation</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-slate-900 dark:text-zinc-100 tracking-wider">
            {symbolic}
          </div>
        </div>
        <div className="flex flex-col justify-between">
          <div className="text-xs text-slate-500 dark:text-zinc-400">Generated Command</div>
          <div className="mt-1 flex items-center justify-between gap-2 rounded-lg bg-[#0D1117] px-3 py-2 border border-zinc-800">
            <code className="font-mono text-xs text-emerald-300 truncate">{chmodCommand}</code>
            <button
              type="button"
              onClick={copyCmd}
              aria-label="Copy chmod command"
              className="text-zinc-400 hover:text-emerald-300 shrink-0"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Permission Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {roles.map((role) => (
          <div
            key={role.title}
            className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-sm text-slate-900 dark:text-zinc-100">{role.title}</h4>
                <p className="text-xs text-slate-500 dark:text-zinc-400">{role.subtitle}</p>
              </div>
              <span className="font-mono text-lg font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {role.digit}
              </span>
            </div>

            <div className="space-y-2">
              {([
                { key: 'r', label: 'Read (4)', desc: isDir ? 'List directory contents' : 'View file text' },
                { key: 'w', label: 'Write (2)', desc: isDir ? 'Create/delete files inside' : 'Edit file contents' },
                { key: 'x', label: 'Execute (1)', desc: isDir ? 'cd into directory' : 'Run as program/script' },
              ] as const).map((bit) => (
                <label
                  key={bit.key}
                  className="flex items-start gap-2.5 p-2 rounded-lg border border-zinc-200/70 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800/40 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={role.state[bit.key]}
                    onChange={(e) => role.setter((prev) => ({ ...prev, [bit.key]: e.target.checked }))}
                    className="mt-0.5 h-4 w-4 accent-emerald-600 rounded"
                  />
                  <div className="text-xs">
                    <div className="font-medium text-slate-900 dark:text-zinc-100">{bit.label}</div>
                    <div className="text-slate-500 dark:text-zinc-400">{bit.desc}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Special Bits & File Options */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        <div className="flex flex-wrap gap-4">
          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-zinc-300 cursor-pointer">
            <input type="checkbox" checked={suid} onChange={(e) => setSuid(e.target.checked)} className="h-4 w-4 accent-emerald-600" />
            <span>SUID (4000)</span>
          </label>
          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-zinc-300 cursor-pointer">
            <input type="checkbox" checked={sgid} onChange={(e) => setSgid(e.target.checked)} className="h-4 w-4 accent-emerald-600" />
            <span>SGID (2000)</span>
          </label>
          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-zinc-300 cursor-pointer">
            <input type="checkbox" checked={sticky} onChange={(e) => setSticky(e.target.checked)} className="h-4 w-4 accent-emerald-600" />
            <span>Sticky Bit (1000)</span>
          </label>
          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-zinc-300 cursor-pointer">
            <input type="checkbox" checked={isDir} onChange={(e) => setIsDir(e.target.checked)} className="h-4 w-4 accent-emerald-600" />
            <span>Directory (d)</span>
          </label>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-500 dark:text-zinc-400 shrink-0" htmlFor="perm-target">
            Target name:
          </label>
          <input
            id="perm-target"
            type="text"
            value={filename}
            onChange={(e) => setFilename(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-1.5 font-mono text-xs text-slate-900 dark:text-zinc-100"
          />
        </div>
      </div>

      {/* Plain-English Security Assessment */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/50 p-4 text-xs text-slate-700 dark:text-zinc-300 space-y-1">
        <div className="font-semibold text-slate-900 dark:text-zinc-100">Plain-English Summary</div>
        <p>
          • Owner can{' '}
          {[owner.r && 'read', owner.w && 'write', owner.x && 'execute'].filter(Boolean).join(', ') || 'do nothing'}.
          Group can{' '}
          {[group.r && 'read', group.w && 'write', group.x && 'execute'].filter(Boolean).join(', ') || 'do nothing'}.
          Others can{' '}
          {[others.r && 'read', others.w && 'write', others.x && 'execute'].filter(Boolean).join(', ') || 'do nothing'}.
        </p>
        {others.w && !sticky && (
          <p className="text-amber-700 dark:text-amber-400 font-medium">
            Caution: Write permission is granted to "Others". Any user on the machine can modify or overwrite this {isDir ? 'directory' : 'file'}.
          </p>
        )}
      </div>
    </div>
  );
};
