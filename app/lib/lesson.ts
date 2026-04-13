export interface LessonConversationStep {
  boss: string
  you: string
}

export type LessonDifficulty = "easy" | "medium" | "hard"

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

const lessonDifficultyMap: Record<string, LessonDifficulty> = {
  "1": "easy",
  "2": "easy",
  "3": "easy",
  "4": "easy",
  "5": "easy",
  "6": "easy",
  "7": "easy",
  "8": "easy",
  "9": "easy",
  "10": "easy",
  "11": "medium",
  "12": "medium",
  "13": "medium",
  "14": "medium",
  "15": "medium",
  "16": "medium",
  "17": "hard",
  "18": "hard",
  "19": "hard",
  "20": "hard",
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
    title: "Another feature workflow",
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
    {
    id: "11",
    slug: "inspect-remotes-and-pull-latest",
    title: "Inspect remotes and pull latest changes",
    summary: "Check which remote the repo uses and pull the latest work before starting.",
    scenario:
      "You just opened the repo in the morning and want to sync with the latest remote changes before making edits.",
    goal:
      "Inspect the configured remotes and pull the latest changes from origin.",
    steps: [
      "List the configured remotes",
      "Pull the latest changes from origin",
    ],
    commands: [
      "git remote -v",
      "git pull origin main",
    ],
    conversation: [
      {
        boss: 'Check which remotes are configured before you sync. Run `git remote -v`.',
        you: "I'm checking the configured remotes now.",
      },
      {
        boss: 'Pull the latest changes from origin main before starting work. Run `git pull origin main`.',
        you: "I'm pulling the latest changes from origin now.",
      },
    ],
    logo: {
      initials: "RM",
      hue: "sky",
    },
  },
  {
    id: "12",
    slug: "compare-working-tree-with-diff",
    title: "Review unstaged changes with diff",
    summary: "Inspect exactly what changed before deciding what to stage.",
    scenario:
      "You edited a few files and want to review the actual line changes before adding anything to the index.",
    goal:
      "Check the repo state and inspect the unstaged diff.",
    steps: [
      "Inspect the current repo state",
      "Review the unstaged diff",
    ],
    commands: [
      "git status",
      "git diff",
    ],
    conversation: [
      {
        boss: 'Check the current repo state first. Run `git status`.',
        you: "I'm checking what files changed now.",
      },
      {
        boss: 'Review the unstaged line changes before staging. Run `git diff`.',
        you: "I'm reading the unstaged diff now.",
      },
    ],
    logo: {
      initials: "DF",
      hue: "emerald",
    },
  },
  {
    id: "13",
    slug: "stage-single-file-review-staged-diff",
    title: "Stage one file and review staged diff",
    summary: "Practice staging a single file and verifying exactly what is ready to commit.",
    scenario:
      "You changed multiple files but only want to commit the README changes right now.",
    goal:
      "Stage the README and inspect the staged diff before committing.",
    steps: [
      "Stage the README changes only",
      "Review the staged diff",
      "Commit the staged change",
    ],
    commands: [
      "git add README.md",
      "git diff --staged",
      'git commit -m "refine readme wording"',
    ],
    conversation: [
      {
        boss: 'Stage only the README changes for this commit. Run `git add README.md`.',
        you: "I'm staging only README now.",
      },
      {
        boss: 'Verify exactly what is staged before committing. Run `git diff --staged`.',
        you: "I'm reviewing the staged diff now.",
      },
      {
        boss: 'Commit the staged README update with a clear message. Run `git commit -m "refine readme wording"`.',
        you: "I'm committing the staged README update now.",
      },
    ],
    logo: {
      initials: "SD",
      hue: "rose",
    },
  },
  {
    id: "14",
    slug: "restore-unstaged-file",
    title: "Discard an unstaged file change",
    summary: "Use restore to throw away a local file edit you no longer want.",
    scenario:
      "You experimented with README text locally and decided you do not want to keep those edits.",
    goal:
      "Inspect the repo and discard the unstaged README change.",
    steps: [
      "Check the current repo state",
      "Discard the unstaged README change",
      "Verify the repo state again",
    ],
    commands: [
      "git status",
      "git restore README.md",
      "git status",
    ],
    conversation: [
      {
        boss: 'Check the repo state before removing anything. Run `git status`.',
        you: "I'm checking the repo state first.",
      },
      {
        boss: 'Discard the local unstaged README edit. Run `git restore README.md`.',
        you: "I'm restoring README to the last committed version now.",
      },
      {
        boss: 'Confirm the working tree is cleaner now. Run `git status`.',
        you: "I'm verifying the repo state again.",
      },
    ],
    logo: {
      initials: "RS",
      hue: "amber",
    },
  },
  {
    id: "15",
    slug: "rename-current-branch",
    title: "Rename a local branch",
    summary: "Practice cleaning up a branch name before pushing it to the remote.",
    scenario:
      "You created a branch with a rough name and want to rename it before sharing it with the team.",
    goal:
      "Check the current branch and rename it to a clearer feature name.",
    steps: [
      "Inspect local branches",
      "Rename the current branch",
      "Verify the new branch name",
    ],
    commands: [
      "git branch",
      "git branch -m feature/auth-ui",
      "git branch",
    ],
    conversation: [
      {
        boss: 'Inspect the local branches so you know your current branch name. Run `git branch`.',
        you: "I'm checking the local branches now.",
      },
      {
        boss: 'Rename the current branch to feature/auth-ui. Run `git branch -m feature/auth-ui`.',
        you: "I'm renaming the current branch now.",
      },
      {
        boss: 'Verify the new branch name is in place. Run `git branch`.',
        you: "I'm confirming the branch rename now.",
      },
    ],
    logo: {
      initials: "RN",
      hue: "purple",
    },
  },
  {
    id: "16",
    slug: "fetch-and-review-remote-branches",
    title: "Fetch updates and review remote branches",
    summary: "Separate fetching from pulling so you can inspect remote changes first.",
    scenario:
      "You want to see what changed on the remote before deciding whether to merge anything locally.",
    goal:
      "Fetch from origin and inspect the available remote branches.",
    steps: [
      "Fetch the latest remote updates",
      "List all local and remote branches",
    ],
    commands: [
      "git fetch origin",
      "git branch -a",
    ],
    conversation: [
      {
        boss: 'Fetch the latest remote updates without merging yet. Run `git fetch origin`.',
        you: "I'm fetching the newest remote refs now.",
      },
      {
        boss: 'Review all local and remote branches after fetching. Run `git branch -a`.',
        you: "I'm checking the full branch list now.",
      },
    ],
    logo: {
      initials: "FH",
      hue: "indigo",
    },
  },
  {
    id: "17",
    slug: "merge-feature-branch-into-main",
    title: "Merge a feature branch into main",
    summary: "Practice the local merge flow after feature work is ready.",
    scenario:
      "Your feature branch is complete and you want to merge it into main locally.",
    goal:
      "Switch to main, merge the feature branch, and review the repo state.",
    steps: [
      "Switch to main",
      "Merge the feature branch into main",
      "Inspect the repo state after the merge",
    ],
    commands: [
      "git switch main",
      "git merge feature/navbar",
      "git status",
    ],
    conversation: [
      {
        boss: 'Switch back to main before merging the feature. Run `git switch main`.',
        you: "I'm switching to main now.",
      },
      {
        boss: 'Merge the navbar feature branch into main. Run `git merge feature/navbar`.',
        you: "I'm merging the feature branch into main now.",
      },
      {
        boss: 'Check the repo state after the merge. Run `git status`.',
        you: "I'm verifying the repo state after the merge.",
      },
    ],
    logo: {
      initials: "MG",
      hue: "lime",
    },
  },
  {
    id: "18",
    slug: "delete-merged-branch",
    title: "Delete a merged local branch",
    summary: "Clean up local branches after the work has already been merged.",
    scenario:
      "The feature branch has already been merged, and you want to tidy up your local branch list.",
    goal:
      "Inspect local branches and delete the merged feature branch.",
    steps: [
      "Review the local branches",
      "Delete the merged feature branch",
      "Verify the branch list again",
    ],
    commands: [
      "git branch",
      "git branch -d feature/navbar",
      "git branch",
    ],
    conversation: [
      {
        boss: 'Review the local branches before deleting anything. Run `git branch`.',
        you: "I'm checking the local branch list now.",
      },
      {
        boss: 'Delete the merged navbar branch. Run `git branch -d feature/navbar`.',
        you: "I'm deleting the merged branch now.",
      },
      {
        boss: 'Verify the branch list after cleanup. Run `git branch`.',
        you: "I'm confirming the branch cleanup now.",
      },
    ],
    logo: {
      initials: "DL",
      hue: "pink",
    },
  },
  {
    id: "19",
    slug: "stash-work-and-restore-it",
    title: "Temporarily stash local work",
    summary: "Save unfinished work aside so you can switch context safely.",
    scenario:
      "You started editing files, but an urgent bug appeared and you need to pause your current work without committing it.",
    goal:
      "Inspect the repo, stash the local changes, and verify the working tree is clean.",
    steps: [
      "Inspect the current repo state",
      "Stash the local changes",
      "Check the repo state after stashing",
    ],
    commands: [
      "git status",
      'git stash push -m "wip before urgent fix"',
      "git status",
    ],
    conversation: [
      {
        boss: 'Check the current repo state before stashing. Run `git status`.',
        you: "I'm checking the current changes now.",
      },
      {
        boss: 'Stash the unfinished work with a helpful message. Run `git stash push -m "wip before urgent fix"`.',
        you: "I'm stashing the unfinished work now.",
      },
      {
        boss: 'Confirm the working tree is clean after stashing. Run `git status`.',
        you: "I'm verifying the repo state after stashing.",
      },
    ],
    logo: {
      initials: "SH",
      hue: "cyan",
    },
  },
  {
    id: "20",
    slug: "pop-stash-and-continue",
    title: "Restore stashed work and continue",
    summary: "Bring your paused work back into the working tree after handling something else.",
    scenario:
      "You finished the urgent interruption and now want to continue the work you stashed earlier.",
    goal:
      "List your stashes, restore the latest stash, and inspect the repo state.",
    steps: [
      "List the available stashes",
      "Restore the latest stash",
      "Inspect the repo state after restoring",
    ],
    commands: [
      "git stash list",
      "git stash pop",
      "git status",
    ],
    conversation: [
      {
        boss: 'List the saved stashes before restoring anything. Run `git stash list`.',
        you: "I'm checking the available stashes now.",
      },
      {
        boss: 'Restore the latest stash back into the working tree. Run `git stash pop`.',
        you: "I'm restoring the latest stash now.",
      },
      {
        boss: 'Inspect the repo state after restoring your work. Run `git status`.',
        you: "I'm checking the repo state after restoring the stash.",
      },
    ],
    logo: {
      initials: "SP",
      hue: "violet",
    },
  },
]

export function getLessonById(id: string) {
  return lessons.find((lesson) => lesson.id === id)
}

export function getLessonDifficulty(id: string): LessonDifficulty {
  return lessonDifficultyMap[id] ?? "easy"
}

export type LessonStatus = "not_started" | "in_progress" | "completed"

export function formatLessonStatus(status: string) {
  switch (status) {
    case "not_started":
      return "Not started"
    case "in_progress":
      return "In progress"
    case "completed":
      return "Completed"
    default:
      return "Unknown"
  }
}

export function formatLessonDifficulty(difficulty: LessonDifficulty) {
  switch (difficulty) {
    case "easy":
      return "Easy"
    case "medium":
      return "Medium"
    case "hard":
      return "Hard"
    default:
      return "Unknown"
  }
}
