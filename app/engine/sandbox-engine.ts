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

export async function runCommands({sandbox, command}: GitCommandInput): Promise<GitCommandResult> {
    if (command == "git status") {
        const status = await git.statusMatrix({
            fs: sandbox.fs,
            dir: sandbox.dir,
        })

        return {
            ok: true,
            output: `On branch main\nREADME.md: ${status}`,
        }
    }

    return {
        ok: false,
        output: `On branch main`,
    }
}