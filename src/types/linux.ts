export type PageRoute =
  | 'home'
  | 'learn'
  | 'thirty-minutes'
  | 'terminal'
  | 'simulators'
  | 'challenges'
  | 'commands'
  | 'dashboard';

export type SimulatorId =
  | 'filesystem'
  | 'permissions'
  | 'processes'
  | 'networking'
  | 'bash'
  | 'packages'
  | 'boot'
  | 'pipes';

export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';

export type DiagramKind =
  | 'linux-architecture'
  | 'terminal-shell'
  | 'filesystem-tree'
  | 'permissions-matrix'
  | 'users-groups'
  | 'process-lifecycle'
  | 'package-workflow'
  | 'network-dns-tcp'
  | 'bash-execution'
  | 'pipes-redirection'
  | 'boot-systemd'
  | 'storage-inodes'
  | 'security-layers'
  | 'containers-cgroups';

export interface CommandExample {
  command: string;
  output: string;
  lineExplanations: string[];
}

export interface CommandFlag {
  flag: string;
  description: string;
}

export interface QuizQuestion {
  id: string;
  type: 'multiple-choice' | 'true-false' | 'predict-output' | 'write-command' | 'find-error';
  prompt: string;
  codeSnippet?: string;
  options?: string[];
  correctAnswer: string;
  acceptableAnswers?: string[];
  explanation: string;
}

export interface LessonPractice {
  instruction: string;
  hint: string;
  starterCommand?: string;
  validationType: 'command-match' | 'vfs-exists' | 'vfs-content' | 'output-contains';
  expectedPattern: string;
  targetPath?: string;
  xpReward: number;
}

export interface Lesson {
  id: string;
  moduleId: string;
  order: number;
  title: string;
  durationMinutes: number;
  difficulty: Difficulty;
  definition: string;
  whyItExists: string;
  whyItMatters: string;
  howItWorks: string;
  detailedExplanation: string[];
  diagram?: DiagramKind;
  diagramCaption?: string;
  syntax?: string;
  flags?: CommandFlag[];
  examples: CommandExample[];
  realWorldUseCases: string[];
  commonMistakes: string[];
  bestPractices: string[];
  relatedConcepts: string[];
  simulatorNote?: string;
  recommendedSimulator?: SimulatorId;
  practice: LessonPractice;
  quiz: QuizQuestion[];
  summary: string[];
}

export interface Module {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  level: Difficulty;
  estimatedHours: number;
  topicsCovered: string[];
  lessons: Lesson[];
}

export interface CommandReferenceItem {
  name: string;
  category:
    | 'Navigation'
    | 'File Operations'
    | 'Reading Files'
    | 'Text Processing'
    | 'System Info'
    | 'Disks & Storage'
    | 'Archives'
    | 'Users & Permissions'
    | 'Processes'
    | 'Packages'
    | 'Networking'
    | 'Services & Shell';
  summary: string;
  syntax: string;
  options: CommandFlag[];
  examples: CommandExample[];
  related: string[];
  safetyWarning?: string;
  exercisePrompt: string;
  exerciseHint: string;
}

export interface ChallengeItem {
  id: string;
  title: string;
  cadence: 'Daily' | 'Weekly' | 'Mission' | 'Scenario';
  difficulty: Difficulty;
  xpReward: number;
  category: string;
  problemStatement: string;
  learningObjective: string;
  hints: string[];
  validationMode: 'terminal-vfs' | 'command-string';
  initialSetupCommands?: string[];
  checkLabel: string;
  expectedCommandPattern?: string;
  requiredFiles?: { path: string; contains?: string; permissions?: string }[];
  requiredRemovedPaths?: string[];
  explanation: string;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  criteriaLabel: string;
  xpBonus: number;
}

export interface UserProgressState {
  profileName: string;
  accountMode: 'guest' | 'local-account';
  dailyGoalMinutes: number;
  xp: number;
  streakDays: number;
  lastActiveDate: string;
  completedLessons: string[];
  completedThirtyMinStages: number[];
  completedChallenges: string[];
  quizScores: Record<string, number>;
  commandMastery: Record<string, number>;
  unlockedBadges: string[];
  bookmarks: string[];
  recentLessons: string[];
  commandsExecutedCount: number;
  simulatorsUsed: SimulatorId[];
}
