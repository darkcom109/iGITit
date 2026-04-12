export interface Lesson {
  id: string
  slug: string
  title: string
  summary: string
  scenario: string
  goal: string
  steps: string[]
  commands: string[]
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
  },
]

export function getLessonById(id: string) {
  return lessons.find((lesson) => lesson.id === id)
}
