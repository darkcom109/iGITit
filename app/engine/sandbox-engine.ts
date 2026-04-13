import LightningFS from "@isomorphic-git/lightning-fs"
import * as git from "isomorphic-git"

const SANDBOX_DIR = "/repos/lesson-1"
const SANDBOX_NAME = "igitit-lesson-1"
const README_PATH = `${SANDBOX_DIR}/README.md`
const README_BASE = "# iGITit Sandbox\n\nThis repo was created in the browser.\n"
const README_DIRTY = `${README_BASE}\nNavbar notes added.\n`

export interface GitSandboxInstance {
  fs: LightningFS
  dir: string
}

export interface GitCommandResult {
  ok: boolean
  output: string
}

export interface GitCommandInput {
  sandbox: GitSandboxInstance
  command: string
}

type StatusRow = [string, 0 | 1, 0 | 1 | 2, 0 | 1 | 2 | 3]

export async function initialiseSandbox(): Promise<GitSandboxInstance> {
  const fs = new LightningFS(SANDBOX_NAME, { wipe: true })
  const pfs = fs.promises

  await pfs.mkdir("/repos")
  await pfs.mkdir(SANDBOX_DIR)

  await git.init({
    fs,
    dir: SANDBOX_DIR,
    defaultBranch: "main",
  })

  await git.setConfig({
    fs,
    dir: SANDBOX_DIR,
    path: "user.name",
    value: "iGITit Learner",
  })

  await git.setConfig({
    fs,
    dir: SANDBOX_DIR,
    path: "user.email",
    value: "learner@example.com",
  })

  await pfs.writeFile(README_PATH, README_BASE)

  await git.add({
    fs,
    dir: SANDBOX_DIR,
    filepath: "README.md",
  })

  await git.commit({
    fs,
    dir: SANDBOX_DIR,
    message: "initial commit",
  })

  await pfs.writeFile(README_PATH, README_DIRTY)
  await saveStoredStashes(
    {
      fs,
      dir: SANDBOX_DIR,
    },
    ["wip before urgent fix"]
  )

  return {
    fs,
    dir: SANDBOX_DIR,
  }
}

function describeStatusRow([filepath, head, workdir, stage]: StatusRow): string | null {
  if (head === 0 && workdir === 2 && stage === 0) return `untracked: ${filepath}`
  if (head === 0 && workdir === 2 && stage === 2) return `new file staged: ${filepath}`
  if (head === 0 && workdir === 2 && stage === 3) return `new file staged with unstaged changes: ${filepath}`
  if (head === 1 && workdir === 1 && stage === 1) return null
  if (head === 1 && workdir === 2 && stage === 1) return `modified: ${filepath}`
  if (head === 1 && workdir === 2 && stage === 2) return `modified and staged: ${filepath}`
  if (head === 1 && workdir === 2 && stage === 3) return `modified, staged, and changed again: ${filepath}`
  if (head === 1 && workdir === 0 && stage === 1) return `deleted: ${filepath}`
  if (head === 1 && workdir === 0 && stage === 0) return `deleted and staged: ${filepath}`
  if (head === 1 && workdir === 2 && stage === 0) return `deleted and recreated: ${filepath}`
  if (head === 1 && workdir === 1 && stage === 0) return `deleted in index: ${filepath}`

  return `changed: ${filepath}`
}

async function getCurrentBranchName(sandbox: GitSandboxInstance): Promise<string> {
  const branch = await git.currentBranch({
    fs: sandbox.fs,
    dir: sandbox.dir,
    fullname: false,
  })

  return branch ?? "HEAD"
}

async function getBranchOid(
  sandbox: GitSandboxInstance,
  branchName: string
): Promise<string | null> {
  try {
    return await git.resolveRef({
      fs: sandbox.fs,
      dir: sandbox.dir,
      ref: branchName,
    })
  } catch {
    return null
  }
}

async function readFileIfExists(fs: LightningFS, filepath: string): Promise<string | null> {
  try {
    const data = await fs.promises.readFile(filepath, "utf8")
    return typeof data === "string" ? data : String(data)
  } catch {
    return null
  }
}

async function writeReadme(sandbox: GitSandboxInstance, content: string): Promise<void> {
  await sandbox.fs.promises.writeFile(README_PATH, content)
}

async function getHeadReadme(sandbox: GitSandboxInstance): Promise<string | null> {
  try {
    const { blob } = await git.readBlob({
      fs: sandbox.fs,
      dir: sandbox.dir,
      oid: "HEAD",
      filepath: "README.md",
    })

    return new TextDecoder().decode(blob)
  } catch {
    return null
  }
}

