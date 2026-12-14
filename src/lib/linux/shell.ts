import {
  VfsNode,
  applySymbolicChmod,
  cloneVfs,
  createInitialVfs,
  formatPermissions,
  getNode,
  getParentAndName,
  resolvePath,
} from './vfs';
import { VirtualSystemState, createInitialSystemState } from './systemState';
import { COMMAND_REFERENCE } from '../../data/commands';

export interface ShellSessionState {
  vfs: VfsNode;
  sys: VirtualSystemState;
  cwd: string;
  home: string;
  user: string;
  env: Record<string, string>;
  aliases: Record<string, string>;
  history: string[];
  lastExitCode: number;
}

export interface CommandResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  clear?: boolean;
  nextState: ShellSessionState;
}

export function createInitialShellSession(): ShellSessionState {
  return {
    vfs: createInitialVfs(),
    sys: createInitialSystemState(),
    cwd: '/home/student',
    home: '/home/student',
    user: 'student',
    env: {
      USER: 'student',
      HOME: '/home/student',
      OLDPWD: '/home/student',
      SHELL: '/bin/bash',
      PATH: '/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin',
      TERM: 'xterm-256color',
      LANG: 'en_US.UTF-8',
    },
    aliases: {
      ll: 'ls -la',
      la: 'ls -a',
    },
    history: [],
    lastExitCode: 0,
  };
}

function canReadNode(node: VfsNode, user: string): boolean {
  if (user === 'root') return true;
  const clean = node.permissions.padStart(4, '0').slice(-4);
  const u = parseInt(clean[1], 10);
  const g = parseInt(clean[2], 10);
  const o = parseInt(clean[3], 10);
  if (node.owner === user) return Boolean(u & 4);
  // student is member of student, sudo, docker, and adm (Ubuntu default for log reading)
  const userGroups = user === 'student' ? ['student', 'sudo', 'docker', 'adm'] : [user];
  if (userGroups.includes(node.group)) return Boolean(g & 4);
  return Boolean(o & 4);
}

function canWriteNode(node: VfsNode, user: string): boolean {
  if (user === 'root') return true;
  const clean = node.permissions.padStart(4, '0').slice(-4);
  const u = parseInt(clean[1], 10);
  const g = parseInt(clean[2], 10);
  const o = parseInt(clean[3], 10);
  if (node.owner === user) return Boolean(u & 2);
  const userGroups = user === 'student' ? ['student', 'sudo', 'docker'] : [user];
  if (userGroups.includes(node.group)) return Boolean(g & 2);
  return Boolean(o & 2);
}

function resolveSymlinkNode(
  vfs: VfsNode,
  node: VfsNode,
  parentPath: string,
  depth = 0
): VfsNode | null {
  if (node.type !== 'symlink' || !node.target || depth > 5) return node;
  const resolved = resolvePath(parentPath, node.target, '/home/student');
  const targetNode = getNode(vfs, resolved);
  if (!targetNode) return null;
  if (targetNode.type === 'symlink') {
    const { parentPath: nextParent } = getParentAndName(vfs, resolved);
    return resolveSymlinkNode(vfs, targetNode, nextParent, depth + 1);
  }
  return targetNode;
}

function tokenizeCommand(input: string): string[] {
  const tokens: string[] = [];
  let current = '';
  let quote: '"' | "'" | null = null;
  let escaped = false;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (escaped) {
      if (quote === '"' && ch !== '"' && ch !== '\\' && ch !== '$' && ch !== '`') {
        current += '\\' + ch;
      } else {
        current += ch;
      }
      escaped = false;
      continue;
    }
    if (ch === '\\' && quote !== "'") {
      escaped = true;
      continue;
    }
    if ((ch === '"' || ch === "'") && (!quote || quote === ch)) {
      quote = quote === ch ? null : ch;
      continue;
    }
    if (!quote && /\s/.test(ch)) {
      if (current.length > 0) {
        tokens.push(current);
        current = '';
      }
      continue;
    }
    if (!quote && (ch === '|' || ch === '>' || ch === '<' || ch === ';')) {
      if (ch === '>' && (current === '2' || current === '1')) {
        const prefix = current;
        current = '';
        if (input[i + 1] === '>') {
          tokens.push(`${prefix}>>`);
          i++;
        } else {
          tokens.push(`${prefix}>`);
        }
        continue;
      }
      if (current.length > 0) {
        tokens.push(current);
        current = '';
      }
      if (ch === '>' && input[i + 1] === '>') {
        tokens.push('>>');
        i++;
      } else {
        tokens.push(ch);
      }
      continue;
    }
    current += ch;
  }
  if (current.length > 0) tokens.push(current);
  return tokens;
}

function splitChainedCommands(input: string): { cmd: string; op: 'start' | '&&' | '||' | ';' }[] {
  const segments: { cmd: string; op: 'start' | '&&' | '||' | ';' }[] = [];
  let current = '';
  let quote: '"' | "'" | null = null;
  let nextOp: 'start' | '&&' | '||' | ';' = 'start';

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if ((ch === '"' || ch === "'") && (!quote || quote === ch)) {
      quote = quote === ch ? null : ch;
      current += ch;
      continue;
    }
    if (!quote) {
      if (ch === '&' && input[i + 1] === '&') {
        segments.push({ cmd: current.trim(), op: nextOp });
        nextOp = '&&';
        current = '';
        i++;
        continue;
      }
      if (ch === '|' && input[i + 1] === '|') {
        segments.push({ cmd: current.trim(), op: nextOp });
        nextOp = '||';
        current = '';
        i++;
        continue;
      }
      if (ch === ';') {
        segments.push({ cmd: current.trim(), op: nextOp });
        nextOp = ';';
        current = '';
        continue;
      }
    }
    current += ch;
  }
  if (current.trim()) {
    segments.push({ cmd: current.trim(), op: nextOp });
  }
  return segments;
}

