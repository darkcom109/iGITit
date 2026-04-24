export interface CommandReference {
  command: string
  title: string
  description: string
  detail: string
}

function createCommandReference(
  command: string,
  title: string,
  description: string,
  detail: string
): CommandReference {
  return {
    command,
    title,
    description,
    detail,
  }
}

export function getCommandReference(command: string): CommandReference {
  if (command === "git status") {
    return createCommandReference(
      command,
      "Inspect the working tree",
      "`git status` shows your current branch and whether files are modified, staged, or clean.",
      "Use this before and after changes to understand what Git thinks has happened in the repo. It is the fastest way to orient yourself before staging, committing, restoring, or switching branches."
    )
  }

  if (command === "git branch") {
    return createCommandReference(
      command,
      "List local branches",
      "`git branch` shows the local branches that exist in your repository.",
      "Use this when you want to check which branches already exist, confirm the current branch, or verify that a branch rename or deletion worked."
    )
  }

  if (command === "git branch -a") {
    return createCommandReference(
      command,
      "List local and remote branches",
      "`git branch -a` shows both local branches and remote-tracking branches.",
      "This is useful after fetching from origin because it gives you the full branch picture, not just what exists locally."
    )
  }

  if (command === "git log --oneline") {
    return createCommandReference(
      command,
      "Read compact commit history",
      "`git log --oneline` shows recent commits in a short one-line format.",
      "Use it when you want a quick scan of recent history without reading full commit bodies. It is useful for verifying the latest commit messages and understanding recent repo activity."
    )
  }

  if (command === "git log") {
    return createCommandReference(
      command,
      "Read full commit history",
      "`git log` shows the fuller commit history with author, date, and commit message detail.",
      "Use this when the compact view is not enough and you want more context about when a change happened and who made it."
    )
  }

  if (command === "git add .") {
    return createCommandReference(
      command,
      "Stage all current changes",
      "`git add .` stages the current modified files under the current directory tree.",
      "Use this when you intentionally want to prepare everything you changed for commit. It is efficient, but you should be sure you really want all those changes in the next commit."
    )
  }

  if (/^git add /.test(command)) {
    return createCommandReference(
      command,
      "Stage a specific file",
      `\`${command}\` stages only the named file instead of staging everything.`,
      "Use this when you want tighter control over what goes into the next commit. It is especially useful when you changed multiple files but only want to commit one piece of work."
    )
  }

  if (/^git commit -m "(.+)"$/.test(command)) {
    return createCommandReference(
      command,
      "Create a commit",
      "`git commit -m ...` creates a new commit from the staged snapshot in the index.",
      "Use this after staging the exact changes you want to save in history. A good commit message should explain the change clearly enough that you can understand it later from the log."
    )
  }

  if (/^git (?:checkout -b|switch -c) /.test(command)) {
    return createCommandReference(
      command,
      "Create and switch to a branch",
      `\`${command}\` creates a new branch and moves you onto it immediately.`,
      "Use this when starting a new feature or fix. It keeps your work off main and gives you an isolated place to make commits."
    )
  }

  if (command === "git switch main") {
    return createCommandReference(
      command,
      "Switch branches",
      "`git switch main` moves you onto the `main` branch.",
      "Use this before merging into main or when you want to stop working on the current feature branch and return to the main line of development."
    )
  }

  if (/^git push origin /.test(command)) {
    return createCommandReference(
      command,
      "Publish a branch to origin",
      `\`${command}\` pushes your local branch commits to the remote named origin.`,
      "Use this when your local branch is ready to share. It publishes your work so it can be reviewed, merged, or backed up on the remote."
    )
  }

  if (command === "git remote -v") {
    return createCommandReference(
      command,
      "Inspect configured remotes",
      "`git remote -v` shows the remote names and URLs used for fetch and push.",
      "Use this to confirm which remote repo you are connected to before fetching or pulling."
    )
  }

  if (command === "git pull origin main") {
    return createCommandReference(
      command,
      "Pull the latest main branch",
      "`git pull origin main` fetches from origin and updates your local main branch with the newest changes.",
      "Use this when you want your local main branch to match the current remote version. It combines fetch and integration into one step."
    )
  }

  if (command === "git fetch origin") {
    return createCommandReference(
      command,
      "Fetch remote updates safely",
      "`git fetch origin` downloads remote updates without merging them into your current branch.",
      "Use this when you want to inspect what changed on the remote before deciding whether to merge or pull."
    )
  }

  if (command === "git diff") {
    return createCommandReference(
      command,
      "Review unstaged changes",
      "`git diff` shows line-by-line unstaged changes in your working tree.",
      "Use this before staging so you can verify exactly what changed and catch accidental edits."
    )
  }

  if (command === "git diff --staged") {
    return createCommandReference(
      command,
      "Review staged changes",
      "`git diff --staged` shows exactly what is already in the index and ready to commit.",
      "Use this right before committing if you want to confirm the staged snapshot is correct."
    )
  }

  if (/^git restore /.test(command)) {
    return createCommandReference(
      command,
      "Discard an unstaged file change",
      `\`${command}\` restores a file back to its committed version in the working tree.`,
      "Use this when you want to throw away a local unstaged edit and go back to the last committed version of that file."
    )
  }

  if (/^git branch -m /.test(command)) {
    return createCommandReference(
      command,
      "Rename the current branch",
      `\`${command}\` renames the branch you are currently on.`,
      "Use this when a branch name is too vague, inaccurate, or inconsistent and you want to clean it up before sharing it."
    )
  }

  if (/^git merge /.test(command)) {
    return createCommandReference(
      command,
      "Merge another branch into the current one",
      `\`${command}\` merges the named branch into whichever branch you currently have checked out.`,
      "Use this when feature work is ready to be integrated. Make sure you are on the branch that should receive the incoming changes before you run it."
    )
  }

  if (/^git branch -d /.test(command)) {
    return createCommandReference(
      command,
      "Delete a merged local branch",
      `\`${command}\` deletes a local branch after Git confirms it is safe to remove.`,
      "Use this for cleanup after a branch has already been merged and is no longer needed locally."
    )
  }

  if (/^git stash push -m "(.+)"$/.test(command)) {
    return createCommandReference(
      command,
      "Temporarily stash local work",
      "`git stash push -m ...` saves your current local changes and clears them from the working tree.",
      "Use this when you need to pause unfinished work without committing it, such as when switching to a more urgent task."
    )
  }

  if (command === "git stash list") {
    return createCommandReference(
      command,
      "Review saved stash entries",
      "`git stash list` shows the saved stash entries currently available.",
      "Use this before restoring stashed work so you know what is available and which entry you are about to reapply."
    )
  }

  if (command === "git stash pop") {
    return createCommandReference(
      command,
      "Restore the latest stash",
      "`git stash pop` reapplies the latest stash to the working tree and removes that stash entry.",
      "Use this when you are ready to continue the paused work you previously saved with stash."
    )
  }

  return createCommandReference(
    command,
    "Git command",
    `\`${command}\` is one of the commands you have practiced in iGITit.`,
    "Keep using lessons and capstones to build intuition for when and why to use this command in a real workflow."
  )
}
