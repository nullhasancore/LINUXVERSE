import React, { useMemo, useState } from 'react';
import { Globe, Play, Server } from 'lucide-react';

function ipToInt(ip: string): number {
  const parts = ip.split('.').map((n) => parseInt(n, 10));
  if (parts.length !== 4 || parts.some((p) => isNaN(p) || p < 0 || p > 255)) return 0;
  return ((parts[0] << 24) >>> 0) + (parts[1] << 16) + (parts[2] << 8) + parts[3];
}

function intToIp(num: number): string {
  return [(num >>> 24) & 255, (num >>> 16) & 255, (num >>> 8) & 255, num & 255].join('.');
}

const PORTS = [
  { port: 22, proto: 'TCP', service: 'SSH', desc: 'Encrypted remote shell & SFTP file transfer' },
  { port: 53, proto: 'UDP/TCP', service: 'DNS', desc: 'Domain name to IP resolution' },
  { port: 80, proto: 'TCP', service: 'HTTP', desc: 'Unencrypted web traffic' },
  { port: 443, proto: 'TCP', service: 'HTTPS', desc: 'TLS-encrypted web & API traffic' },
  { port: 5432, proto: 'TCP', service: 'PostgreSQL', desc: 'Relational database engine (keep internal)' },
];

export const NetworkingPlayground: React.FC = () => {
  const [ipInput, setIpInput] = useState('10.0.2.15');
  const [cidr, setCidr] = useState(24);
  const [dnsTarget, setDnsTarget] = useState('api.linuxverse.edu');
  const [dnsStep, setDnsStep] = useState<number>(4);
  const [pingResult, setPingResult] = useState<string>('');

  const subnetInfo = useMemo(() => {
    const ipInt = ipToInt(ipInput);
    const mask = cidr === 0 ? 0 : (0xffffffff << (32 - cidr)) >>> 0;
    const network = (ipInt & mask) >>> 0;
    const broadcast = (network | (~mask >>> 0)) >>> 0;
    const totalHosts = cidr >= 31 ? Math.pow(2, 32 - cidr) : Math.max(0, Math.pow(2, 32 - cidr) - 2);
    return {
      network: intToIp(network),
      mask: intToIp(mask),
      broadcast: intToIp(broadcast),
      firstHost: cidr >= 31 ? intToIp(network) : intToIp(network + 1),
      lastHost: cidr >= 31 ? intToIp(broadcast) : intToIp(broadcast - 1),
      totalHosts,
    };
  }, [ipInput, cidr]);

  const simulateDnsAndPing = () => {
    setDnsStep(0);
    setTimeout(() => setDnsStep(1), 180);
    setTimeout(() => setDnsStep(2), 380);
    setTimeout(() => setDnsStep(3), 580);
    setTimeout(() => {
      setDnsStep(4);
      setPingResult(
        `Resolved ${dnsTarget} -> 93.184.216.34 via 1.1.1.1:53\n` +
          `64 bytes from 93.184.216.34: icmp_seq=1 ttl=57 time=12.3 ms\n` +
          `64 bytes from 93.184.216.34: icmp_seq=2 ttl=57 time=11.9 ms\n` +
          `0% packet loss — Route: ${ipInput} -> Gateway ${subnetInfo.firstHost} -> Internet`
      );
    }, 780);
  };

  const dnsHops = [
    { title: '1. /etc/hosts', detail: 'Check local static host overrides' },
    { title: '2. Resolver (1.1.1.1)', detail: 'Recursive DNS query over UDP:53' },
    { title: '3. Authoritative NS', detail: 'Returns A record 93.184.216.34' },
    { title: '4. Gateway & TCP/ICMP', detail: `Packets route via ${subnetInfo.firstHost}` },
  ];

  return (
    <div className="space-y-6">
      {/* Two-column CIDR + DNS Packet Flow */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 space-y-4">
          <h4 className="font-semibold text-sm text-slate-900 dark:text-zinc-100">
            IP & CIDR Subnet Calculator
          </h4>
          <div className="space-y-3">
            <label className="block text-xs">
              <span className="text-slate-500 dark:text-zinc-400">Interface IPv4 Address</span>
              <input
                type="text"
                value={ipInput}
                onChange={(e) => setIpInput(e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 font-mono text-xs text-slate-900 dark:text-zinc-100"
              />
            </label>
            <label className="block text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-zinc-400">CIDR Prefix Length</span>
                <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">/{cidr}</span>
              </div>
              <input
                type="range"
                min={8}
                max={30}
                value={cidr}
                onChange={(e) => setCidr(parseInt(e.target.value, 10))}
                className="mt-2 w-full accent-emerald-600"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800 text-xs font-mono tabular-nums">
            <div>
              <div className="text-slate-500 dark:text-zinc-400">Subnet Mask</div>
              <div className="text-slate-900 dark:text-zinc-100">{subnetInfo.mask}</div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-zinc-400">Network ID</div>
              <div className="text-slate-900 dark:text-zinc-100">{subnetInfo.network}</div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-zinc-400">Usable Range</div>
              <div className="text-emerald-600 dark:text-emerald-400">{subnetInfo.firstHost} – {subnetInfo.lastHost}</div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-zinc-400">Usable Hosts</div>
              <div className="text-slate-900 dark:text-zinc-100">{subnetInfo.totalHosts.toLocaleString()}</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-semibold text-sm text-slate-900 dark:text-zinc-100 flex items-center gap-2">
              <Globe className="w-4 h-4 text-emerald-500" />
              DNS Resolution & Packet Flow Simulator
            </h4>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={dnsTarget}
                onChange={(e) => setDnsTarget(e.target.value)}
                aria-label="Hostname to resolve"
                className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-1.5 font-mono text-xs text-slate-900 dark:text-zinc-100"
              />
              <button
                type="button"
                onClick={simulateDnsAndPing}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium transition-colors whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" />
                Trace & Ping
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            {dnsHops.map((hop, idx) => {
              const active = dnsStep >= idx + 1;
              return (
                <div
                  key={hop.title}
                  className={`p-3 rounded-lg border transition-colors ${
                    active
                      ? 'border-emerald-500/60 bg-emerald-500/10'
                      : 'border-zinc-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950/60 opacity-60'
                  }`}
                >
                  <div className="text-xs font-semibold text-slate-900 dark:text-zinc-100">{hop.title}</div>
                  <div className="mt-1 text-[11px] text-slate-600 dark:text-zinc-400">{hop.detail}</div>
                </div>
              );
            })}
          </div>

          <pre className="p-3 rounded-lg bg-[#0D1117] text-emerald-300 font-mono text-xs overflow-x-auto min-h-[84px]">
            {pingResult || 'Click "Trace & Ping" to visualize DNS resolution and ICMP packet delivery.'}
          </pre>
        </div>
      </div>

      {/* Common Ports & Protocols */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5">
        <div className="flex items-center gap-2 mb-3">
          <Server className="w-4 h-4 text-emerald-500" />
          <h4 className="font-semibold text-sm text-slate-900 dark:text-zinc-100">
            Essential Linux Network Ports (ss -tulnp)
          </h4>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {PORTS.map((item) => (
            <div key={item.port} className="p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950/60">
              <div className="font-mono text-sm font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                :{item.port} · {item.proto}
              </div>
              <div className="mt-0.5 text-xs font-semibold text-slate-900 dark:text-zinc-100">{item.service}</div>
              <div className="mt-1 text-[11px] text-slate-600 dark:text-zinc-400">{item.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
