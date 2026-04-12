export interface LessonConversationStep {
  boss: string
  you: string
}

export type LessonLogoHue =
  | "sky"
  | "emerald"
  | "rose"
  | "amber"
  | "purple"
  | "indigo"
  | "lime"
  | "pink"
  | "cyan"
  | "violet"

export interface Lesson {
  id: string
  slug: string
  title: string
  summary: string
  scenario: string
  goal: string
  steps: string[]
  commands: string[]
  conversation: LessonConversationStep[]
  logo: {
    initials: string
    hue: LessonLogoHue
  }
}

export const lessons: Lesson[] = [
  {
    id: "1",
    slug: "inspect-status-and-history",
    title: "Inspect the repo state",
    summary: "Start by reading the repo before making changes or creating new branches.",
    scenario:
      "You just opened an existing repo and want to understand what changed before touching anything.",
    goal:
      "Inspect the working tree and review the recent commit history.",
    steps: [
      "Check the current working tree state",
      "Review the recent commit history in a compact form",
    ],
    commands: [
      "git status",
      "git log --oneline",
    ],
    conversation: [
      {
        boss: 'Check the current working tree state and tell me what changed. Run `git status`.',
        you: "I'm checking the working tree now and will summarize the modified files.",
      },
      {
        boss: 'Now review the recent commit history in a compact form. Run `git log --oneline`.',
        you: "I'll inspect the one-line log to see the latest commits.",
      },
    ],
    logo: {
      initials: "ST",
      hue: "sky",
    },
  },
  {
    id: "2",
    slug: "stage-and-commit-readme",
    title: "Stage and commit a tracked file",
    summary: "Practice the core add and commit flow on a modified tracked file.",
    scenario:
      "The README already has local edits and you want to save them into the repo history.",
    goal:
      "Stage the README and create a commit with a clear message.",
    steps: [
      "Stage the README changes",
      "Create a commit for those staged changes",
    ],
    commands: [
      "git add README.md",
      'git commit -m "update readme"',
    ],
    conversation: [
      {
        boss: 'Stage the README changes so they are ready to commit. Run `git add README.md`.',
        you: "I'm staging the README now, then I'll commit it cleanly.",
      },
      {
        boss: 'Commit the README with a clear message. Run `git commit -m "update readme"`.',
        you: "I'll commit the staged README with a concise message.",
      },
    ],
    logo: {
      initials: "CM",
      hue: "emerald",
    },
  },
  {
    id: "3",
    slug: "branch-commit-push",
    title: "Create a branch, commit and push",
    summary: "Practice the most common Git workflow you will use on real teams.",
    scenario:
      "You have been asked to start work on a small feature without using main.",
    goal:
      "Create a feature branch, stage your work, commit it with a useful message, and push the branch to origin.",
    steps: [
      "Create a new branch",
      "Stage your changes",
      "Commit with a useful message",
      "Push the branch to remote origin",
    ],
    commands: [
      "git checkout -b feature/navbar",
      "git add .",
      'git commit -m "add navbar"',
      "git push origin feature/navbar",
    ],
    conversation: [
      {
        boss: 'Create a new branch for the feature work. Run `git checkout -b feature/navbar`.',
        you: "I'm creating the feature branch now.",
      },
      {
        boss: 'Stage your changes once the branch is ready. Run `git add .`.',
        you: "I'll stage the modified files now.",
      },
      {
        boss: 'Commit with a useful message so the history is clear. Run `git commit -m "add navbar"`.',
        you: "I'm committing with a clear message.",
      },
      {
        boss: 'Push the branch to origin when you are done. Run `git push origin feature/navbar`.',
        you: "I'm pushing the branch to origin now.",
      },
    ],
    logo: {
      initials: "BR",
      hue: "rose",
    },
  },
  {
    id: "4",
    slug: "branch-with-switch",
    title: "Create a branch with switch",
    summary: "Use the newer `git switch -c` syntax to create and move onto a branch.",
    scenario:
      "Your team prefers the newer branch-switching commands and wants feature work kept off main.",
    goal:
      "Create a feature branch with `switch`, commit your change, and push it to origin.",
    steps: [
      "Create and switch to the docs branch",
      "Stage the README changes",
      "Commit the staged change",
      "Push the branch to origin",
    ],
    commands: [
      "git switch -c feature/docs",
      "git add README.md",
      'git commit -m "update docs"',
      "git push origin feature/docs",
    ],
    conversation: [
      {
        boss: 'Use `git switch -c` to create and move onto the docs branch. Run `git switch -c feature/docs`.',
        you: "I'm switching to the new docs branch.",
      },
      {
        boss: 'Stage the README changes once the branch is ready. Run `git add README.md`.',
        you: "I'm staging README now.",
      },
      {
        boss: 'Commit the staged changes with a good message. Run `git commit -m "update docs"`.',
        you: "I'm committing the README update.",
      },
      {
        boss: 'Push the branch to origin when you are done. Run `git push origin feature/docs`.',
        you: "I'm pushing the docs branch to origin.",
      },
    ],
    logo: {
      initials: "SW",
      hue: "amber",
    },
  },
  {
    id: "5",
    slug: "review-branches",
    title: "Review local branches",
    summary: "Practice checking local branch state before you create more work.",
    scenario:
      "Before starting a fix, you want to inspect what branches already exist and then create a new one.",
    goal:
      "List the local branches and create a new branch for the fix.",
    steps: [
      "List the local branches",
      "Create a branch for the fix",
    ],
    commands: [
      "git branch",
      "git checkout -b fix/readme-copy",
    ],
    conversation: [
      {
        boss: 'List the local branches first so you do not create a duplicate. Run `git branch`.',
        you: "I'm checking the branch list now.",
      },
      {
        boss: 'Create a new fix branch once you are sure the name is free. Run `git checkout -b fix/readme-copy`.',
        you: "I'm creating the fix branch now.",
      },
    ],
    logo: {
      initials: "RV",
      hue: "purple",
    },
  },
  {
    id: "6",
    slug: "stage-all-and-commit",
    title: "Stage all tracked changes",
    summary: "Use `git add .` when you want to stage everything currently changed in the repo.",
    scenario:
      "You reviewed the repo and are ready to stage everything that changed in one go.",
    goal:
      "Inspect the repo, stage all local changes, and commit them.",
    steps: [
      "Inspect the repo state",
      "Stage all current changes",
      "Commit the staged changes",
    ],
    commands: [
      "git status",
      "git add .",
      'git commit -m "polish readme"',
    ],
    conversation: [
      {
        boss: 'Inspect the current repo state first. Run `git status`.',
        you: "I'm checking the status now.",
      },
      {
        boss: 'Stage all current changes once you know what is modified. Run `git add .`.',
        you: "I'm staging everything now.",
      },
      {
        boss: 'Commit the staged changes when you are ready. Run `git commit -m "polish readme"`.',
        you: "I'm committing the staged work now.",
      },
    ],
    logo: {
      initials: "AD",
      hue: "cyan",
    },
  },
  {
    id: "7",
    slug: "read-history-full-log",
    title: "Read the full commit log",
    summary: "Move from the compact history view to the fuller commit log format.",
    scenario:
      "A teammate mentioned a recent change, and you want to inspect the history in both compact and full formats.",
    goal:
      "Read the history in one-line form and then inspect the fuller commit log.",
    steps: [
      "Review compact commit history",
      "Review the full commit log",
    ],
    commands: [
      "git log --oneline",
      "git log",
    ],
    conversation: [
      {
        boss: 'Start with the compact history for a quick overview. Run `git log --oneline`.',
        you: "I'm checking the one-line log now.",
      },
      {
        boss: 'Then inspect the full commit log for the details. Run `git log`.',
        you: "I'm reading the full log now.",
      },
    ],
    logo: {
      initials: "LG",
      hue: "indigo",
    },
  },
  {
    id: "8",
    slug: "finish-and-push-cleanup-branch",
    title: "Finish a cleanup branch",
    summary: "Run a full branch, add, commit, and push workflow on a different branch name.",
    scenario:
      "You want to clean up the README and send the work on a dedicated cleanup branch.",
    goal:
      "Create a cleanup branch, commit the change, and push it to origin.",
    steps: [
      "Create the cleanup branch",
      "Stage the change",
      "Commit the change",
      "Push the branch",
    ],
    commands: [
      "git checkout -b chore/cleanup",
      "git add README.md",
      'git commit -m "cleanup readme"',
      "git push origin chore/cleanup",
    ],
    conversation: [
      {
        boss: 'Create the cleanup branch for the README work. Run `git checkout -b chore/cleanup`.',
        you: "I'm creating the cleanup branch now.",
      },
      {
        boss: 'Stage the README once the branch is ready. Run `git add README.md`.',
        you: "I'm staging README now.",
      },
      {
        boss: 'Commit the cleanup change with a good message. Run `git commit -m "cleanup readme"`.',
        you: "I'm committing the cleanup change.",
      },
      {
        boss: 'Push the cleanup branch to origin. Run `git push origin chore/cleanup`.',
        you: "I'm pushing the branch now.",
      },
    ],
    logo: {
      initials: "CL",
      hue: "pink",
    },
  },
  {
    id: "9",
    slug: "status-branch-and-commit",
    title: "Inspect, branch, and commit",
    summary: "Combine inspection with a feature branch workflow to practice a more realistic sequence.",
    scenario:
      "You want to confirm the repo state before creating a feature branch and saving your work.",
    goal:
      "Inspect the repo, create a branch, stage changes, and commit them.",
    steps: [
      "Inspect the working tree",
      "Create a branch for the footer work",
      "Stage all changes",
      "Commit the staged changes",
    ],
    commands: [
      "git status",
      "git checkout -b feature/footer",
      "git add .",
      'git commit -m "add footer"',
    ],
    conversation: [
      {
        boss: 'Confirm the repo state before creating the footer branch. Run `git status`.',
        you: "I'm checking status now.",
      },
      {
        boss: 'Create the new feature branch once you are ready. Run `git checkout -b feature/footer`.',
        you: "I'm creating the footer branch.",
      },
      {
        boss: 'Stage all changes for the feature. Run `git add .`.',
        you: "I'm staging everything now.",
      },
      {
        boss: 'Commit the staged footer changes. Run `git commit -m "add footer"`.',
        you: "I'm committing the footer work now.",
      },
    ],
    logo: {
      initials: "FT",
      hue: "lime",
    },
  },
  {
    id: "10",
    slug: "full-feature-workflow-alt-branch",
    title: "Complete another feature workflow",
    summary: "Repeat the full workflow on a new branch name until the sequence feels automatic.",
    scenario:
      "You are starting a profile settings task and want to complete the full Git workflow without prompts.",
    goal:
      "Create the branch, stage the change, commit it, and push it to origin.",
    steps: [
      "Create the profile settings branch",
      "Stage the README changes",
      "Commit the staged change",
      "Push the branch to origin",
    ],
    commands: [
      "git checkout -b feature/profile-settings",
      "git add README.md",
      'git commit -m "add profile settings"',
      "git push origin feature/profile-settings",
    ],
    conversation: [
      {
        boss: 'Create the profile-settings branch for this work. Run `git checkout -b feature/profile-settings`.',
        you: "I'm creating the branch now.",
      },
      {
        boss: 'Stage the README changes next. Run `git add README.md`.',
        you: "I'm staging the README now.",
      },
      {
        boss: 'Commit the staged change with a clear message. Run `git commit -m "add profile settings"`.',
        you: "I'm committing the staged work now.",
      },
      {
        boss: 'Push the branch to origin when done. Run `git push origin feature/profile-settings`.',
        you: "I'm pushing the branch now.",
      },
    ],
    logo: {
      initials: "PR",
      hue: "violet",
    },
  },
]

export function getLessonById(id: string) {
  return lessons.find((lesson) => lesson.id === id)
}

export function formatLessonStatus(
  status: "not_started" | "in_progress" | "completed"
) {
  switch (status) {
    case "not_started":
      return "Not started"
    case "in_progress":
      return "In progress"
    case "completed":
      return "Completed"
  }
}
