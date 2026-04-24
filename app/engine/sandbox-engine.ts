import LightningFS from "@isomorphic-git/lightning-fs"
import * as git from "isomorphic-git"

const SANDBOX_ROOT_DIR = "/repos"

type SandboxProfileId =
  | "default"
  | "frontend-dirty"
  | "frontend-clean"
  | "docs-dirty"
  | "readme-focused"
  | "stash-dirty"
  | "stash-saved"

interface SandboxFixture {
  trackedFiles: Record<string, string>
  workingTreeFiles?: Record<string, string>
  branchSeedFiles?: Record<string, string>
  stashFiles?: Record<string, string>
  initialStashes?: string[]
}

const DEFAULT_TRACKED_FILES = {
  "README.md": "# iGITit Sandbox\n\nThis repo was created in the browser.\n",
}

const FRONTEND_TRACKED_FILES = {
  "README.md": "# iGITit Frontend Sandbox\n\nPractice repo for Git workflows.\n",
  "package.json": [
    "{",
    '  "name": "igitit-frontend",',
    '  "private": true,',
    '  "scripts": {',
    '    "dev": "next dev",',
    '    "build": "next build"',
    "  }",
    "}",
  ].join("\n"),
  "src/app.tsx": [
    "export default function App() {",
    "  return (",
    '    <main className=\"app-shell\">',
    '      <h1>iGITit Dashboard</h1>',
    "    </main>",
    "  )",
    "}",
  ].join("\n"),
  "src/components/Navbar.tsx": [
    "export function Navbar() {",
    "  return (",
    '    <nav className=\"navbar\">',
    '      <a href=\"/dashboard\">Dashboard</a>',
    '      <a href=\"/learning\">Learning</a>',
    "    </nav>",
    "  )",
    "}",
  ].join("\n"),
  "src/components/Footer.tsx": [
    "export function Footer() {",
    '  return <footer className=\"footer\">Built for Git practice.</footer>',
    "}",
  ].join("\n"),
  "styles/globals.css": [
    "body {",
    "  margin: 0;",
    '  font-family: "Geist", sans-serif;',
    "}",
    "",
    ".navbar {",
    "  display: flex;",
    "  gap: 1rem;",
    "}",
  ].join("\n"),
  "public/logo.svg": "<svg viewBox=\"0 0 120 24\"></svg>",
}

const FRONTEND_DIRTY_FILES = {
  "src/components/Navbar.tsx": [
    "export function Navbar() {",
    "  return (",
    '    <nav className=\"navbar\">',
    '      <a href=\"/dashboard\">Dashboard</a>',
    '      <a href=\"/learning\">Learning</a>',
    '      <a href=\"/achievements\">Achievements</a>',
    "    </nav>",
    "  )",
    "}",
  ].join("\n"),
}

const DOCS_TRACKED_FILES = {
  "README.md": "# iGITit Docs Sandbox\n\nReference material for the team.\n",
  "docs/release-checklist.md": [
    "# Release checklist",
    "",
    "- Run tests",
    "- Verify environment variables",
    "- Publish release notes",
  ].join("\n"),
  "docs/changelog.md": [
    "# Changelog",
    "",
    "## Unreleased",
    "- Prepare release summary",
  ].join("\n"),
  "src/components/Header.tsx": [
    "export function Header() {",
    '  return <header className=\"header\">Project docs</header>',
    "}",
  ].join("\n"),
}

const DOCS_DIRTY_FILES = {
  "README.md": [
    "# iGITit Docs Sandbox",
    "",
    "Reference material for the team.",
    "",
    "Updated release wording for the docs pass.",
  ].join("\n"),
  "docs/release-checklist.md": [
    "# Release checklist",
    "",
    "- Run tests",
    "- Verify environment variables",
    "- Publish release notes",
    "- Confirm the onboarding screenshots are current",
  ].join("\n"),
}

