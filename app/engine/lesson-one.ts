import LightningFS from "@isomorphic-git/lightning-fs"
import * as git from "isomorphic-git"

const SANDBOX_DIR = "/repos/lesson-1"
const SANDBOX_NAME = "igitit-lesson-1"

export interface GitSandboxInstance {
  fs: LightningFS
  dir: string
}

export interface GitCommandResult {
  ok: boolean
  output: string
}

export async function initializeLessonOneSandbox(): Promise<GitSandboxInstance> {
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

  const readmePath = `${SANDBOX_DIR}/README.md`

  await pfs.writeFile(
    readmePath,
    "# iGITit Sandbox\n\nThis repo was created in the browser.\n"
  )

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

  // Make the repo dirty so lesson one has something to stage and commit.
  await pfs.writeFile(
    readmePath,
    "# iGITit Sandbox\n\nThis repo was created in the browser.\n\nNavbar notes added.\n"
  )

  return {
    fs,
    dir: SANDBOX_DIR,
  }
}

export async function runLessonOneCommand(
  sandbox: GitSandboxInstance,
  rawCommand: string
): Promise<GitCommandResult> {
  const command = rawCommand.trim()

  if (command === "git status") {
    const status = await git.status({
      fs: sandbox.fs,
      dir: sandbox.dir,
      filepath: "README.md",
    })

    return {
      ok: true,
      output: `On branch main\nREADME.md: ${status}`,
    }
  }

  if (
    command === "git checkout -b feature/navbar" ||
    command === "git switch -c feature/navbar"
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

  if (command === "git add README.md") {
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

  if (command === 'git commit -m "update readme"') {
    const oid = await git.commit({
      fs: sandbox.fs,
      dir: sandbox.dir,
      message: "update readme",
    })

    return {
      ok: true,
      output: `Committed changes: ${oid}`,
    }
  }

  return {
    ok: false,
    output: `Unsupported command: ${command}`,
  }
}