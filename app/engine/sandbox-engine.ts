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

export interface GitCommandInput {
    sandbox: GitSandboxInstance,
    command: string
}

type StatusRow = [string, 0 | 1, 0 | 1 | 2, 0 | 1 | 2 | 3]

export async function initialiseSandbox(): Promise<GitSandboxInstance> {

    // Creates the browser filesystem instance
    const fs = new LightningFS(SANDBOX_NAME, { wipe: true })

    // Enable a promise-based filesystem API to use 'await'
    const pfs = fs.promises

    // Create sandbox directory
    await pfs.mkdir("/repos")
    await pfs.mkdir(SANDBOX_DIR)

    // Initialise repository
    await git.init({
        fs,
        dir: SANDBOX_DIR,
        defaultBranch: "main",
    })

    // Set name and email configs for commits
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

    // Create a README.md file
    const readmePath = `${SANDBOX_DIR}/README.md`

    await pfs.writeFile(
        readmePath,
        "# iGITit Sandbox\n\nThis repo was created in the browser.\n"
    )

    // Add and commit README.md file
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

    // Make the local repository 'dirty'
    await pfs.writeFile(
        readmePath,
        "# iGITit Sandbox\n\nThis repo was created in the browser.\n\nNavbar notes added.\n"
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

export async function runCommands({sandbox, command}: GitCommandInput): Promise<GitCommandResult> {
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
        const branches = await git.listBranches({
            fs: sandbox.fs,
            dir: sandbox.dir,
        })
        const currentBranch = await getCurrentBranchName(sandbox)

        return {
            ok: true,
            output: branches
                .map((branch) => branch === currentBranch ? `* ${branch}` : `  ${branch}`)
                .join("\n"),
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

    return {
        ok: false,
        output: `Unsupported command: ${trimmedCommand}`,
    }
}