async function isReadmeStaged(sandbox: GitSandboxInstance): Promise<boolean> {
  const matrix = await git.statusMatrix({
    fs: sandbox.fs,
    dir: sandbox.dir,
  })

  const readme = matrix.find((row) => row[0] === "README.md") as StatusRow | undefined
  if (!readme) return false

  const [, , , stage] = readme
  return stage === 2 || stage === 3
}

function buildSimpleReadmeDiff(beforeText: string, afterText: string): string {
  const beforeLines = beforeText.split("\n")
  const afterLines = afterText.split("\n")

  const removed = beforeLines.filter((line) => !afterLines.includes(line) && line.length > 0)
  const added = afterLines.filter((line) => !beforeLines.includes(line) && line.length > 0)

  return [
    "diff --git a/README.md b/README.md",
    "--- a/README.md",
    "+++ b/README.md",
    "@@",
    ...removed.map((line) => `-${line}`),
    ...added.map((line) => `+${line}`),
  ].join("\n")
}

async function getWorkingTreeDiff(sandbox: GitSandboxInstance): Promise<string> {
  const headReadme = await getHeadReadme(sandbox)
  const worktreeReadme = await readFileIfExists(sandbox.fs, README_PATH)

  if (headReadme === null || worktreeReadme === null || headReadme === worktreeReadme) {
    return ""
  }

  return buildSimpleReadmeDiff(headReadme, worktreeReadme)
}

async function getStagedDiff(sandbox: GitSandboxInstance): Promise<string> {
  const staged = await isReadmeStaged(sandbox)
  if (!staged) return ""

  const headReadme = await getHeadReadme(sandbox)
  const worktreeReadme = await readFileIfExists(sandbox.fs, README_PATH)

  if (headReadme === null || worktreeReadme === null || headReadme === worktreeReadme) {
    return ""
  }

  return buildSimpleReadmeDiff(headReadme, worktreeReadme)
}

async function ensureBranchExists(
  sandbox: GitSandboxInstance,
  branchName: string
): Promise<void> {
  const branches = await git.listBranches({
    fs: sandbox.fs,
    dir: sandbox.dir,
  })

  if (!branches.includes(branchName)) {
    await git.branch({
      fs: sandbox.fs,
      dir: sandbox.dir,
      ref: branchName,
    })
  }
}

async function ensureDemoBranch(
  sandbox: GitSandboxInstance,
  branchName: string,
  mode: "synced" | "ahead"
): Promise<void> {
  const branches = await git.listBranches({
    fs: sandbox.fs,
    dir: sandbox.dir,
  })

  const mainOid = await getBranchOid(sandbox, "main")
  if (!mainOid) {
    return
  }

  if (mode === "synced") {
    if (!branches.includes(branchName)) {
      await git.branch({
        fs: sandbox.fs,
        dir: sandbox.dir,
        ref: branchName,
        object: mainOid,
      })
    }

    return
  }

  const branchOid = await getBranchOid(sandbox, branchName)
  if (branchOid && branchOid !== mainOid) {
    return
  }

  const originalBranch = await getCurrentBranchName(sandbox)
  const originalReadme = await readFileIfExists(sandbox.fs, README_PATH)

  if (!branches.includes(branchName)) {
    await git.branch({
      fs: sandbox.fs,
      dir: sandbox.dir,
      ref: branchName,
      object: mainOid,
    })
  }

  await git.checkout({
    fs: sandbox.fs,
    dir: sandbox.dir,
    ref: branchName,
  })

  const branchHeadReadme = await getHeadReadme(sandbox)
  await writeReadme(
    sandbox,
    `${branchHeadReadme ?? README_BASE}\nFeature work for ${branchName}.\n`
  )
  await git.add({
    fs: sandbox.fs,
    dir: sandbox.dir,
    filepath: "README.md",
  })
  await git.commit({
    fs: sandbox.fs,
    dir: sandbox.dir,
    ref: branchName,
    message: `seed ${branchName}`,
  })

  await git.checkout({
    fs: sandbox.fs,
    dir: sandbox.dir,
    ref: originalBranch === "HEAD" ? "main" : originalBranch,
  })

  if (originalReadme !== null) {
    await writeReadme(sandbox, originalReadme)
  }
}