const README_FOCUSED_DIRTY_FILES = {
  "README.md": [
    "# iGITit Docs Sandbox",
    "",
    "Reference material for the team.",
    "",
    "Temporary README note to discard.",
  ].join("\n"),
}

const STASH_TRACKED_FILES = {
  "README.md": "# iGITit Support Sandbox\n\nUsed for stash practice.\n",
  "src/pages/dashboard.tsx": [
    "export default function DashboardPage() {",
    "  return (",
    '    <section className=\"dashboard-layout\">',
    '      <h2>Support overview</h2>',
    "    </section>",
    "  )",
    "}",
  ].join("\n"),
  "src/components/SupportPanel.tsx": [
    "export function SupportPanel() {",
    '  return <aside className=\"support-panel\">Open tickets</aside>',
    "}",
  ].join("\n"),
  "styles/dashboard.css": [
    ".dashboard-layout {",
    "  display: grid;",
    "  gap: 1.5rem;",
    "}",
  ].join("\n"),
}

const STASH_DIRTY_FILES = {
  "src/pages/dashboard.tsx": [
    "export default function DashboardPage() {",
    "  return (",
    '    <section className=\"dashboard-layout\">',
    '      <h2>Support overview</h2>',
    '      <p>Urgent incident banner added for triage.</p>',
    "    </section>",
    "  )",
    "}",
  ].join("\n"),
  "styles/dashboard.css": [
    ".dashboard-layout {",
    "  display: grid;",
    "  gap: 1.5rem;",
    "}",
    "",
    ".incident-banner {",
    "  border-left: 4px solid #f97316;",
    "}",
  ].join("\n"),
}

const SANDBOX_FIXTURES: Record<SandboxProfileId, SandboxFixture> = {
  default: {
    trackedFiles: DEFAULT_TRACKED_FILES,
    workingTreeFiles: {
      "README.md": [
        "# iGITit Sandbox",
        "",
        "This repo was created in the browser.",
        "",
        "Navbar notes added.",
      ].join("\n"),
    },
    branchSeedFiles: {
      "README.md": [
        "# iGITit Sandbox",
        "",
        "This repo was created in the browser.",
        "",
        "Feature branch work for the navbar lesson.",
      ].join("\n"),
    },
    stashFiles: {
      "README.md": [
        "# iGITit Sandbox",
        "",
        "This repo was created in the browser.",
        "",
        "Navbar notes added.",
      ].join("\n"),
    },
  },
  "frontend-dirty": {
    trackedFiles: FRONTEND_TRACKED_FILES,
    workingTreeFiles: FRONTEND_DIRTY_FILES,
    branchSeedFiles: {
      "src/components/Navbar.tsx": [
        "export function Navbar() {",
        "  return (",
        '    <nav className=\"navbar\">',
        '      <a href=\"/dashboard\">Dashboard</a>',
        '      <a href=\"/learning\">Learning</a>',
        '      <a href=\"/achievements\">Achievements</a>',
        '      <a href=\"/profile\">Profile</a>',
        "    </nav>",
        "  )",
        "}",
      ].join("\n"),
    },
  },
  "frontend-clean": {
    trackedFiles: FRONTEND_TRACKED_FILES,
    branchSeedFiles: {
      "src/components/Navbar.tsx": [
        "export function Navbar() {",
        "  return (",
        '    <nav className=\"navbar\">',
        '      <a href=\"/dashboard\">Dashboard</a>',
        '      <a href=\"/learning\">Learning</a>',
        '      <a href=\"/achievements\">Achievements</a>',
        '      <a href=\"/profile\">Profile</a>',
        "    </nav>",
        "  )",
        "}",
      ].join("\n"),
    },
  },
  "docs-dirty": {
    trackedFiles: DOCS_TRACKED_FILES,
    workingTreeFiles: DOCS_DIRTY_FILES,
  },
  "readme-focused": {
    trackedFiles: DOCS_TRACKED_FILES,
    workingTreeFiles: README_FOCUSED_DIRTY_FILES,
  },
  "stash-dirty": {
    trackedFiles: STASH_TRACKED_FILES,
    workingTreeFiles: STASH_DIRTY_FILES,
    stashFiles: STASH_DIRTY_FILES,
  },
  "stash-saved": {
    trackedFiles: STASH_TRACKED_FILES,
    stashFiles: STASH_DIRTY_FILES,
    initialStashes: ["wip before urgent fix"],
  },
}

