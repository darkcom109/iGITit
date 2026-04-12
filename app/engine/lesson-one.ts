import {
  initialiseSandbox,
  runCommands,
  type GitCommandResult,
  type GitSandboxInstance,
} from "@/app/engine/sandbox-engine"

export type { GitCommandResult, GitSandboxInstance }

export async function initializeLessonOneSandbox(): Promise<GitSandboxInstance> {
  return initialiseSandbox()
}

export async function runLessonOneCommand(
  sandbox: GitSandboxInstance,
  rawCommand: string
): Promise<GitCommandResult> {
  return runCommands({
    sandbox,
    command: rawCommand,
  })
}
