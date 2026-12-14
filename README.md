# LINUXVERSE

An interactive, university-grade Linux learning platform designed to take complete beginners from their first terminal command to practical Linux system administration.

> **Simulation Boundary:** All shell commands, filesystem mutations, processes, packages, and network checks execute inside an isolated browser-based virtual Linux environment (`src/lib/linux/`). No commands are ever executed on a host operating system or server.

---

## Features

- **The First 30 Minutes of Linux**: A 6-stage interactive beginner bootcamp pairing clear explanations, quick comprehension checks, and live terminal verification.
- **16-Module Structured Curriculum**: Covers Linux architecture, shell fundamentals, FHS navigation, permissions, processes, networking, Bash scripting, package management, systemd services, SSH/UFW hardening, storage, logs, cron, and containers.
- **Interactive Browser Terminal**: Multi-tab shell emulator supporting 45+ commands (`ls`, `cd`, `mkdir`, `cp`, `mv`, `rm`, `cat`, `less`, `head`, `tail`, `grep`, `find`, `sed`, `awk`, `chmod`, `chown`, `ps`, `top`, `kill`, `df`, `du`, `free`, `ip`, `ping`, `curl`, `tar`, `gzip`, `sudo`, `apt`, `systemctl`, `man`), pipes (`|`), redirection (`>`, `>>`, `<`, `2>/dev/null`), command chaining (`&&`, `||`, `;`), history navigation, and Tab autocomplete.
- **8 Visual Simulators**:
  1. Interactive Filesystem Explorer (`/`, `/etc`, `/var/log`, `/home/student`, permissions, inodes)
  2. Permissions & `chmod` Octal/Symbolic Calculator
  3. Process Manager Simulator (search, state filter, `PPID` tree view, signals, `renice`)
  4. Networking & DNS Topology Lab
  5. Bash Scripting Playground (functions, `if/elif/else`, `for`/`while` loops, `$()` substitution, step trace)
  6. APT Package Manager Simulator
  7. Linux Boot Sequence Visualizer (UEFI -> GRUB2 -> Kernel -> Initramfs -> systemd)
  8. Pipes, Streams & Command Chaining Visualizer (`stdin`, `stdout`, `stderr`, `&&`, `||`)
- **Searchable Command Reference**: Manual pages with syntax, flags, expected outputs, safety warnings, and inline sandbox execution.
- **Practical Challenges & Proficiency Assessment**: Virtual filesystem missions verified automatically against live terminal state, plus a graded Linux proficiency exam.
- **Learning Dashboard**: Tracks XP, levels, daily streak, command mastery, badges, bookmarks, dark/light theme, and JSON export/import backup in `localStorage`.

---

## Tech Stack

- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite 8
- **Styling**: Tailwind CSS 4 (`@tailwindcss/vite`)
- **Icons & Motion**: `lucide-react`, `motion`
- **Testing**: Node.js built-in test runner (`node:test` + `tsx`)

---

## Installation

Requires **Node.js 20+** and **npm 10+**.

```bash
npm install
```

---

## Development Commands

Start the local development server on port `3000`:

```bash
npm run dev
```

Type-check the TypeScript codebase:

```bash
npm run lint
```

---

## Build & Test Commands

Run the automated test suite (terminal engine, VFS, permissions, Bash interpreter, curriculum, challenges, and progress sanitization):

```bash
npm test
```

Create a production bundle in `dist/`:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

---

## Folder Structure

```text
├── public/
│   └── favicon.svg                 # Application icon
├── src/
│   ├── assets/images/              # Local curriculum and lab imagery
│   ├── components/
│   │   ├── challenges/             # Practical VFS missions & proficiency exam
│   │   ├── commands/               # Searchable Command Reference UI
│   │   ├── dashboard/              # XP, badges, mastery, JSON backup UI
│   │   ├── diagrams/               # Architecture & concept diagrams
│   │   ├── home/                   # Landing page & live terminal preview
│   │   ├── layout/                 # Navigation shell & Ctrl+K global search
│   │   ├── lessons/                # 16-module curriculum & lesson runner
│   │   ├── simulators/             # 8 interactive Linux system simulators
│   │   ├── terminal/               # Multi-tab interactive terminal UI
│   │   └── thirty/                 # First 30 Minutes guided bootcamp
│   ├── context/
│   │   ├── ProgressContext.tsx     # Local progress persistence & sanitization
│   │   └── TerminalContext.tsx     # Multi-tab shell session state
│   ├── data/
│   │   ├── modules/                # Curriculum Part 1–4 (16 modules)
│   │   ├── challenges.ts           # Practical VFS challenges & exam
│   │   ├── commands.ts             # Command Reference manual entries
│   │   ├── curriculum.ts           # Aggregated modules & lesson helpers
│   │   └── thirtyMinutes.ts        # 6-stage beginner guide definitions
│   ├── lib/linux/
│   │   ├── shell.ts                # Command parser, pipes, redirection, Bash engine
│   │   ├── systemState.ts          # Simulated processes, sockets, APT packages
│   │   └── vfs.ts                  # Virtual Filesystem tree & permission math
│   ├── types/linux.ts              # Shared TypeScript interfaces
│   ├── App.tsx                     # ErrorBoundary, lazy routes, SEO titles
│   ├── index.css                   # Tailwind CSS 4 configuration
│   └── main.tsx                    # React entry point
├── tests/
│   └── linuxverse.test.ts          # Automated unit & integration tests
├── .env.example                    # Optional environment template
├── index.html                      # Entry HTML, OpenGraph & JSON-LD metadata
├── package.json                    # Scripts and dependencies
└── vercel.json                     # Vercel SPA routing & asset cache headers
```

---

## Environment Variables

No secrets or external API keys are required to run LINUXVERSE locally or deploy it as a static Vite application. Progress and terminal preferences are stored locally in the browser (`localStorage`) with JSON export/import backup.

See `.env.example` if deploying inside an environment that supplies `GEMINI_API_KEY` or `APP_URL`. Never commit `.env` files containing real credentials.

---

## Vercel Deployment Instructions

`vercel.json` is pre-configured with Vite build settings and SPA fallback rewrites.

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the repository in the [Vercel Dashboard](https://vercel.com/new).
3. Confirm the preset settings (automatically detected from `vercel.json`):
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Click **Deploy**. All routes resolve cleanly via `index.html`, and assets in `/assets/*` are served with immutable caching headers.