function splitPipeline(segment: string): string[] {
  const parts: string[] = [];
  let current = '';
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < segment.length; i++) {
    const ch = segment[i];
    if ((ch === '"' || ch === "'") && (!quote || quote === ch)) {
      quote = quote === ch ? null : ch;
      current += ch;
      continue;
    }
    if (!quote && ch === '|') {
      parts.push(current.trim());
      current = '';
      continue;
    }
    current += ch;
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function expandVars(text: string, state: ShellSessionState): string {
  return text.replace(/\$(\?|#|@|\d+|\w+|\{\w+\})/g, (_, name: string) => {
    const key = name.replace(/[{}]/g, '');
    if (key === '?') return String(state.lastExitCode);
    if (key === 'PWD') return state.cwd;
    if (key === 'HOME') return state.home;
    if (key === 'USER') return state.user;
    return state.env[key] ?? '';
  });
}

function expandGlobs(tokens: string[], state: ShellSessionState): string[] {
  const result: string[] = [];
  for (const tok of tokens) {
    if (!tok.includes('*') || tok.startsWith('-')) {
      result.push(tok);
      continue;
    }
    const dirPart = tok.includes('/') ? tok.slice(0, tok.lastIndexOf('/')) || '/' : '.';
    const pattern = tok.includes('/') ? tok.slice(tok.lastIndexOf('/') + 1) : tok;
    const absDir = resolvePath(state.cwd, dirPart, state.home);
    const dirNode = getNode(state.vfs, absDir);
    if (!dirNode || dirNode.type !== 'dir' || !dirNode.children) {
      result.push(tok);
      continue;
    }
    const regex = new RegExp('^' + pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$');
    const matches = Object.keys(dirNode.children)
      .filter((name) => !name.startsWith('.') && regex.test(name))
      .sort()
      .map((name) => (dirPart === '.' ? name : `${dirPart === '/' ? '' : dirPart}/${name}`));
    if (matches.length > 0) {
      result.push(...matches);
    } else {
      result.push(tok);
    }
  }
  return result;
}

function writeVfsFile(
  vfs: VfsNode,
  absPath: string,
  content: string,
  append: boolean,
  user: string
): { ok: boolean; error?: string } {
  const { parent, name } = getParentAndName(vfs, absPath);
  if (!parent || parent.type !== 'dir' || !parent.children) {
    return { ok: false, error: `No such file or directory: ${absPath}` };
  }
  if (!canWriteNode(parent, user)) {
    return { ok: false, error: `${absPath}: Permission denied` };
  }
  const existing = parent.children[name];
  if (existing && existing.type === 'dir') {
    return { ok: false, error: `Is a directory: ${absPath}` };
  }
  if (existing) {
    if (!canWriteNode(existing, user)) {
      return { ok: false, error: `${absPath}: Permission denied` };
    }
    existing.content = append ? (existing.content || '') + content : content;
    existing.mtime = 'Dec 13 16:18';
  } else {
    parent.children[name] = {
      name,
      type: 'file',
      permissions: '0644',
      owner: user,
      group: user,
      content,
      mtime: 'Dec 13 16:18',
      inode: Math.floor(2000 + Math.random() * 8000),
    };
  }
  return { ok: true };
}

function computeNodeSize(node: VfsNode): number {
  if (node.type === 'file') return Math.max(512, (node.content || '').length);
  if (node.type === 'symlink') return (node.target || '').length;
  let total = 4096;
  for (const child of Object.values(node.children || {})) {
    total += computeNodeSize(child);
  }
  return total;
}

function formatSizeHuman(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)}M`;
  return `${Math.max(1, Math.ceil(bytes / 1024))}K`;
}

function collectFilesRecursively(node: VfsNode, basePath: string): { path: string; node: VfsNode }[] {
  const results: { path: string; node: VfsNode }[] = [];
  if (node.type === 'file') {
    results.push({ path: basePath, node });
  } else if (node.type === 'dir' && node.children) {
    for (const child of Object.values(node.children).sort((a, b) => a.name.localeCompare(b.name))) {
      const childPath = basePath === '/' ? `/${child.name}` : `${basePath}/${child.name}`;
      results.push(...collectFilesRecursively(child, childPath));
    }
  }
  return results;
}

function executeSingleCommand(
  rawStage: string,
  stdin: string,
  state: ShellSessionState
): { stdout: string; stderr: string; exitCode: number; clear?: boolean; nextState: ShellSessionState } {
  const nextState: ShellSessionState = {
    ...state,
    vfs: cloneVfs(state.vfs),
    sys: {
      ...state.sys,
      processes: state.sys.processes.map((p) => ({ ...p })),
      packages: state.sys.packages.map((p) => ({ ...p })),
      services: state.sys.services.map((s) => ({ ...s })),
    },
    env: { ...state.env },
    aliases: { ...state.aliases },
  };

  const stage = rawStage.trim();
  if (!stage || stage.startsWith('#')) {
    return { stdout: '', stderr: '', exitCode: 0, nextState };
  }

  // Handle simple variable assignment like FOO=bar
  const assignMatch = stage.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
  if (assignMatch && !stage.includes(' ')) {
    const val = expandVars(assignMatch[2].replace(/^['"]|['"]$/g, ''), nextState);
    nextState.env[assignMatch[1]] = val;
    return { stdout: '', stderr: '', exitCode: 0, nextState };
  }

  // Parse redirections
  let outRedirect: { path: string; append: boolean } | null = null;
  let errToNull = false;
  let inRedirectPath: string | null = null;

  let tokens = tokenizeCommand(stage);
  if (tokens.length === 0) return { stdout: '', stderr: '', exitCode: 0, nextState };

  // Expand aliases on first token
  if (nextState.aliases[tokens[0]]) {
    const expandedAlias = tokenizeCommand(nextState.aliases[tokens[0]]);
    tokens = [...expandedAlias, ...tokens.slice(1)];
  }

  const cleanedTokens: string[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t === '2>/dev/null') {
      errToNull = true;
      continue;
    }
    if ((t === '2>' || t === '2>>') && tokens[i + 1]) {
      if (tokens[i + 1] === '/dev/null') {
        errToNull = true;
      }
      i++;
      continue;
    }
    if ((t === '>' || t === '>>' || t === '1>' || t === '1>>') && tokens[i + 1]) {
      outRedirect = { path: tokens[i + 1], append: t.endsWith('>>') };
      i++;
      continue;
    }
    if (t === '<' && tokens[i + 1]) {
      inRedirectPath = tokens[i + 1];
      i++;
      continue;
    }
    cleanedTokens.push(expandVars(t, nextState));
  }

  const expandedTokens = expandGlobs(cleanedTokens, nextState);
  if (expandedTokens.length === 0) {
    return { stdout: '', stderr: '', exitCode: 0, nextState };
  }

  if (inRedirectPath) {
    const absIn = resolvePath(nextState.cwd, inRedirectPath, nextState.home);
    const node = getNode(nextState.vfs, absIn);
    if (!node || node.type !== 'file') {
      return {
        stdout: '',
        stderr: `bash: ${inRedirectPath}: No such file or directory`,
        exitCode: 1,
        nextState,
      };
    }
    if (!canReadNode(node, nextState.user)) {
      return {
        stdout: '',
        stderr: `bash: ${inRedirectPath}: Permission denied`,
        exitCode: 1,
        nextState,
      };
    }
    stdin = node.content || '';
  }

  const cmd = expandedTokens[0];
  const args = expandedTokens.slice(1);
  const flags = new Set<string>();
  const positional: string[] = [];

  for (const a of args) {
    if (a.startsWith('--')) {
      flags.add(a);
    } else if (a.startsWith('-') && a.length > 1) {
      for (const ch of a.slice(1)) flags.add(`-${ch}`);
    } else {
      positional.push(a);
    }
  }

  let stdout = '';
  let stderr = '';
  let exitCode = 0;
  let clear = false;

  const finalize = () => {
    if (errToNull) stderr = '';
    if (outRedirect && exitCode === 0) {
      if (outRedirect.path === '/dev/null') {
        stdout = '';
      } else {
        const absOut = resolvePath(nextState.cwd, outRedirect.path, nextState.home);
        const res = writeVfsFile(
          nextState.vfs,
          absOut,
          stdout + (stdout && !stdout.endsWith('\n') ? '\n' : ''),
          outRedirect.append,
          nextState.user
        );
        if (!res.ok) {
          stderr = `bash: ${res.error}`;
          exitCode = 1;
        }
        stdout = '';
      }
    }
    return { stdout, stderr, exitCode, clear, nextState };
  };

  switch (cmd) {
    case 'clear': {
      clear = true;
      return finalize();
    }

    case 'pwd': {
      stdout = nextState.cwd + '\n';
      return finalize();
    }

    case 'whoami': {
      stdout = nextState.user + '\n';
      return finalize();
    }

    case 'hostname': {
      stdout = nextState.sys.hostname + '\n';
      return finalize();
    }

    case 'id': {
      const uid = nextState.user === 'root' ? 0 : 1000;
      stdout =
        uid === 0
          ? 'uid=0(root) gid=0(root) groups=0(root)\n'
          : 'uid=1000(student) gid=1000(student) groups=1000(student),27(sudo),998(docker)\n';
      return finalize();
    }

    case 'groups': {
      stdout = nextState.user === 'root' ? 'root\n' : 'student sudo docker\n';
      return finalize();
    }

    case 'uname': {
      if (flags.has('-a')) {
        stdout = `Linux ${nextState.sys.hostname} 6.8.0-linuxverse #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux\n`;
      } else if (flags.has('-r')) {
        stdout = '6.8.0-linuxverse\n';
      } else if (flags.has('-m')) {
        stdout = 'x86_64\n';
      } else {
        stdout = 'Linux\n';
      }
      return finalize();
    }

    case 'date': {
      stdout = new Date().toUTCString() + '\n';
      return finalize();
    }

    case 'uptime': {
      stdout = ' 16:18:00 up 4 days,  3:51,  1 user,  load average: 0.18, 0.24, 0.19\n';
      return finalize();
    }

    case 'echo': {
      const noNewline = flags.has('-n');
      const interpretEscapes = flags.has('-e');
      let text = args.filter((a) => a !== '-n' && a !== '-e').join(' ');
      if (interpretEscapes) {
        text = text.replace(/\\n/g, '\n').replace(/\\t/g, '\t');
      }
      stdout = text + (noNewline ? '' : '\n');
      return finalize();
    }

    case 'printf': {
      const text = args.join(' ').replace(/\\n/g, '\n').replace(/\\t/g, '\t');
      stdout = text;
      return finalize();
    }

    case 'env':
    case 'printenv': {
      if (positional[0]) {
        const val = nextState.env[positional[0]];
        if (val !== undefined) stdout = val + '\n';
        else exitCode = 1;
      } else {
        stdout =
          Object.entries({ ...nextState.env, PWD: nextState.cwd })
            .map(([k, v]) => `${k}=${v}`)
            .join('\n') + '\n';
      }
      return finalize();
    }

    case 'export': {
      for (const a of positional) {
        const eq = a.indexOf('=');
        if (eq > 0) {
          nextState.env[a.slice(0, eq)] = a.slice(eq + 1);
        }
      }
      return finalize();
    }

    case 'alias': {
      if (positional.length === 0) {
        stdout =
          Object.entries(nextState.aliases)
            .map(([k, v]) => `alias ${k}='${v}'`)
            .join('\n') + '\n';
      } else {
        for (const a of positional) {
          const eq = a.indexOf('=');
          if (eq > 0) {
            nextState.aliases[a.slice(0, eq)] = a.slice(eq + 1);
          }
        }
      }
      return finalize();
    }

    case 'cd': {
      const rawTarget = args[0] === '-' ? nextState.env.OLDPWD || nextState.home : positional[0] || nextState.home;
      const abs = resolvePath(nextState.cwd, rawTarget, nextState.home);
      const node = getNode(nextState.vfs, abs);
      if (!node) {
        stderr = `cd: ${rawTarget}: No such file or directory`;
        exitCode = 1;
      } else if (node.type !== 'dir') {
        stderr = `cd: ${rawTarget}: Not a directory`;
        exitCode = 1;
      } else if (!canReadNode(node, nextState.user)) {
        stderr = `cd: ${rawTarget}: Permission denied`;
        exitCode = 1;
      } else {
        nextState.env.OLDPWD = nextState.cwd;
        nextState.cwd = abs;
        nextState.env.PWD = abs;
        if (args[0] === '-') stdout = abs + '\n';
      }
      return finalize();
    }

    case 'ls': {
      const showAll = flags.has('-a');
      const longFmt = flags.has('-l');
      const human = flags.has('-h');
      const recursive = flags.has('-R');
      const targets = positional.length > 0 ? positional : ['.'];
      const chunks: string[] = [];

      const renderDir = (dirNode: VfsNode, label: string) => {
        if (!canReadNode(dirNode, nextState.user)) {
          stderr += `ls: cannot open directory '${label}': Permission denied\n`;
          exitCode = 2;
          return;
        }
        const entries = Object.values(dirNode.children || {})
          .filter((child) => showAll || !child.name.startsWith('.'))
          .sort((a, b) => a.name.localeCompare(b.name));

        if (targets.length > 1 || recursive) chunks.push(`${label}:`);
        if (longFmt) {
          if (showAll) {
            chunks.push(`drwxr-xr-x 2 ${dirNode.owner.padEnd(7)} ${dirNode.group.padEnd(7)}  4096 ${dirNode.mtime} .`);
            chunks.push(`drwxr-xr-x 2 root    root     4096 ${dirNode.mtime} ..`);
          }
          for (const entry of entries) {
            const rawSize = entry.type === 'dir' ? 4096 : (entry.content || '').length;
            const sizeStr = human && rawSize >= 1024 ? `${(rawSize / 1024).toFixed(1)}K` : String(rawSize);
            const suffix = entry.type === 'symlink' && entry.target ? ` -> ${entry.target}` : '';
            chunks.push(
              `${formatPermissions(entry.type, entry.permissions)} 1 ${entry.owner.padEnd(7)} ${entry.group.padEnd(7)} ${sizeStr.padStart(5)} ${entry.mtime} ${entry.name}${suffix}`
            );
          }
        } else {
          const line = entries.map((e) => (e.type === 'dir' ? `${e.name}/` : e.name)).join('  ');
          if (line) chunks.push(line);
        }

        if (recursive) {
          for (const entry of entries) {
            if (entry.type === 'dir') {
              const subLabel = label === '/' ? `/${entry.name}` : `${label}/${entry.name}`;
              chunks.push('');
              renderDir(entry, subLabel);
            }
          }
        }
      };

      for (const t of targets) {
        const abs = resolvePath(nextState.cwd, t, nextState.home);
        const node = getNode(nextState.vfs, abs);
        if (!node) {
          stderr += `ls: cannot access '${t}': No such file or directory\n`;
          exitCode = 2;
          continue;
        }
        if (node.type !== 'dir') {
          if (longFmt) {
            const size = (node.content || '').length;
            chunks.push(`${formatPermissions(node.type, node.permissions)} 1 ${node.owner} ${node.group} ${String(size).padStart(5)} ${node.mtime} ${node.name}`);
          } else {
            chunks.push(node.name);
          }
          continue;
        }
        renderDir(node, t);
      }
      stdout = chunks.join('\n') + (chunks.length ? '\n' : '');
      return finalize();
    }

    case 'tree': {
      const target = positional[0] || '.';
      const abs = resolvePath(nextState.cwd, target, nextState.home);
      const rootNode = getNode(nextState.vfs, abs);
      if (!rootNode || rootNode.type !== 'dir') {
        stderr = `tree: '${target}': No such directory`;
        exitCode = 1;
        return finalize();
      }
      const lines: string[] = [target];
      let dirs = 0;
      let files = 0;
      const walk = (node: VfsNode, prefix: string, depth: number) => {
        if (depth > 3 || !node.children) return;
        const children = Object.values(node.children)
          .filter((c) => !c.name.startsWith('.'))
          .sort((a, b) => a.name.localeCompare(b.name));
        children.forEach((child, idx) => {
          const isLast = idx === children.length - 1;
          const branch = isLast ? '└── ' : '├── ';
          lines.push(`${prefix}${branch}${child.name}${child.type === 'dir' ? '/' : ''}`);
          if (child.type === 'dir') {
            dirs++;
            walk(child, prefix + (isLast ? '    ' : '│   '), depth + 1);
          } else {
            files++;
          }
        });
      };
      walk(rootNode, '', 0);
      lines.push(`\n${dirs} directories, ${files} files`);
      stdout = lines.join('\n') + '\n';
      return finalize();
    }

    case 'find': {
      const startPath = positional[0] && !positional[0].startsWith('-') ? positional[0] : '.';
      let nameFilter = '';
      let typeFilter = '';
      for (let i = 0; i < args.length; i++) {
        if (args[i] === '-name' && args[i + 1]) nameFilter = args[i + 1];
        if (args[i] === '-type' && args[i + 1]) typeFilter = args[i + 1];
      }
      const absStart = resolvePath(nextState.cwd, startPath, nextState.home);
      const startNode = getNode(nextState.vfs, absStart);
      if (!startNode) {
        stderr = `find: '${startPath}': No such file or directory`;
        exitCode = 1;
        return finalize();
      }
      const nameRegex = nameFilter
        ? new RegExp('^' + nameFilter.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$')
        : null;
      const matches: string[] = [];
      const walk = (node: VfsNode, currentPath: string) => {
        if (!canReadNode(node, nextState.user)) return;
        const typeOk =
          !typeFilter ||
          (typeFilter === 'f' && node.type === 'file') ||
          (typeFilter === 'd' && node.type === 'dir');
        const nameOk = !nameRegex || nameRegex.test(node.name);
        if (typeOk && nameOk) matches.push(currentPath);
        if (node.type === 'dir' && node.children) {
          for (const child of Object.values(node.children)) {
            const nextPath = currentPath === '/' ? `/${child.name}` : `${currentPath}/${child.name}`;
            walk(child, nextPath);
          }
        }
      };
      walk(startNode, absStart);
      stdout = matches.join('\n') + (matches.length ? '\n' : '');
      return finalize();
    }

    case 'mkdir': {
      const recursive = flags.has('-p');
      if (positional.length === 0) {
        stderr = 'mkdir: missing operand';
        exitCode = 1;
        return finalize();
      }
      for (const dirArg of positional) {
        const abs = resolvePath(nextState.cwd, dirArg, nextState.home);
        if (recursive) {
          const parts = abs.split('/').filter(Boolean);
          let curr = nextState.vfs;
          for (const part of parts) {
            if (!curr.children) curr.children = {};
            if (!curr.children[part]) {
              if (!canWriteNode(curr, nextState.user)) {
                stderr = `mkdir: cannot create directory '${dirArg}': Permission denied`;
                exitCode = 1;
                break;
              }
              curr.children[part] = {
                name: part,
                type: 'dir',
                permissions: '0755',
                owner: nextState.user,
                group: nextState.user,
                children: {},
                mtime: 'Dec 13 16:18',
                inode: Math.floor(3000 + Math.random() * 6000),
              };
            }
            curr = curr.children[part];
          }
        } else {
          const { parent, name } = getParentAndName(nextState.vfs, abs);
          if (!parent || parent.type !== 'dir' || !parent.children) {
            stderr = `mkdir: cannot create directory '${dirArg}': No such file or directory`;
            exitCode = 1;
          } else if (!canWriteNode(parent, nextState.user)) {
            stderr = `mkdir: cannot create directory '${dirArg}': Permission denied`;
            exitCode = 1;
          } else if (parent.children[name]) {
            stderr = `mkdir: cannot create directory '${dirArg}': File exists`;
            exitCode = 1;
          } else {
            parent.children[name] = {
              name,
              type: 'dir',
              permissions: '0755',
              owner: nextState.user,
              group: nextState.user,
              children: {},
              mtime: 'Dec 13 16:18',
              inode: Math.floor(3000 + Math.random() * 6000),
            };
          }
        }
      }
      return finalize();
    }

    case 'rmdir': {
      if (positional.length === 0) {
        stderr = 'rmdir: missing operand';
        exitCode = 1;
        return finalize();
      }
      for (const dirArg of positional) {
        const abs = resolvePath(nextState.cwd, dirArg, nextState.home);
        const { parent, name } = getParentAndName(nextState.vfs, abs);
        const node = parent?.children?.[name];
        if (!node) {
          stderr = `rmdir: failed to remove '${dirArg}': No such file or directory`;
          exitCode = 1;
        } else if (node.type !== 'dir') {
          stderr = `rmdir: failed to remove '${dirArg}': Not a directory`;
          exitCode = 1;
        } else if (!canWriteNode(parent, nextState.user)) {
          stderr = `rmdir: failed to remove '${dirArg}': Permission denied`;
          exitCode = 1;
        } else if (Object.keys(node.children || {}).length > 0) {
          stderr = `rmdir: failed to remove '${dirArg}': Directory not empty`;
          exitCode = 1;
        } else if (parent?.children) {
          delete parent.children[name];
        }
      }
      return finalize();
    }

    case 'touch': {
      if (positional.length === 0) {
        stderr = 'touch: missing file operand';
        exitCode = 1;
        return finalize();
      }
      for (const f of positional) {
        const abs = resolvePath(nextState.cwd, f, nextState.home);
        const existing = getNode(nextState.vfs, abs);
        if (existing) {
          existing.mtime = 'Dec 13 16:18';
        } else {
          const res = writeVfsFile(nextState.vfs, abs, '', false, nextState.user);
          if (!res.ok) {
            stderr = `touch: cannot touch '${f}': ${res.error}`;
            exitCode = 1;
          }
        }
      }
      return finalize();
    }

    case 'cp': {
      const recursive = flags.has('-r') || flags.has('-R');
      if (positional.length < 2) {
        stderr = 'cp: missing destination file operand';
        exitCode = 1;
        return finalize();
      }
      const srcAbs = resolvePath(nextState.cwd, positional[0], nextState.home);
      const dstAbs = resolvePath(nextState.cwd, positional[1], nextState.home);
      const srcNode = getNode(nextState.vfs, srcAbs);
      if (!srcNode) {
        stderr = `cp: cannot stat '${positional[0]}': No such file or directory`;
        exitCode = 1;
        return finalize();
      }
      if (!canReadNode(srcNode, nextState.user)) {
        stderr = `cp: cannot open '${positional[0]}': Permission denied`;
        exitCode = 1;
        return finalize();
      }
      if (srcNode.type === 'dir' && !recursive) {
        stderr = `cp: -r not specified; omitting directory '${positional[0]}'`;
        exitCode = 1;
        return finalize();
      }
      const dstNode = getNode(nextState.vfs, dstAbs);
      if (dstNode && dstNode.type === 'dir' && dstNode.children) {
        const cloned = cloneVfs(srcNode);
        dstNode.children[cloned.name] = cloned;
      } else {
        const { parent, name } = getParentAndName(nextState.vfs, dstAbs);
        if (!parent || parent.type !== 'dir' || !parent.children) {
          stderr = `cp: cannot create '${positional[1]}': No such file or directory`;
          exitCode = 1;
        } else if (!canWriteNode(parent, nextState.user)) {
          stderr = `cp: cannot create '${positional[1]}': Permission denied`;
          exitCode = 1;
        } else {
          const cloned = cloneVfs(srcNode);
          cloned.name = name;
          parent.children[name] = cloned;
        }
      }
      return finalize();
    }

    case 'mv': {
      if (positional.length < 2) {
        stderr = 'mv: missing destination file operand';
        exitCode = 1;
        return finalize();
      }
      const srcAbs = resolvePath(nextState.cwd, positional[0], nextState.home);
      const dstAbs = resolvePath(nextState.cwd, positional[1], nextState.home);
      const { parent: srcParent, name: srcName } = getParentAndName(nextState.vfs, srcAbs);
      const srcNode = srcParent?.children?.[srcName];
      if (!srcNode || !srcParent?.children) {
        stderr = `mv: cannot stat '${positional[0]}': No such file or directory`;
        exitCode = 1;
        return finalize();
      }
      if (!canWriteNode(srcParent, nextState.user)) {
        stderr = `mv: cannot move '${positional[0]}': Permission denied`;
        exitCode = 1;
        return finalize();
      }
      const dstNode = getNode(nextState.vfs, dstAbs);
      if (dstNode && dstNode.type === 'dir' && dstNode.children) {
        dstNode.children[srcNode.name] = srcNode;
        delete srcParent.children[srcName];
      } else {
        const { parent: dstParent, name: dstName } = getParentAndName(nextState.vfs, dstAbs);
        if (!dstParent || dstParent.type !== 'dir' || !dstParent.children) {
          stderr = `mv: cannot move to '${positional[1]}': No such directory`;
          exitCode = 1;
        } else if (!canWriteNode(dstParent, nextState.user)) {
          stderr = `mv: cannot move to '${positional[1]}': Permission denied`;
          exitCode = 1;
        } else {
          srcNode.name = dstName;
          dstParent.children[dstName] = srcNode;
          delete srcParent.children[srcName];
        }
      }
      return finalize();
    }

    case 'rm': {
      const recursive = flags.has('-r') || flags.has('-R');
      const force = flags.has('-f');
      if (positional.length === 0) {
        stderr = 'rm: missing operand';
        exitCode = 1;
        return finalize();
      }
      for (const target of positional) {
        const abs = resolvePath(nextState.cwd, target, nextState.home);
        if (abs === '/' || abs === '/home' || abs === '/etc' || abs === '/var') {
          stderr = `rm: refused to remove protected system directory '${abs}' in simulator`;
          exitCode = 1;
          continue;
        }
        const { parent, name } = getParentAndName(nextState.vfs, abs);
        const node = parent?.children?.[name];
        if (!node) {
          if (!force) {
            stderr = `rm: cannot remove '${target}': No such file or directory`;
            exitCode = 1;
          }
          continue;
        }
        if (!canWriteNode(parent, nextState.user)) {
          stderr = `rm: cannot remove '${target}': Permission denied`;
          exitCode = 1;
          continue;
        }
        if (node.type === 'dir' && !recursive) {
          stderr = `rm: cannot remove '${target}': Is a directory (use rm -r)`;
          exitCode = 1;
          continue;
        }
        if (parent?.children) delete parent.children[name];
      }
      return finalize();
    }

    case 'ln': {
      const sym = flags.has('-s');
      if (positional.length < 2) {
        stderr = 'ln: missing file operand';
        exitCode = 1;
        return finalize();
      }
      const targetPath = positional[0];
      const linkAbs = resolvePath(nextState.cwd, positional[1], nextState.home);
      const { parent, name } = getParentAndName(nextState.vfs, linkAbs);
      if (!parent || parent.type !== 'dir' || !parent.children) {
        stderr = `ln: failed to create link '${positional[1]}': No such directory`;
        exitCode = 1;
        return finalize();
      }
      if (sym) {
        parent.children[name] = {
          name,
          type: 'symlink',
          permissions: '0777',
          owner: nextState.user,
          group: nextState.user,
          target: targetPath,
          mtime: 'Dec 13 16:18',
          inode: Math.floor(4000 + Math.random() * 5000),
        };
      } else {
        const srcAbs = resolvePath(nextState.cwd, targetPath, nextState.home);
        const srcNode = getNode(nextState.vfs, srcAbs);
        if (!srcNode || srcNode.type !== 'file') {
          stderr = `ln: failed to access '${targetPath}': No such file`;
          exitCode = 1;
        } else {
          parent.children[name] = { ...srcNode, name };
        }
      }
      return finalize();
    }

    case 'cat':
    case 'less':
    case 'more': {
      const numbered = flags.has('-n');
      let content = '';
      if (positional.length === 0) {
        content = stdin;
      } else {
        for (const f of positional) {
          const abs = resolvePath(nextState.cwd, f, nextState.home);
          const rawNode = getNode(nextState.vfs, abs);
          if (!rawNode) {
            stderr += `${cmd}: ${f}: No such file or directory\n`;
            exitCode = 1;
            continue;
          }
          const { parentPath } = getParentAndName(nextState.vfs, abs);
          const node = resolveSymlinkNode(nextState.vfs, rawNode, parentPath);
          if (!node) {
            stderr += `${cmd}: ${f}: Broken symbolic link\n`;
            exitCode = 1;
          } else if (node.type === 'dir') {
            stderr += `${cmd}: ${f}: Is a directory\n`;
            exitCode = 1;
          } else if (!canReadNode(node, nextState.user)) {
            stderr += `${cmd}: ${f}: Permission denied\n`;
            exitCode = 1;
          } else {
            content += node.content || '';
          }
        }
      }
      if (numbered && content) {
        const lines = content.split('\n');
        if (lines[lines.length - 1] === '') lines.pop();
        stdout = lines.map((l, i) => `${String(i + 1).padStart(6)}  ${l}`).join('\n') + '\n';
      } else {
        stdout = content;
      }
      return finalize();
    }

    case 'nl': {
      let text = stdin;
      if (positional[0]) {
        const node = getNode(nextState.vfs, resolvePath(nextState.cwd, positional[0], nextState.home));
        if (!node || node.type !== 'file') {
          stderr = `nl: ${positional[0]}: No such file`;
          exitCode = 1;
          return finalize();
        }
        text = node.content || '';
      }
      const lines = text.split('\n');
      if (lines[lines.length - 1] === '') lines.pop();
      stdout = lines.map((l, idx) => `${String(idx + 1).padStart(6)}\t${l}`).join('\n') + '\n';
      return finalize();
    }

    case 'head':
    case 'tail': {
      let n = 10;
      const files: string[] = [];
      for (let i = 0; i < args.length; i++) {
        const a = args[i];
        if (a === '-n' && args[i + 1]) {
          n = parseInt(args[i + 1], 10) || 10;
          i++;
        } else if (/^-n\d+$/.test(a)) {
          n = parseInt(a.slice(2), 10) || 10;
        } else if (/^-\d+$/.test(a)) {
          n = parseInt(a.slice(1), 10) || 10;
        } else if (!a.startsWith('-')) {
          files.push(a);
        }
      }
      let text = stdin;
      if (files[0]) {
        const node = getNode(nextState.vfs, resolvePath(nextState.cwd, files[0], nextState.home));
        if (!node || node.type !== 'file') {
          stderr = `${cmd}: cannot open '${files[0]}' for reading: No such file`;
          exitCode = 1;
          return finalize();
        }
        if (!canReadNode(node, nextState.user)) {
          stderr = `${cmd}: cannot open '${files[0]}': Permission denied`;
          exitCode = 1;
          return finalize();
        }
        text = node.content || '';
      }
      const lines = text.split('\n');
      if (lines[lines.length - 1] === '') lines.pop();
      const sliced = cmd === 'head' ? lines.slice(0, n) : lines.slice(-n);
      stdout = sliced.join('\n') + (sliced.length ? '\n' : '');
      return finalize();
    }

    case 'wc': {
      let text = stdin;
      let label = '';
      if (positional[0]) {
        const node = getNode(nextState.vfs, resolvePath(nextState.cwd, positional[0], nextState.home));
        if (!node || node.type !== 'file') {
          stderr = `wc: ${positional[0]}: No such file`;
          exitCode = 1;
          return finalize();
        }
        text = node.content || '';
        label = ` ${positional[0]}`;
      }
      const lineCount = text === '' ? 0 : text.split('\n').length - (text.endsWith('\n') ? 1 : 0);
      const wordCount = text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
      const byteCount = text.length;
      if (flags.has('-l')) stdout = `${lineCount}${label}\n`;
      else if (flags.has('-w')) stdout = `${wordCount}${label}\n`;
      else if (flags.has('-c')) stdout = `${byteCount}${label}\n`;
      else stdout = `  ${lineCount}  ${wordCount} ${byteCount}${label}\n`;
      return finalize();
    }

    case 'grep': {
      const ignoreCase = flags.has('-i');
      const invert = flags.has('-v');
      const lineNumbers = flags.has('-n');
      const countOnly = flags.has('-c');
      const recursive = flags.has('-r') || flags.has('-R');
      if (positional.length === 0) {
        stderr = 'grep: missing pattern';
        exitCode = 2;
        return finalize();
      }
      const pattern = positional[0];
      let regex: RegExp;
      try {
        regex = new RegExp(pattern, ignoreCase ? 'i' : '');
      } catch {
        stderr = `grep: invalid regular expression '${pattern}'`;
        exitCode = 2;
        return finalize();
      }

      const targets = positional.slice(1);
      const matched: string[] = [];

      const scanText = (text: string, prefixLabel = '') => {
        const lines = text.split('\n');
        if (lines[lines.length - 1] === '') lines.pop();
        lines.forEach((line, idx) => {
          const isMatch = regex.test(line);
          if ((isMatch && !invert) || (!isMatch && invert)) {
            const numPart = lineNumbers ? `${idx + 1}:` : '';
            matched.push(`${prefixLabel}${numPart}${line}`);
          }
        });
      };

      if (targets.length === 0) {
        scanText(stdin);
      } else {
        for (const t of targets) {
          const abs = resolvePath(nextState.cwd, t, nextState.home);
          const node = getNode(nextState.vfs, abs);
          if (!node) {
            stderr += `grep: ${t}: No such file or directory\n`;
            exitCode = 2;
            continue;
          }
          if (node.type === 'dir') {
            if (!recursive) {
              stderr += `grep: ${t}: Is a directory (use -r)\n`;
              exitCode = 2;
            } else {
              const allFiles = collectFilesRecursively(node, t);
              for (const f of allFiles) {
                if (canReadNode(f.node, nextState.user)) {
                  scanText(f.node.content || '', `${f.path}:`);
                }
              }
            }
          } else if (!canReadNode(node, nextState.user)) {
            stderr += `grep: ${t}: Permission denied\n`;
            exitCode = 2;
          } else {
            scanText(node.content || '', targets.length > 1 ? `${t}:` : '');
          }
        }
      }

      if (countOnly) {
        stdout = `${matched.length}\n`;
      } else {
        stdout = matched.join('\n') + (matched.length ? '\n' : '');
      }
      if (matched.length === 0 && exitCode === 0) exitCode = 1;
      return finalize();
    }

    case 'sort': {
      let text = stdin;
      if (positional[0]) {
        const node = getNode(nextState.vfs, resolvePath(nextState.cwd, positional[0], nextState.home));
        if (!node || node.type !== 'file') {
          stderr = `sort: cannot read: ${positional[0]}: No such file`;
          exitCode = 2;
          return finalize();
        }
        text = node.content || '';
      }
      const lines = text.split('\n').filter((l) => l.length > 0);
      if (flags.has('-n')) {
        lines.sort((a, b) => parseFloat(a) - parseFloat(b));
      } else {
        lines.sort((a, b) => a.localeCompare(b));
      }
      if (flags.has('-r')) lines.reverse();
      const finalLines = flags.has('-u') ? Array.from(new Set(lines)) : lines;
      stdout = finalLines.join('\n') + (finalLines.length ? '\n' : '');
      return finalize();
    }

    case 'uniq': {
      let text = stdin;
      if (positional[0]) {
        const node = getNode(nextState.vfs, resolvePath(nextState.cwd, positional[0], nextState.home));
        if (node?.type === 'file') text = node.content || '';
      }
      const lines = text.split('\n').filter((l) => l.length > 0);
      const count = flags.has('-c');
      const out: string[] = [];
      let prev: string | null = null;
      let prevCount = 0;
      for (const line of lines) {
        if (line === prev) {
          prevCount++;
        } else {
          if (prev !== null) {
            out.push(count ? `${String(prevCount).padStart(7)} ${prev}` : prev);
          }
          prev = line;
          prevCount = 1;
        }
      }
      if (prev !== null) {
        out.push(count ? `${String(prevCount).padStart(7)} ${prev}` : prev);
      }
      stdout = out.join('\n') + (out.length ? '\n' : '');
      return finalize();
    }

    case 'cut': {
      let delim = '\t';
      let fields = '1';
      for (let i = 0; i < args.length; i++) {
        if (args[i] === '-d' && args[i + 1]) delim = args[i + 1];
        else if (args[i].startsWith('-d')) delim = args[i].slice(2);
        if (args[i] === '-f' && args[i + 1]) fields = args[i + 1];
        else if (args[i].startsWith('-f')) fields = args[i].slice(2);
      }
      let text = stdin;
      const fileArg = positional.find((p) => p !== delim && p !== fields);
      if (fileArg) {
        const node = getNode(nextState.vfs, resolvePath(nextState.cwd, fileArg, nextState.home));
        if (node?.type === 'file') text = node.content || '';
      }
      const fieldIdx = fields.split(',').map((n) => parseInt(n, 10) - 1);
      const lines = text.split('\n').filter((l) => l.length > 0);
      stdout =
        lines
          .map((l) => {
            const cols = l.split(delim);
            return fieldIdx.map((idx) => cols[idx] ?? '').join(delim);
          })
          .join('\n') + '\n';
      return finalize();
    }

    case 'tr': {
      if (positional.length < 2) {
        stderr = 'tr: missing operand';
        exitCode = 1;
        return finalize();
      }
      const from = positional[0];
      const to = positional[1];
      let out = stdin;
      if (from === 'a-z' && to === 'A-Z') {
        out = stdin.toUpperCase();
      } else if (from === 'A-Z' && to === 'a-z') {
        out = stdin.toLowerCase();
      } else {
        for (let i = 0; i < from.length; i++) {
          const replacement = to[Math.min(i, to.length - 1)] ?? '';
          out = out.split(from[i]).join(replacement);
        }
      }
      stdout = out;
      return finalize();
    }

    case 'sed': {
      const expr = positional[0] || '';
      let text = stdin;
      if (positional[1]) {
        const node = getNode(nextState.vfs, resolvePath(nextState.cwd, positional[1], nextState.home));
        if (node?.type === 'file') text = node.content || '';
      }
      const m = expr.match(/^s\/(.+?)\/(.*?)\/(g?)$/);
      if (!m) {
        stderr = `sed: unsupported expression '${expr}' (try s/old/new/g)`;
        exitCode = 1;
      } else {
        try {
          const regex = new RegExp(m[1], m[3]);
          stdout = text
            .split('\n')
            .map((l) => l.replace(regex, m[2]))
            .join('\n');
        } catch {
          stderr = `sed: invalid regex pattern '${m[1]}'`;
          exitCode = 1;
        }
      }
      return finalize();
    }

    case 'awk': {
      let sep = /\s+/;
      let prog = positional[0] || '';
      let fileIdx = 1;
      for (let i = 0; i < args.length; i++) {
        if (args[i] === '-F' && args[i + 1]) {
          sep = new RegExp(args[i + 1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
        }
      }
      if (positional[0] && positional[0].length <= 2 && positional[1]) {
        prog = positional[1];
        fileIdx = 2;
      }
      let text = stdin;
      if (positional[fileIdx]) {
        const node = getNode(nextState.vfs, resolvePath(nextState.cwd, positional[fileIdx], nextState.home));
        if (node?.type === 'file') text = node.content || '';
      }
      const colMatch = prog.match(/\{print\s+\$(\d+)\}/);
      if (!colMatch) {
        stdout = text;
      } else {
        const col = parseInt(colMatch[1], 10);
        stdout =
          text
            .split('\n')
            .filter(Boolean)
            .map((line) => {
              if (col === 0) return line;
              const parts = line.trim().split(sep);
              return parts[col - 1] ?? '';
            })
            .join('\n') + '\n';
      }
      return finalize();
    }

    case 'file': {
      for (const f of positional) {
        const abs = resolvePath(nextState.cwd, f, nextState.home);
        const node = getNode(nextState.vfs, abs);
        if (!node) {
          stdout += `${f}: cannot open (No such file or directory)\n`;
        } else if (node.type === 'dir') {
          stdout += `${f}: directory\n`;
        } else if (node.type === 'symlink') {
          stdout += `${f}: symbolic link to ${node.target}\n`;
        } else if (f.endsWith('.tar') || f.endsWith('.tar.gz')) {
          stdout += `${f}: POSIX tar archive (simulated)\n`;
        } else if (f.endsWith('.gz')) {
          stdout += `${f}: gzip compressed data (simulated)\n`;
        } else if (node.content?.startsWith('#!/bin/bash')) {
          stdout += `${f}: Bourne-Again shell script, ASCII text executable\n`;
        } else {
          stdout += `${f}: ASCII text\n`;
        }
      }
      return finalize();
    }

    case 'stat': {
      for (const f of positional) {
        const abs = resolvePath(nextState.cwd, f, nextState.home);
        const node = getNode(nextState.vfs, abs);
        if (!node) {
          stderr = `stat: cannot stat '${f}': No such file or directory`;
          exitCode = 1;
        } else {
          const size = node.type === 'dir' ? 4096 : (node.content || '').length;
          stdout += `  File: ${f}\n  Size: ${size}\tBlocks: 8\tIO Block: 4096\t${node.type}\nInode: ${node.inode}\tLinks: 1\nAccess: (${node.permissions}/${formatPermissions(node.type, node.permissions)})\tUid: ( 1000/${node.owner})\tGid: ( 1000/${node.group})\nModify: 2026-12-13 16:18:00\n`;
        }
      }
      return finalize();
    }

    case 'chmod': {
      if (positional.length < 2) {
        stderr = 'chmod: missing operand';
        exitCode = 1;
        return finalize();
      }
      const mode = positional[0];
      const target = positional[1];
      const abs = resolvePath(nextState.cwd, target, nextState.home);
      const node = getNode(nextState.vfs, abs);
      if (!node) {
        stderr = `chmod: cannot access '${target}': No such file or directory`;
        exitCode = 1;
        return finalize();
      }
      if (nextState.user !== 'root' && node.owner !== nextState.user) {
        stderr = `chmod: changing permissions of '${target}': Operation not permitted (try sudo)`;
        exitCode = 1;
        return finalize();
      }
      if (/^[0-7]{3,4}$/.test(mode)) {
        node.permissions = mode.padStart(4, '0');
      } else {
        const updated = applySymbolicChmod(node.permissions, mode);
        if (!updated) {
          stderr = `chmod: invalid mode: '${mode}'`;
          exitCode = 1;
        } else {
          node.permissions = updated;
        }
      }
      return finalize();
    }

    case 'chown': {
      if (positional.length < 2) {
        stderr = 'chown: missing operand';
        exitCode = 1;
        return finalize();
      }
      if (nextState.user !== 'root') {
        stderr = `chown: changing ownership of '${positional[1]}': Operation not permitted (use sudo)`;
        exitCode = 1;
        return finalize();
      }
      const [owner, group] = positional[0].split(':');
      const abs = resolvePath(nextState.cwd, positional[1], nextState.home);
      const node = getNode(nextState.vfs, abs);
      if (!node) {
        stderr = `chown: cannot access '${positional[1]}': No such file or directory`;
        exitCode = 1;
      } else {
        if (owner) node.owner = owner;
        if (group) node.group = group;
      }
      return finalize();
    }

    case 'tar': {
      const createMode = flags.has('-c');
      const extractMode = flags.has('-x');
      const listMode = flags.has('-t');
      const verbose = flags.has('-v');
      let extractDirArg = '';
      const tarPositional: string[] = [];
      for (let i = 0; i < args.length; i++) {
        const a = args[i];
        if (a === '-C' && args[i + 1]) {
          extractDirArg = args[i + 1];
          i++;
        } else if (!a.startsWith('-')) {
          tarPositional.push(a);
        }
      }
      if (tarPositional.length === 0) {
        stderr = 'tar: you must specify an archive filename (e.g. tar -cvf out.tar dir)';
        exitCode = 1;
        return finalize();
      }
      const archivePath = tarPositional[0];
      const archiveAbs = resolvePath(nextState.cwd, archivePath, nextState.home);

      if (createMode) {
        const sources = tarPositional.slice(1);
        if (sources.length === 0) {
          stderr = 'tar: Cowardly refusing to create an empty archive';
          exitCode = 2;
          return finalize();
        }
        const entries: { relPath: string; type: 'file' | 'dir'; content?: string; permissions: string }[] = [];
        for (const src of sources) {
          const srcAbs = resolvePath(nextState.cwd, src, nextState.home);
          const srcNode = getNode(nextState.vfs, srcAbs);
          if (!srcNode) {
            stderr = `tar: ${src}: Cannot stat: No such file or directory`;
            exitCode = 2;
            return finalize();
          }
          const collectTar = (n: VfsNode, p: string) => {
            if (n.type === 'dir') {
              entries.push({ relPath: p, type: 'dir', permissions: n.permissions });
              for (const child of Object.values(n.children || {})) {
                collectTar(child, `${p}/${child.name}`);
              }
            } else if (n.type === 'file') {
              entries.push({ relPath: p, type: 'file', content: n.content || '', permissions: n.permissions });
            }
          };
          collectTar(srcNode, src.replace(/\/$/, ''));
        }
        const payload = JSON.stringify({ format: 'linuxverse-tar-v1', entries });
        const res = writeVfsFile(nextState.vfs, archiveAbs, payload, false, nextState.user);
        if (!res.ok) {
          stderr = `tar: ${res.error}`;
          exitCode = 2;
        } else if (verbose) {
          stdout = entries.map((e) => (e.type === 'dir' ? `${e.relPath}/` : e.relPath)).join('\n') + '\n';
        }
      } else if (listMode || extractMode) {
        const archiveNode = getNode(nextState.vfs, archiveAbs);
        if (!archiveNode || archiveNode.type !== 'file') {
          stderr = `tar: ${archivePath}: Cannot open: No such file or directory`;
          exitCode = 2;
          return finalize();
        }
        try {
          const parsed = JSON.parse(archiveNode.content || '{}') as {
            entries?: { relPath: string; type: 'file' | 'dir'; content?: string; permissions: string }[];
          };
          const entries = parsed.entries || [];
          if (listMode) {
            stdout = entries.map((e) => (e.type === 'dir' ? `${e.relPath}/` : e.relPath)).join('\n') + '\n';
          } else {
            const extractRoot = extractDirArg
              ? resolvePath(nextState.cwd, extractDirArg, nextState.home)
              : nextState.cwd;
            if (extractDirArg) {
              const targetDirNode = getNode(nextState.vfs, extractRoot);
              if (!targetDirNode || targetDirNode.type !== 'dir') {
                stderr = `tar: ${extractDirArg}: Cannot open: No such directory`;
                exitCode = 2;
                return finalize();
              }
            }
            for (const entry of entries) {
              const destAbs = resolvePath(extractRoot, entry.relPath, nextState.home);
              if (entry.type === 'dir') {
                const parts = destAbs.split('/').filter(Boolean);
                let curr = nextState.vfs;
                for (const part of parts) {
                  if (!curr.children) curr.children = {};
                  if (!curr.children[part]) {
                    curr.children[part] = {
                      name: part,
                      type: 'dir',
                      permissions: entry.permissions || '0755',
                      owner: nextState.user,
                      group: nextState.user,
                      children: {},
                      mtime: 'Dec 13 16:18',
                      inode: Math.floor(3000 + Math.random() * 6000),
                    };
                  }
                  curr = curr.children[part];
                }
              } else {
                writeVfsFile(nextState.vfs, destAbs, entry.content || '', false, nextState.user);
              }
            }
            if (verbose) {
              stdout = entries.map((e) => (e.type === 'dir' ? `${e.relPath}/` : e.relPath)).join('\n') + '\n';
            }
          }
        } catch {
          stderr = `tar: ${archivePath}: Does not look like a simulated tar archive`;
          exitCode = 2;
        }
      } else {
        stderr = 'tar: specify -c (create), -x (extract), or -t (list)';
        exitCode = 2;
      }
      return finalize();
    }

    case 'gzip':
    case 'gunzip': {
      const decompress = cmd === 'gunzip' || flags.has('-d');
      if (positional.length === 0) {
        stderr = `${cmd}: missing file operand`;
        exitCode = 1;
        return finalize();
      }
      for (const target of positional) {
        const abs = resolvePath(nextState.cwd, target, nextState.home);
        const { parent, name } = getParentAndName(nextState.vfs, abs);
        const node = parent?.children?.[name];
        if (!node || node.type !== 'file' || !parent?.children) {
          stderr = `${cmd}: ${target}: No such file`;
          exitCode = 1;
          continue;
        }
        if (decompress) {
          if (!name.endsWith('.gz')) {
            stderr = `${cmd}: ${target}: unknown suffix -- ignored`;
            exitCode = 1;
            continue;
          }
          const origName = name.slice(0, -3);
          const rawContent = (node.content || '').replace(/^__GZIP_SIM__:/, '');
          parent.children[origName] = { ...node, name: origName, content: rawContent };
          delete parent.children[name];
        } else {
          const gzName = name.endsWith('.gz') ? name : `${name}.gz`;
          parent.children[gzName] = {
            ...node,
            name: gzName,
            content: `__GZIP_SIM__:${node.content || ''}`,
          };
          if (gzName !== name) delete parent.children[name];
        }
      }
      return finalize();
    }

    case 'df': {
      stdout =
        'Filesystem      Size  Used Avail Use% Mounted on\n' +
        '/dev/sda2        98G   24G   69G  26% /\n' +
        'tmpfs           3.9G  1.2M  3.9G   1% /run\n' +
        '/dev/sda1       511M  6.1M  505M   2% /boot/efi\n';
      return finalize();
    }

    case 'du': {
      const summary = flags.has('-s');
      const human = flags.has('-h');
      const target = positional[0] || '.';
      const abs = resolvePath(nextState.cwd, target, nextState.home);
      const node = getNode(nextState.vfs, abs);
      if (!node) {
        stderr = `du: cannot access '${target}': No such file or directory`;
        exitCode = 1;
        return finalize();
      }
      const fmt = (bytes: number) => (human ? formatSizeHuman(bytes) : String(Math.ceil(bytes / 1024)));
      if (summary || node.type !== 'dir') {
        stdout = `${fmt(computeNodeSize(node))}\t${target}\n`;
      } else {
        const lines: string[] = [];
        for (const child of Object.values(node.children || {})) {
          if (child.type === 'dir') {
            lines.push(`${fmt(computeNodeSize(child))}\t${target === '.' ? child.name : `${target}/${child.name}`}`);
          }
        }
        lines.push(`${fmt(computeNodeSize(node))}\t${target}`);
        stdout = lines.join('\n') + '\n';
      }
      return finalize();
    }

    case 'lsblk': {
      stdout =
        'NAME   MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS\n' +
        'sda      8:0    0  100G  0 disk \n' +
        '├─sda1   8:1    0  512M  0 part /boot/efi\n' +
        '└─sda2   8:2    0 99.5G  0 part /\n';
      return finalize();
    }

    case 'free': {
      if (flags.has('-h')) {
        stdout =
          '               total        used        free      shared  buff/cache   available\n' +
          'Mem:           7.8Gi       1.9Gi       4.6Gi        48Mi       1.5Gi       5.9Gi\n' +
          'Swap:          2.0Gi          0B       2.0Gi\n';
      } else {
        stdout =
          '               total        used        free      shared  buff/cache   available\n' +
          'Mem:         8192000     1992000     4821400       49152     1592400     6140200\n' +
          'Swap:        2097152           0     2097152\n';
      }
      return finalize();
    }

    case 'ps': {
      const header = 'USER         PID %CPU %MEM    TTY      STAT COMMAND';
      const rows = nextState.sys.processes.map(
        (p) =>
          `${p.user.padEnd(12)} ${String(p.pid).padStart(3)} ${p.cpu.toFixed(1).padStart(4)} ${p.mem.toFixed(1).padStart(4)}    ${p.tty.padEnd(8)} ${p.state.padEnd(4)} ${p.command}`
      );
      stdout = [header, ...rows].join('\n') + '\n';
      return finalize();
    }

    case 'top': {
      const procs = [...nextState.sys.processes].sort((a, b) => b.cpu - a.cpu);
      const running = procs.filter((p) => p.state === 'R').length;
      const sleeping = procs.filter((p) => p.state === 'S').length;
      const topHeader =
        `top - 16:18:00 up 4 days,  3:51,  1 user,  load average: 0.18, 0.24, 0.19\n` +
        `Tasks: ${procs.length} total,   ${running} running,   ${sleeping} sleeping,   0 stopped,   0 zombie\n` +
        `%Cpu(s):  3.2 us,  0.8 sy,  0.0 ni, 95.8 id,  0.2 wa\n` +
        `MiB Mem :   7992.0 total,   4708.4 free,   1945.3 used,   1338.3 buff/cache\n\n` +
        `  PID USER      NI  S  %CPU  %MEM COMMAND`;
      const rows = procs.map(
        (p) =>
          `${String(p.pid).padStart(5)} ${p.user.padEnd(9)} ${String(p.nice).padStart(2)}  ${p.state}  ${p.cpu.toFixed(1).padStart(4)}  ${p.mem.toFixed(1).padStart(4)} ${p.name}`
      );
      stdout = [topHeader, ...rows].join('\n') + '\n(Snapshot mode — open Simulators > Process Manager for live interactive control)\n';
      return finalize();
    }

    case 'kill': {
      const pid = parseInt(positional[positional.length - 1] || '', 10);
      if (!pid) {
        stderr = 'kill: usage: kill [-9|-15] <pid>';
        exitCode = 1;
        return finalize();
      }
      if (pid === 1) {
        stderr = 'kill: cannot terminate PID 1 (systemd)';
        exitCode = 1;
        return finalize();
      }
      const idx = nextState.sys.processes.findIndex((p) => p.pid === pid);
      if (idx === -1) {
        stderr = `bash: kill: (${pid}) - No such process`;
        exitCode = 1;
      } else {
        nextState.sys.processes.splice(idx, 1);
        stdout = `Sent signal to process ${pid}\n`;
      }
      return finalize();
    }

    case 'ping': {
      let count = 3;
      const nonFlagArgs: string[] = [];
      for (let i = 0; i < args.length; i++) {
        if (args[i] === '-c' && args[i + 1]) {
          count = Math.max(1, Math.min(6, parseInt(args[i + 1], 10) || 3));
          i++;
        } else if (!args[i].startsWith('-')) {
          nonFlagArgs.push(args[i]);
        }
      }
      const host = nonFlagArgs[0] || '8.8.8.8';
      const isIpv4 = /^\d{1,3}(\.\d{1,3}){3}$/.test(host);
      const ip = isIpv4
        ? host
        : host === 'localhost'
        ? '127.0.0.1'
        : '93.184.216.34';
      const seqLines: string[] = [];
      for (let seq = 1; seq <= count; seq++) {
        const ms = (11.5 + seq * 0.4).toFixed(1);
        seqLines.push(`64 bytes from ${ip}: icmp_seq=${seq} ttl=57 time=${ms} ms`);
      }
      stdout =
        `PING ${host} (${ip}) 56(84) bytes of data. [Simulated ICMP]\n` +
        seqLines.join('\n') +
        `\n\n--- ${host} ping statistics ---\n` +
        `${count} packets transmitted, ${count} received, 0% packet loss, time ${count * 1001}ms\n`;
      return finalize();
    }

    case 'ip': {
      const sub = positional[0] || 'addr';
      if (sub.startsWith('r')) {
        stdout = `default via ${nextState.sys.gateway} dev eth0 proto dhcp src ${nextState.sys.ipAddress.split('/')[0]}\n10.0.2.0/24 dev eth0 proto kernel scope link src 10.0.2.15\n`;
      } else {
        stdout =
          `1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 state UNKNOWN\n` +
          `    inet 127.0.0.1/8 scope host lo\n` +
          `2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 state UP\n` +
          `    inet ${nextState.sys.ipAddress} brd 10.0.2.255 scope global eth0\n`;
      }
      return finalize();
    }

    case 'ss': {
      stdout =
        'Netid  State   Recv-Q  Send-Q   Local Address:Port    Peer Address:Port\n' +
        'tcp    LISTEN  0       128      0.0.0.0:22            0.0.0.0:*        users:(("sshd",pid=842))\n' +
        'tcp    LISTEN  0       511      0.0.0.0:80            0.0.0.0:*        users:(("nginx",pid=1024))\n' +
        'tcp    LISTEN  0       244      127.0.0.1:5432        0.0.0.0:*        users:(("postgres",pid=1502))\n';
      return finalize();
    }

    case 'dig':
    case 'nslookup': {
      const domain = positional[0] || 'example.com';
      stdout =
        `; <<>> DiG 9.18 <<>> ${domain} [Simulated DNS]\n` +
        `;; ANSWER SECTION:\n` +
        `${domain}.\t\t300\tIN\tA\t93.184.216.34\n` +
        `;; Query time: 14 msec\n` +
        `;; SERVER: ${nextState.sys.dnsServers[0]}#53\n`;
      return finalize();
    }

    case 'curl': {
      const url = positional[0] || 'http://localhost';
      if (flags.has('-I') || flags.has('--head')) {
        stdout =
          `HTTP/2 200 (Simulated)\n` +
          `server: nginx/1.24.0 (Linuxverse)\n` +
          `content-type: text/html; charset=UTF-8\n` +
          `x-target-url: ${url}\n`;
      } else {
        stdout = `<!doctype html><html><body><h1>200 OK from ${url} (Simulated HTTP)</h1></body></html>\n`;
      }
      return finalize();
    }

    case 'systemctl': {
      const action = positional[0];
      const svcName = positional[1]?.replace('.service', '');
      if (!action || action === 'list-units') {
        stdout =
          nextState.sys.services
            .map((s) => `${(s.name + '.service').padEnd(20)} loaded ${s.status.padEnd(10)} ${s.description}`)
            .join('\n') + '\n';
        return finalize();
      }
      const svc = nextState.sys.services.find((s) => s.name === svcName);
      if (!svc) {
        stderr = `Unit ${svcName || ''}.service could not be found.`;
        exitCode = 4;
        return finalize();
      }
      if (action === 'status') {
        stdout = `● ${svc.name}.service - ${svc.description}\n   Loaded: loaded (/lib/systemd/system/${svc.name}.service; ${svc.enabled ? 'enabled' : 'disabled'})\n   Active: ${svc.status === 'active' ? 'active (running)' : 'inactive (dead)'}\n`;
      } else if (action === 'start' || action === 'restart') {
        svc.status = 'active';
        stdout = '';
      } else if (action === 'stop') {
        svc.status = 'inactive';
        stdout = '';
      } else if (action === 'enable') {
        svc.enabled = true;
        stdout = `Created symlink /etc/systemd/system/multi-user.target.wants/${svc.name}.service.\n`;
      } else {
        stderr = `systemctl: unsupported action '${action}' in simulator`;
        exitCode = 1;
      }
      return finalize();
    }

    case 'apt':
    case 'apt-get': {
      const sub = positional[0];
      const pkgName = positional[1];
      if (sub === 'update') {
        stdout = 'Hit:1 http://archive.ubuntu.com/ubuntu noble InRelease\nReading package lists... Done\nAll packages are up to date.\n';
      } else if (sub === 'list') {
        stdout =
          nextState.sys.packages
            .filter((p) => !flags.has('--installed') || p.installed)
            .map((p) => `${p.name}/noble ${p.version} amd64 ${p.installed ? '[installed]' : ''}`)
            .join('\n') + '\n';
      } else if (sub === 'install' && pkgName) {
        const pkg = nextState.sys.packages.find((p) => p.name === pkgName);
        if (!pkg) {
          stderr = `E: Unable to locate package ${pkgName}`;
          exitCode = 100;
        } else {
          pkg.installed = true;
          stdout = `Reading package lists... Done\nBuilding dependency tree... Done\nThe following NEW packages will be installed:\n  ${pkg.name}\nSetting up ${pkg.name} (${pkg.version}) ...\n`;
        }
      } else if (sub === 'remove' && pkgName) {
        const pkg = nextState.sys.packages.find((p) => p.name === pkgName);
        if (pkg) {
          pkg.installed = false;
          stdout = `Removing ${pkg.name} (${pkg.version}) ...\n`;
        } else {
          stderr = `E: Unable to locate package ${pkgName}`;
          exitCode = 100;
        }
      } else {
        stdout = 'Usage: apt [update | list | install <pkg> | remove <pkg>]\n';
      }
      return finalize();
    }

    case 'which':
    case 'type':
    case 'whereis': {
      for (const name of positional) {
        stdout += `${name}: /usr/bin/${name}\n`;
      }
      return finalize();
    }

    case 'history': {
      stdout = nextState.history.map((h, idx) => `${String(idx + 1).padStart(5)}  ${h}`).join('\n') + '\n';
      return finalize();
    }

    case 'sudo': {
      if (positional.length === 0) {
        stderr = 'usage: sudo <command>';
        exitCode = 1;
        return finalize();
      }
      const subCmd = args.join(' ');
      const elevatedState: ShellSessionState = { ...nextState, user: 'root' };
      const res = executeSingleCommand(subCmd, stdin, elevatedState);
      return {
        ...res,
        nextState: { ...res.nextState, user: nextState.user },
      };
    }

    case 'su': {
      stderr = 'su: interactive password switch is disabled in browser simulator — use "sudo <command>" for root privileges.';
      exitCode = 1;
      return finalize();
    }

    case 'bash':
    case 'sh': {
      if (positional[0]) {
        const abs = resolvePath(nextState.cwd, positional[0], nextState.home);
        const node = getNode(nextState.vfs, abs);
        if (!node || node.type !== 'file') {
          stderr = `${cmd}: ${positional[0]}: No such file or directory`;
          exitCode = 127;
          return finalize();
        }
        const scriptOut = executeBashScript(node.content || '', nextState, positional.slice(1));
        stdout = scriptOut.stdout;
        stderr = scriptOut.stderr;
        exitCode = scriptOut.exitCode;
        return { stdout, stderr, exitCode, nextState: scriptOut.nextState };
      }
      return finalize();
    }

    case 'man': {
      const topic = positional[0];
      if (!topic) {
        stderr = 'What manual page do you want?\nFor example, try "man ls".';
        exitCode = 1;
        return finalize();
      }
      const ref = COMMAND_REFERENCE.find((c) => c.name === topic);
      if (!ref) {
        stderr = `No manual entry for ${topic} in simulator (try "help" for supported commands).`;
        exitCode = 16;
        return finalize();
      }
      const opts = ref.options.map((o) => `  ${o.flag.padEnd(12)} ${o.description}`).join('\n');
      stdout =
        `NAME\n  ${ref.name} - ${ref.summary}\n\n` +
        `SYNOPSIS\n  ${ref.syntax}\n\n` +
        (opts ? `OPTIONS\n${opts}\n\n` : '') +
        `EXAMPLE\n  $ ${ref.examples[0]?.command || ref.name}\n`;
      return finalize();
    }

    case 'help': {
      const topic = positional[0];
      if (topic) {
        const ref = COMMAND_REFERENCE.find((c) => c.name === topic);
        stdout = ref ? `${ref.name}: ${ref.syntax} — ${ref.summary}\n` : `No built-in help for '${topic}'. Try 'man ${topic}'.\n`;
        return finalize();
      }
      stdout =
        'LINUXVERSE Virtual Shell (Browser Sandbox — Simulated Environment)\n' +
        '  Navigation: pwd, ls [-laR], cd [dir|-], tree, find\n' +
        '  Files:      mkdir [-p], rmdir, touch, cp [-r], mv, rm [-rf], ln [-s], file, stat\n' +
        '  Reading:    cat [-n], less, more, head, tail, nl, wc\n' +
        '  Text:       grep [-invcr], sed, awk, cut, sort, uniq, tr\n' +
        '  Archives:   tar [-cvf|-xvf|-tvf], gzip, gunzip\n' +
        '  System:     whoami, id, groups, uname, hostname, uptime, date, env, df, du, free\n' +
        '  Processes:  ps, top, kill, systemctl\n' +
        '  Network:    ping, ip, ss, dig, curl\n' +
        '  Perms/Pkg:  chmod, chown, apt, sudo, bash, man, clear, history\n';
      return finalize();
    }

    default: {
      if (cmd.startsWith('./') || cmd.startsWith('/')) {
        const abs = resolvePath(nextState.cwd, cmd, nextState.home);
        const node = getNode(nextState.vfs, abs);
        if (node && node.type === 'file') {
          const permNum = parseInt(node.permissions.slice(-3), 10);
          const isExec = Math.floor(permNum / 100) % 2 === 1;
          if (!isExec) {
            stderr = `bash: ${cmd}: Permission denied (hint: chmod +x ${cmd})`;
            exitCode = 126;
            return finalize();
          }
          const scriptOut = executeBashScript(node.content || '', nextState, args);
          return {
            stdout: scriptOut.stdout,
            stderr: scriptOut.stderr,
            exitCode: scriptOut.exitCode,
            nextState: scriptOut.nextState,
          };
        }
      }
      stderr = `${cmd}: command not found (not implemented in simulator — type 'help' for supported commands)`;
      exitCode = 127;
      return finalize();
    }
  }
}

export function executeShellInput(rawInput: string, state: ShellSessionState): CommandResult {
  const trimmed = rawInput.trim();
  let workingState: ShellSessionState = {
    ...state,
    history: trimmed ? [...state.history, trimmed] : state.history,
  };

  if (!trimmed) {
    return { stdout: '', stderr: '', exitCode: 0, nextState: workingState };
  }

  const chains = splitChainedCommands(trimmed);
  let totalStdout = '';
  let totalStderr = '';
  let lastCode = 0;
  let clearFlag = false;

  for (const segment of chains) {
    if (segment.op === '&&' && lastCode !== 0) continue;
    if (segment.op === '||' && lastCode === 0) continue;

    const pipeStages = splitPipeline(segment.cmd);
    let pipeData = '';
    for (let i = 0; i < pipeStages.length; i++) {
      const res = executeSingleCommand(pipeStages[i], pipeData, workingState);
      workingState = res.nextState;
      workingState.lastExitCode = res.exitCode;
      lastCode = res.exitCode;
      if (res.clear) {
        clearFlag = true;
        totalStdout = '';
        totalStderr = '';
      }
      if (res.stderr) totalStderr += res.stderr + (res.stderr.endsWith('\n') ? '' : '\n');
      pipeData = res.stdout;
    }
    totalStdout += pipeData;
  }

  return {
    stdout: totalStdout,
    stderr: totalStderr,
    exitCode: lastCode,
    clear: clearFlag,
    nextState: workingState,
  };
}

export interface BashTraceStep {
  lineNumber: number;
  line: string;
  output: string;
}

export function executeBashScript(
  scriptText: string,
  baseState: ShellSessionState,
  scriptArgs: string[] = []
): {
  stdout: string;
  stderr: string;
  exitCode: number;
  variables: Record<string, string>;
  trace: BashTraceStep[];
  nextState: ShellSessionState;
} {
  let state: ShellSessionState = {
    ...baseState,
    env: {
      ...baseState.env,
      '0': 'script.sh',
      '1': scriptArgs[0] || '',
      '2': scriptArgs[1] || '',
      '@': scriptArgs.join(' '),
      '#': String(scriptArgs.length),
    },
  };

  const lines = scriptText.split('\n');
  let stdout = '';
  let stderr = '';
  let exitCode = 0;
  const trace: BashTraceStep[] = [];
  const customVars: Record<string, string> = {};
  const functions: Record<string, { start: number; end: number }> = {};

  const evalCondition = (condRaw: string): boolean => {
    const cond = expandVars(condRaw.replace(/^\[+\s*|\s*\]+$/g, '').trim(), state);
    const parts = cond.split(/\s+/);
    if (parts[0] === '-f' && parts[1]) {
      const n = getNode(state.vfs, resolvePath(state.cwd, parts[1], state.home));
      return Boolean(n && n.type === 'file');
    }
    if (parts[0] === '-d' && parts[1]) {
      const n = getNode(state.vfs, resolvePath(state.cwd, parts[1], state.home));
      return Boolean(n && n.type === 'dir');
    }
    if (parts[0] === '-e' && parts[1]) {
      return Boolean(getNode(state.vfs, resolvePath(state.cwd, parts[1], state.home)));
    }
    if (parts[0] === '-z') return (parts[1] || '') === '';
    if (parts[0] === '-n') return (parts[1] || '') !== '';
    if (parts.length >= 3) {
      const [a, op, b] = parts;
      const na = Number(a);
      const nb = Number(b);
      if (op === '-eq') return na === nb;
      if (op === '-ne') return na !== nb;
      if (op === '-gt') return na > nb;
      if (op === '-lt') return na < nb;
      if (op === '-ge') return na >= nb;
      if (op === '-le') return na <= nb;
      if (op === '=' || op === '==') return a === b;
      if (op === '!=') return a !== b;
    }
    return Boolean(cond);
  };

  const runBlock = (startIdx: number, endIdx: number, callDepth = 0) => {
    if (callDepth > 25) {
      stderr += 'bash: maximum recursion depth exceeded\n';
      exitCode = 1;
      return;
    }
    let i = startIdx;
    while (i < endIdx) {
      const raw = lines[i].trim();
      if (!raw || raw.startsWith('#')) {
        i++;
        continue;
      }

      // Detect classic Bash space-around-equals syntax error: VAR = val
      const badVarAssign = raw.match(/^([A-Za-z_]\w*)\s+=\s+(.+)$/);
      if (badVarAssign) {
        stderr += `Line ${i + 1}: syntax error — remove spaces around '=' (${badVarAssign[1]}=${badVarAssign[2]})\n`;
        exitCode = 2;
        return;
      }

      // Function definition: my_func() {  or  function my_func {
      const funcMatch = raw.match(/^(?:function\s+)?([A-Za-z_]\w*)(?:\s*\(\))?\s*\{$/);
      if (funcMatch) {
        const fnName = funcMatch[1];
        let depth = 1;
        let j = i + 1;
        while (j < endIdx && depth > 0) {
          const t = lines[j].trim();
          if (t.endsWith('{')) depth++;
          if (t === '}') depth--;
          if (depth > 0) j++;
        }
        if (depth !== 0) {
          stderr += `Line ${i + 1}: syntax error — unclosed function block '${fnName}' (missing '}')\n`;
          exitCode = 2;
          return;
        }
        functions[fnName] = { start: i + 1, end: j };
        trace.push({ lineNumber: i + 1, line: raw, output: `defined function ${fnName}()` });
        i = j + 1;
        continue;
      }

      // Arithmetic $(( ... )) in assignment
      const arithMatch = raw.match(/^([A-Za-z_]\w*)=\$\(\((.+)\)\)$/);
      if (arithMatch) {
        const expr = expandVars(arithMatch[2], state).replace(/\b([A-Za-z_]\w*)\b/g, (id) => {
          const num = Number(state.env[id]);
          return Number.isFinite(num) ? String(num) : '0';
        });
        const safeEval = expr.replace(/[^0-9+\-*/%()\s]/g, '');
        try {
          const val = String(Function(`"use strict"; return (${safeEval})`)());
          state.env[arithMatch[1]] = val;
          customVars[arithMatch[1]] = val;
          trace.push({ lineNumber: i + 1, line: raw, output: `${arithMatch[1]}=${val}` });
        } catch {
          stderr += `Line ${i + 1}: invalid arithmetic expression\n`;
          exitCode = 1;
        }
        i++;
        continue;
      }

      // Command substitution VAR=$(cmd)
      const cmdSubMatch = raw.match(/^([A-Za-z_]\w*)=\$\((.+)\)$/);
      if (cmdSubMatch) {
        const subRes = executeShellInput(cmdSubMatch[2], state);
        state = subRes.nextState;
        const val = subRes.stdout.trim();
        state.env[cmdSubMatch[1]] = val;
        customVars[cmdSubMatch[1]] = val;
        trace.push({ lineNumber: i + 1, line: raw, output: `${cmdSubMatch[1]}="${val}"` });
        i++;
        continue;
      }

      // Variable assignment
      const varMatch = raw.match(/^([A-Za-z_]\w*)=(.*)$/);
      if (varMatch && !raw.startsWith('if ') && !raw.startsWith('for ') && !raw.startsWith('while ')) {
        let rhs = varMatch[2].trim();
        if ((rhs.startsWith('"') && rhs.endsWith('"')) || (rhs.startsWith("'") && rhs.endsWith("'"))) {
          rhs = rhs.slice(1, -1);
        }
        const val = expandVars(rhs, state);
        state.env[varMatch[1]] = val;
        customVars[varMatch[1]] = val;
        trace.push({ lineNumber: i + 1, line: raw, output: `${varMatch[1]}="${val}"` });
        i++;
        continue;
      }

      // while loop
      const whileMatch = raw.match(/^while\s+(.+?)(?:;\s*do)?$/);
      if (whileMatch) {
        const condPart = whileMatch[1].replace(/;\s*do$/, '');
        let bodyStart = i + 1;
        if (lines[bodyStart]?.trim() === 'do') bodyStart++;
        let depth = 1;
        let j = bodyStart;
        while (j < endIdx && depth > 0) {
          const t = lines[j].trim();
          if (t.startsWith('for ') || t.startsWith('while ')) depth++;
          if (t === 'done') depth--;
          if (depth > 0) j++;
        }
        if (depth !== 0) {
          stderr += `Line ${i + 1}: syntax error — unclosed 'while' loop (missing 'done')\n`;
          exitCode = 2;
          return;
        }
        let guard = 0;
        while (evalCondition(condPart) && guard < 100) {
          guard++;
          runBlock(bodyStart, j, callDepth + 1);
        }
        if (guard >= 100) {
          stderr += `Line ${i + 1}: loop stopped after 100 iterations (safety limit)\n`;
        }
        i = j + 1;
        continue;
      }

      // for loop
      const forMatch = raw.match(/^for\s+([A-Za-z_]\w*)\s+in\s+(.+?)(?:;\s*do)?$/);
      if (forMatch) {
        const varName = forMatch[1];
        const listRaw = expandVars(forMatch[2].replace(/;\s*do$/, ''), state);
        const items: string[] = [];
        for (const tok of listRaw.split(/\s+/)) {
          const rangeMatch = tok.match(/^\{(\d+)\.\.(\d+)\}$/);
          if (rangeMatch) {
            const s = parseInt(rangeMatch[1], 10);
            const e = parseInt(rangeMatch[2], 10);
            for (let k = s; k <= e && items.length < 50; k++) items.push(String(k));
          } else if (tok) {
            items.push(tok);
          }
        }
        let bodyStart = i + 1;
        if (lines[bodyStart]?.trim() === 'do') bodyStart++;
        let depth = 1;
        let j = bodyStart;
        while (j < endIdx && depth > 0) {
          const t = lines[j].trim();
          if (t.startsWith('for ') || t.startsWith('while ')) depth++;
          if (t === 'done') depth--;
          if (depth > 0) j++;
        }
        if (depth !== 0) {
          stderr += `Line ${i + 1}: syntax error — unclosed 'for' loop (missing 'done')\n`;
          exitCode = 2;
          return;
        }
        for (const item of items) {
          state.env[varName] = item;
          customVars[varName] = item;
          runBlock(bodyStart, j, callDepth + 1);
        }
        i = j + 1;
        continue;
      }

      // if / elif / else / fi block
      if (raw.startsWith('if ')) {
        const branches: { cond: string | null; start: number; end: number }[] = [];
        let currCond: string | null = raw.replace(/^if\s+/, '').replace(/;\s*then$/, '');
        let j = i + 1;
        if (lines[j]?.trim() === 'then') j++;
        let currStart = j;
        let depth = 1;
        while (j < endIdx && depth > 0) {
          const t = lines[j].trim();
          if (t.startsWith('if ')) depth++;
          else if (depth === 1 && t.startsWith('elif ')) {
            branches.push({ cond: currCond, start: currStart, end: j });
            currCond = t.replace(/^elif\s+/, '').replace(/;\s*then$/, '');
            if (lines[j + 1]?.trim() === 'then') j++;
            currStart = j + 1;
          } else if (depth === 1 && t === 'else') {
            branches.push({ cond: currCond, start: currStart, end: j });
            currCond = null;
            currStart = j + 1;
          } else if (t === 'fi') {
            depth--;
            if (depth === 0) {
              branches.push({ cond: currCond, start: currStart, end: j });
            }
          }
          if (depth > 0) j++;
        }
        if (depth !== 0) {
          stderr += `Line ${i + 1}: syntax error — unclosed 'if' block (missing 'fi')\n`;
          exitCode = 2;
          return;
        }
        for (const br of branches) {
          if (br.cond === null || evalCondition(br.cond)) {
            trace.push({ lineNumber: i + 1, line: raw, output: `branch => ${br.cond ? 'true' : 'else'}` });
            runBlock(br.start, br.end, callDepth + 1);
            break;
          }
        }
        i = j + 1;
        continue;
      }

      if (raw === 'then' || raw === 'do' || raw === 'done' || raw === 'fi' || raw === 'else' || raw === '}') {
        i++;
        continue;
      }

      // Function call check
      const tokens = tokenizeCommand(raw);
      if (tokens[0] && functions[tokens[0]]) {
        const fn = functions[tokens[0]];
        const fnArgs = tokens.slice(1).map((t) => expandVars(t, state));
        const prevArgs = { '1': state.env['1'], '2': state.env['2'], '@': state.env['@'], '#': state.env['#'] };
        state.env['1'] = fnArgs[0] || '';
        state.env['2'] = fnArgs[1] || '';
        state.env['@'] = fnArgs.join(' ');
        state.env['#'] = String(fnArgs.length);
        trace.push({ lineNumber: i + 1, line: raw, output: `call ${tokens[0]}()` });
        runBlock(fn.start, fn.end, callDepth + 1);
        state.env['1'] = prevArgs['1'];
        state.env['2'] = prevArgs['2'];
        state.env['@'] = prevArgs['@'];
        state.env['#'] = prevArgs['#'];
        i++;
        continue;
      }

      const res = executeShellInput(raw, state);
      state = res.nextState;
      stdout += res.stdout;
      stderr += res.stderr;
      exitCode = res.exitCode;
      trace.push({ lineNumber: i + 1, line: raw, output: (res.stdout || res.stderr || 'ok').trim() });
      i++;
    }
  };

  runBlock(0, lines.length);

  return {
    stdout,
    stderr,
    exitCode,
    variables: customVars,
    trace,
    nextState: state,
  };
}

export function getTabCompletions(
  input: string,
  state: ShellSessionState
): { completed: string; suggestions: string[] } {
  const parts = input.split(/\s+/);
  const commands = [
    'pwd', 'ls', 'cd', 'tree', 'find', 'mkdir', 'rmdir', 'touch', 'cp', 'mv', 'rm',
    'ln', 'cat', 'less', 'more', 'head', 'tail', 'nl', 'wc', 'grep', 'sed', 'awk',
    'cut', 'sort', 'uniq', 'tr', 'file', 'stat', 'chmod', 'chown', 'tar', 'gzip',
    'gunzip', 'whoami', 'id', 'groups', 'uname', 'hostname', 'uptime', 'date', 'env',
    'printenv', 'export', 'alias', 'echo', 'printf', 'which', 'history', 'df', 'du',
    'lsblk', 'free', 'ps', 'top', 'kill', 'ping', 'ip', 'ss', 'dig', 'curl',
    'systemctl', 'apt', 'sudo', 'su', 'bash', 'clear', 'help', 'man',
  ];

  if (parts.length <= 1) {
    const prefix = parts[0] || '';
    const matches = commands.filter((c) => c.startsWith(prefix));
    if (matches.length === 1) return { completed: matches[0] + ' ', suggestions: matches };
    return { completed: input, suggestions: matches };
  }

  const last = parts[parts.length - 1];
  const hasSlash = last.includes('/');
  const dirPart = hasSlash ? last.slice(0, last.lastIndexOf('/') + 1) : '';
  const namePrefix = hasSlash ? last.slice(last.lastIndexOf('/') + 1) : last;
  const dirAbs = resolvePath(state.cwd, dirPart || '.', state.home);
  const dirNode = getNode(state.vfs, dirAbs);
  if (!dirNode || dirNode.type !== 'dir' || !dirNode.children) {
    return { completed: input, suggestions: [] };
  }
  const matches = Object.values(dirNode.children)
    .filter((c) => c.name.startsWith(namePrefix))
    .map((c) => c.name + (c.type === 'dir' ? '/' : ''));

  if (matches.length === 1) {
    parts[parts.length - 1] = dirPart + matches[0];
    return { completed: parts.join(' '), suggestions: matches };
  }
  return { completed: input, suggestions: matches };
}