const LESSON_SANDBOX_PROFILES: Partial<Record<string, SandboxProfileId>> = {
  "0": "default",
  "1": "frontend-dirty",
  "3": "frontend-dirty",
  "11": "frontend-clean",
  "12": "docs-dirty",
  "13": "docs-dirty",
  "14": "readme-focused",
  "15": "frontend-clean",
  "16": "frontend-clean",
  "17": "frontend-clean",
  "18": "frontend-clean",
  "19": "stash-dirty",
  "20": "stash-saved",
  "21": "frontend-dirty",
  "22": "frontend-clean",
  "23": "frontend-clean",
}

export interface GitSandboxInstance {
  fs: LightningFS
  dir: string
  fixture: SandboxFixture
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

function getSandboxProfileId(lessonId: string): SandboxProfileId {
  return LESSON_SANDBOX_PROFILES[lessonId] ?? "default"
}

function getSandboxFixture(lessonId: string): SandboxFixture {
  return SANDBOX_FIXTURES[getSandboxProfileId(lessonId)]
}

function getSandboxDir(lessonId: string) {
  return `${SANDBOX_ROOT_DIR}/lesson-${lessonId}`
}

function getSandboxName(lessonId: string) {
  return `igitit-lesson-${lessonId}`
}

function getAbsolutePath(dir: string, filepath: string) {
  return `${dir}/${filepath}`
}

function getDirectoryPath(filepath: string) {
  const lastSlashIndex = filepath.lastIndexOf("/")
  return lastSlashIndex > 0 ? filepath.slice(0, lastSlashIndex) : ""
}

async function ensureDirectory(
  pfs: LightningFS["promises"],
  directoryPath: string
): Promise<void> {
  const parts = directoryPath.split("/").filter(Boolean)
  let currentPath = ""

  for (const part of parts) {
    currentPath = `${currentPath}/${part}`

    try {
      await pfs.mkdir(currentPath)
    } catch {
      // Directory already exists in LightningFS.
    }
  }
}

async function writeFiles(
  fs: LightningFS,
  dir: string,
  files: Record<string, string>
): Promise<void> {
  for (const [filepath, content] of Object.entries(files)) {
    const absolutePath = getAbsolutePath(dir, filepath)
    await ensureDirectory(fs.promises, getDirectoryPath(absolutePath))
    await fs.promises.writeFile(absolutePath, content)
  }
}

function getTrackedFilepaths(sandbox: GitSandboxInstance) {
  return Object.keys(sandbox.fixture.trackedFiles)
}

function getInitialWorkingTreeFiles(sandbox: GitSandboxInstance) {
  return sandbox.fixture.workingTreeFiles ?? {}
}

function getBranchSeedFiles(sandbox: GitSandboxInstance) {
  return sandbox.fixture.branchSeedFiles ?? getInitialWorkingTreeFiles(sandbox)
}

function getStashFiles(sandbox: GitSandboxInstance) {
  return sandbox.fixture.stashFiles ?? getInitialWorkingTreeFiles(sandbox)
}

export async function initialiseSandbox(lessonId = "1"): Promise<GitSandboxInstance> {
  const fixture = getSandboxFixture(lessonId)
  const dir = getSandboxDir(lessonId)
  const fs = new LightningFS(getSandboxName(lessonId), { wipe: true })
  const pfs = fs.promises

  await ensureDirectory(pfs, SANDBOX_ROOT_DIR)
  await ensureDirectory(pfs, dir)

  await git.init({
    fs,
    dir,
    defaultBranch: "main",
  })

  await git.setConfig({
    fs,
    dir,
    path: "user.name",
    value: "iGITit Learner",
  })

  await git.setConfig({
    fs,
    dir,
    path: "user.email",
    value: "learner@example.com",
  })

  await writeFiles(fs, dir, fixture.trackedFiles)

  for (const filepath of Object.keys(fixture.trackedFiles)) {
    await git.add({
      fs,
      dir,
      filepath,
    })
  }

  await git.commit({
    fs,
    dir,
    message: "initial commit",
  })

  if (fixture.workingTreeFiles) {
    await writeFiles(fs, dir, fixture.workingTreeFiles)
  }

  await saveStoredStashes(
    {
      fs,
      dir,
      fixture,
    },
    fixture.initialStashes ?? []
  )

  return {
    fs,
    dir,
    fixture,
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

async function readWorkingTreeFile(
  sandbox: GitSandboxInstance,
  filepath: string
): Promise<string | null> {
  return readFileIfExists(sandbox.fs, getAbsolutePath(sandbox.dir, filepath))
}

async function writeWorkingTreeFile(
  sandbox: GitSandboxInstance,
  filepath: string,
  content: string
): Promise<void> {
  await ensureDirectory(
    sandbox.fs.promises,
    getDirectoryPath(getAbsolutePath(sandbox.dir, filepath))
  )
  await sandbox.fs.promises.writeFile(getAbsolutePath(sandbox.dir, filepath), content)
}

async function getHeadFileContent(
  sandbox: GitSandboxInstance,
  filepath: string
): Promise<string | null> {
  try {
    const { blob } = await git.readBlob({
      fs: sandbox.fs,
      dir: sandbox.dir,
      oid: "HEAD",
      filepath,
    })

    return new TextDecoder().decode(blob)
  } catch {
    return null
  }
}

function buildSimpleDiff(
  filepath: string,
  beforeText: string,
  afterText: string
): string {
  const beforeLines = beforeText.split("\n")
  const afterLines = afterText.split("\n")

  const removed = beforeLines.filter((line) => !afterLines.includes(line) && line.length > 0)
  const added = afterLines.filter((line) => !beforeLines.includes(line) && line.length > 0)

  return [
    `diff --git a/${filepath} b/${filepath}`,
    `--- a/${filepath}`,
    `+++ b/${filepath}`,
    "@@",
    ...removed.map((line) => `-${line}`),
    ...added.map((line) => `+${line}`),
  ].join("\n")
}

async function buildDiffForFilepaths(
  sandbox: GitSandboxInstance,
  filepaths: string[]
): Promise<string> {
  const diffChunks: string[] = []

  for (const filepath of filepaths) {
    const headContent = await getHeadFileContent(sandbox, filepath)
    const worktreeContent = await readWorkingTreeFile(sandbox, filepath)

    if (
      headContent === null ||
      worktreeContent === null ||
      headContent === worktreeContent
    ) {
      continue
    }

    diffChunks.push(buildSimpleDiff(filepath, headContent, worktreeContent))
  }

  return diffChunks.join("\n\n")
}

async function getWorkingTreeDiff(sandbox: GitSandboxInstance): Promise<string> {
  const matrix = await git.statusMatrix({
    fs: sandbox.fs,
    dir: sandbox.dir,
  })

  const filepaths = matrix
    .filter(([, head, workdir, stage]) => head === 1 && workdir === 2 && (stage === 1 || stage === 3))
    .map(([filepath]) => filepath)

  return buildDiffForFilepaths(sandbox, filepaths)
}

async function getStagedDiff(sandbox: GitSandboxInstance): Promise<string> {
  const matrix = await git.statusMatrix({
    fs: sandbox.fs,
    dir: sandbox.dir,
  })

  const filepaths = matrix
    .filter(([, head, , stage]) => head === 1 && (stage === 2 || stage === 3))
    .map(([filepath]) => filepath)

  return buildDiffForFilepaths(sandbox, filepaths)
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
  const branchSeedFiles = getBranchSeedFiles(sandbox)
  const originalSnapshot = new Map<string, string | null>()

  for (const filepath of Object.keys(branchSeedFiles)) {
    originalSnapshot.set(filepath, await readWorkingTreeFile(sandbox, filepath))
  }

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

  for (const [filepath, content] of Object.entries(branchSeedFiles)) {
    await writeWorkingTreeFile(sandbox, filepath, content)
    await git.add({
      fs: sandbox.fs,
      dir: sandbox.dir,
      filepath,
    })
  }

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

  for (const [filepath, content] of originalSnapshot.entries()) {
    if (content !== null) {
      await writeWorkingTreeFile(sandbox, filepath, content)
    }
  }
}

async function restoreFilesFromHead(
  sandbox: GitSandboxInstance,
  filepaths: string[]
): Promise<void> {
  for (const filepath of filepaths) {
    const headContent = await getHeadFileContent(sandbox, filepath)
    if (headContent !== null) {
      await writeWorkingTreeFile(sandbox, filepath, headContent)
    }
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

  if (trimmedCommand === "git add .") {
    const matrix = await git.statusMatrix({
      fs: sandbox.fs,
      dir: sandbox.dir,
    })
    const changedFilepaths = matrix
      .filter(([, head, workdir, stage]) => !(head === 1 && workdir === 1 && stage === 1))
      .map(([filepath]) => filepath)

    for (const filepath of changedFilepaths) {
      await git.add({
        fs: sandbox.fs,
        dir: sandbox.dir,
        filepath,
      })
    }

    return {
      ok: true,
      output:
        changedFilepaths.length === 0
          ? "No changes added to commit"
          : changedFilepaths.length === 1
            ? `${changedFilepaths[0]} staged`
            : `${changedFilepaths.length} paths staged`,
    }
  }

  const addFileMatch = trimmedCommand.match(/^git add ([^\s]+)$/)
  if (addFileMatch) {
    const filepath = addFileMatch[1]
    const absolutePath = getAbsolutePath(sandbox.dir, filepath)
    const existingContent = await readFileIfExists(sandbox.fs, absolutePath)

    if (existingContent === null) {
      return {
        ok: false,
        output: `fatal: pathspec '${filepath}' did not match any files`,
      }
    }

    await git.add({
      fs: sandbox.fs,
      dir: sandbox.dir,
      filepath,
    })

    return {
      ok: true,
      output: `${filepath} staged`,
    }
  }

  const restoreMatch = trimmedCommand.match(/^git restore ([^\s]+)$/)
  if (restoreMatch) {
    const filepath = restoreMatch[1]
    await restoreFilesFromHead(sandbox, [filepath])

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
      await restoreFilesFromHead(sandbox, getTrackedFilepaths(sandbox))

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
    const matrix = await git.statusMatrix({
      fs: sandbox.fs,
      dir: sandbox.dir,
    })
    const hasLocalChanges = matrix.some(
      ([, head, workdir, stage]) => !(head === 1 && workdir === 1 && stage === 1)
    )

    if (!hasLocalChanges) {
      return {
        ok: false,
        output: "No local changes to save",
      }
    }

    const stashes = await listStoredStashes(sandbox)
    stashes.unshift(message)
    await saveStoredStashes(sandbox, stashes)

    await restoreFilesFromHead(sandbox, Object.keys(getStashFiles(sandbox)))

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
    await writeFiles(sandbox.fs, sandbox.dir, getStashFiles(sandbox))

    const modifiedFiles = Object.keys(getStashFiles(sandbox))

    return {
      ok: true,
      output: [
        `On branch ${currentBranch}`,
        "Changes not staged for commit:",
        ...modifiedFiles.map((filepath) => `  modified: ${filepath}`),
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