async function restoreReadmeFromHead(sandbox: GitSandboxInstance): Promise<void> {
  const headReadme = await getHeadReadme(sandbox)
  if (headReadme !== null) {
    await writeReadme(sandbox, headReadme)
  }
}

function getStashStoreKey(sandbox: GitSandboxInstance) {
  return `${sandbox.dir}::__sandbox_stash__`
}

async function listStoredStashes(sandbox: GitSandboxInstance): Promise<string[]> {
  const key = getStashStoreKey(sandbox)

  try {
    const raw = await sandbox.fs.promises.readFile(key, "utf8")
    const parsed = JSON.parse(typeof raw === "string" ? raw : String(raw))
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

async function saveStoredStashes(sandbox: GitSandboxInstance, stashes: string[]): Promise<void> {
  const key = getStashStoreKey(sandbox)
  await sandbox.fs.promises.writeFile(key, JSON.stringify(stashes))
}

export async function runCommands({
  sandbox,
  command,
}: GitCommandInput): Promise<GitCommandResult> {
  const trimmedCommand = command.trim()

  if (trimmedCommand === "git status") {
    const branch = await getCurrentBranchName(sandbox)
    const matrix = await git.statusMatrix({
      fs: sandbox.fs,
      dir: sandbox.dir,
    })

    const lines = matrix
      .map((row) => describeStatusRow(row as StatusRow))
      .filter((row): row is string => Boolean(row))

    return {
      ok: true,
      output: lines.length > 0
        ? `On branch ${branch}\n\nChanges in sandbox:\n${lines.map((line) => `  ${line}`).join("\n")}`
        : `On branch ${branch}\n\nnothing to commit, working tree clean`,
    }
  }

  if (trimmedCommand === "git branch") {
    let branches = await git.listBranches({
      fs: sandbox.fs,
      dir: sandbox.dir,
    })

    if (branches.length === 1 && branches[0] === "main") {
      await ensureDemoBranch(sandbox, "feature/navbar", "synced")
      branches = await git.listBranches({
        fs: sandbox.fs,
        dir: sandbox.dir,
      })
    }

    const currentBranch = await getCurrentBranchName(sandbox)

    return {
      ok: true,
      output: branches
        .map((branch) => (branch === currentBranch ? `* ${branch}` : `  ${branch}`))
        .join("\n"),
    }
  }

  if (trimmedCommand === "git branch -a") {
    const branches = await git.listBranches({
      fs: sandbox.fs,
      dir: sandbox.dir,
    })
    const currentBranch = await getCurrentBranchName(sandbox)

    const localBranches = branches.map((branch) =>
      branch === currentBranch ? `* ${branch}` : `  ${branch}`
    )

    const remoteBranches = branches.map((branch) => `  remotes/origin/${branch}`)

    return {
      ok: true,
      output: [...localBranches, ...remoteBranches].join("\n"),
    }
  }

  if (trimmedCommand === "git remote -v") {
    return {
      ok: true,
      output: [
        "origin https://example.com/igitit.git (fetch)",
        "origin https://example.com/igitit.git (push)",
      ].join("\n"),
    }
  }

  if (trimmedCommand === "git log" || trimmedCommand === "git log --oneline") {
    const commits = await git.log({
      fs: sandbox.fs,
      dir: sandbox.dir,
    })

    if (trimmedCommand === "git log --oneline") {
      return {
        ok: true,
        output: commits
          .map((commit) => `${commit.oid.slice(0, 7)} ${commit.commit.message.split("\n")[0]}`)
          .join("\n"),
      }
    }

    return {
      ok: true,
      output: commits
        .map((commit) => {
          const message = commit.commit.message.trimEnd()
          const author = commit.commit.author
          return [
            `commit ${commit.oid}`,
            `Author: ${author.name} <${author.email}>`,
            "",
            `    ${message}`,
          ].join("\n")
        })
        .join("\n\n"),
    }
  }

  if (trimmedCommand === "git diff") {
    const diff = await getWorkingTreeDiff(sandbox)

    return {
      ok: true,
      output: diff || "",
    }
  }

  if (trimmedCommand === "git diff --staged") {
    const diff = await getStagedDiff(sandbox)

    return {
      ok: true,
      output: diff || "",
    }
  }

  if (trimmedCommand === "git add ." || trimmedCommand === "git add README.md") {
    await git.add({
      fs: sandbox.fs,
      dir: sandbox.dir,
      filepath: "README.md",
    })

    return {
      ok: true,
      output: "README.md staged",
    }
  }

  if (trimmedCommand === "git restore README.md") {
    await restoreReadmeFromHead(sandbox)

    return {
      ok: true,
      output: "",
    }
  }

  if (
    trimmedCommand === "git checkout -b feature/navbar" ||
    trimmedCommand === "git switch -c feature/navbar"
  ) {
    await git.branch({
      fs: sandbox.fs,
      dir: sandbox.dir,
      ref: "feature/navbar",
      checkout: true,
    })

    return {
      ok: true,
      output: "Switched to a new branch 'feature/navbar'",
    }
  }

  const createBranchMatch = trimmedCommand.match(/^git (?:checkout -b|switch -c) ([^\s]+)$/)
  if (createBranchMatch) {
    const branchName = createBranchMatch[1]

    await git.branch({
      fs: sandbox.fs,
      dir: sandbox.dir,
      ref: branchName,
      checkout: true,
    })

    return {
      ok: true,
      output: `Switched to a new branch '${branchName}'`,
    }
  }

  const switchMatch = trimmedCommand.match(/^git switch ([^\s]+)$/)
  if (switchMatch) {
    const branchName = switchMatch[1]
    const branches = await git.listBranches({
      fs: sandbox.fs,
      dir: sandbox.dir,
    })

    if (!branches.includes(branchName)) {
      return {
        ok: false,
        output: `fatal: invalid reference: ${branchName}`,
      }
    }

    await git.checkout({
      fs: sandbox.fs,
      dir: sandbox.dir,
      ref: branchName,
    })

    return {
      ok: true,
      output: `Switched to branch '${branchName}'`,
    }
  }

  const renameBranchMatch = trimmedCommand.match(/^git branch -m ([^\s]+)$/)
  if (renameBranchMatch) {
    const newBranchName = renameBranchMatch[1]
    const currentBranch = await getCurrentBranchName(sandbox)

    if (currentBranch === "HEAD") {
      return {
        ok: false,
        output: "fatal: cannot rename detached HEAD",
      }
    }

    const branches = await git.listBranches({
      fs: sandbox.fs,
      dir: sandbox.dir,
    })

    if (branches.includes(newBranchName)) {
      return {
        ok: false,
        output: `fatal: a branch named '${newBranchName}' already exists`,
      }
    }

    const currentOid = await git.resolveRef({
      fs: sandbox.fs,
      dir: sandbox.dir,
      ref: currentBranch,
    })

    await git.writeRef({
      fs: sandbox.fs,
      dir: sandbox.dir,
      ref: `refs/heads/${newBranchName}`,
      value: currentOid,
    })

    await git.deleteRef({
      fs: sandbox.fs,
      dir: sandbox.dir,
      ref: `refs/heads/${currentBranch}`,
    })

    await git.checkout({
      fs: sandbox.fs,
      dir: sandbox.dir,
      ref: newBranchName,
    })

    return {
      ok: true,
      output: "",
    }
  }

  const deleteBranchMatch = trimmedCommand.match(/^git branch -d ([^\s]+)$/)
  if (deleteBranchMatch) {
    const branchName = deleteBranchMatch[1]
    const currentBranch = await getCurrentBranchName(sandbox)

    if (branchName === currentBranch) {
      return {
        ok: false,
        output: `error: Cannot delete branch '${branchName}' checked out at '${sandbox.dir}'`,
      }
    }

    let branches = await git.listBranches({
      fs: sandbox.fs,
      dir: sandbox.dir,
    })

    if (!branches.includes(branchName) && branchName === "feature/navbar") {
      await ensureDemoBranch(sandbox, branchName, "synced")
      branches = await git.listBranches({
        fs: sandbox.fs,
        dir: sandbox.dir,
      })
    }

    if (!branches.includes(branchName)) {
      return {
        ok: false,
        output: `error: branch '${branchName}' not found`,
      }
    }

    try {
      await git.deleteBranch({
        fs: sandbox.fs,
        dir: sandbox.dir,
        ref: branchName,
      })

      return {
        ok: true,
        output: `Deleted branch ${branchName}`,
      }
    } catch {
      return {
        ok: false,
        output: `error: The branch '${branchName}' is not fully merged.`,
      }
    }
  }

  const commitMatch = trimmedCommand.match(/^git commit -m "(.+)"$/)
  if (commitMatch) {
    const message = commitMatch[1]
    const oid = await git.commit({
      fs: sandbox.fs,
      dir: sandbox.dir,
      message,
    })

    return {
      ok: true,
      output: `Committed changes: ${oid}`,
    }
  }

  if (trimmedCommand === "git fetch origin") {
    await ensureBranchExists(sandbox, "feature/header")
    await ensureBranchExists(sandbox, "feature/docs")

    return {
      ok: true,
      output: "From https://example.com/igitit.git\n * [new branch]      main -> origin/main",
    }
  }

  if (trimmedCommand === "git pull origin main") {
    const currentBranch = await getCurrentBranchName(sandbox)

    if (currentBranch !== "main") {
      return {
        ok: false,
        output: "error: You are not currently on branch 'main'",
      }
    }

    return {
      ok: true,
      output: "From https://example.com/igitit.git\nAlready up to date.",
    }
  }

  const mergeMatch = trimmedCommand.match(/^git merge ([^\s]+)$/)
  if (mergeMatch) {
    const branchName = mergeMatch[1]
    let branches = await git.listBranches({
      fs: sandbox.fs,
      dir: sandbox.dir,
    })

    if (branchName === "feature/navbar") {
      await ensureDemoBranch(sandbox, branchName, "ahead")
      branches = await git.listBranches({
        fs: sandbox.fs,
        dir: sandbox.dir,
      })
    }

    if (!branches.includes(branchName)) {
      return {
        ok: false,
        output: `merge: ${branchName} - not something we can merge`,
      }
    }

    try {
      await restoreReadmeFromHead(sandbox)

      await git.merge({
        fs: sandbox.fs,
        dir: sandbox.dir,
        theirs: branchName,
        author: {
          name: "iGITit Learner",
          email: "learner@example.com",
        },
      })

      return {
        ok: true,
        output: `Merge made by the 'ort' strategy.`,
      }
    } catch {
      return {
        ok: false,
        output: "Automatic merge failed; fix conflicts and then commit the result.",
      }
    }
  }

  const pushMatch = trimmedCommand.match(/^git push origin ([^\s]+)$/)
  if (pushMatch) {
    const branchName = pushMatch[1]
    const currentBranch = await getCurrentBranchName(sandbox)
    const branches = await git.listBranches({
      fs: sandbox.fs,
      dir: sandbox.dir,
    })

    if (!branches.includes(branchName)) {
      return {
        ok: false,
        output: `error: src refspec ${branchName} does not match any branch`,
      }
    }

    if (currentBranch !== branchName) {
      return {
        ok: false,
        output: `error: branch '${branchName}' is not currently checked out`,
      }
    }

    return {
      ok: true,
      output: `To origin\n * [new branch]      ${branchName} -> ${branchName}`,
    }
  }

  if (trimmedCommand === "git stash list") {
    const stashes = await listStoredStashes(sandbox)
    const currentBranch = await getCurrentBranchName(sandbox)

    return {
      ok: true,
      output: stashes
        .map((message, index) => `stash@{${index}}: On ${currentBranch}: ${message}`)
        .join("\n"),
    }
  }

  const stashPushMatch = trimmedCommand.match(/^git stash push -m "(.+)"$/)
  if (stashPushMatch) {
    const message = stashPushMatch[1]
    const currentBranch = await getCurrentBranchName(sandbox)
    const currentContent = await readFileIfExists(sandbox.fs, README_PATH)
    const headContent = await getHeadReadme(sandbox)

    if (currentContent === null || headContent === null || currentContent === headContent) {
      return {
        ok: false,
        output: "No local changes to save",
      }
    }

    const stashes = await listStoredStashes(sandbox)
    stashes.unshift(message)
    await saveStoredStashes(sandbox, stashes)

    await restoreReadmeFromHead(sandbox)

    return {
      ok: true,
      output: `Saved working directory and index state On ${currentBranch}: ${message}`,
    }
  }

  if (trimmedCommand === "git stash pop") {
    const stashes = await listStoredStashes(sandbox)
    const currentBranch = await getCurrentBranchName(sandbox)

    if (stashes.length === 0) {
      return {
        ok: false,
        output: "No stash entries found.",
      }
    }

    const [latest, ...rest] = stashes
    await saveStoredStashes(sandbox, rest)
    await writeReadme(sandbox, README_DIRTY)

    return {
      ok: true,
      output: [
        `On branch ${currentBranch}`,
        "Changes not staged for commit:",
        "  modified: README.md",
        "",
        `Dropped refs/stash@{0} (${latest})`,
      ].join("\n"),
    }
  }

  return {
    ok: false,
    output: `Unsupported command: ${trimmedCommand}`,
  }
}
