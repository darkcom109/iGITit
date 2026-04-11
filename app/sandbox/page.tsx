"use client"

import { useEffect, useRef, useState } from "react"

import {
  GitSandboxInstance,
  initialiseSandbox,
  runCommands,
} from "@/app/engine/sandbox-engine"
import {
  SandboxMainLayout,
  SandboxHeader,
  SandboxTerminalLayout,
  SandboxStateSection,
  SandboxTerminal,
} from "@/components/sandbox"

export default function SandboxPage() {
  const [sandboxStatus, setSandboxStatus] = useState<"loading" | "ready" | "error">("loading")
  const [sandbox, setSandbox] = useState<GitSandboxInstance | null>(null)
  const [command, setCommand] = useState("")
  const [output, setOutput] = useState("")
  const [outputOk, setOutputOk] = useState(true)
  const initStarted = useRef(false)

  useEffect(() => {
    if (initStarted.current) {
      return
    }

    initStarted.current = true

    const loadSandbox = async () => {
      try {
        setSandboxStatus("loading")
        const instance = await initialiseSandbox()
        setSandbox(instance)
        setSandboxStatus("ready")
        setOutput("Sandbox ready. Try `git status`.")
        setOutputOk(true)
      } catch (error) {
        console.error(error)
        setSandboxStatus("error")
        setOutputOk(false)
        setOutput(
          error instanceof Error
            ? `Sandbox failed: ${error.message}`
            : "Sandbox failed to initialize."
        )
      }
    }

    void loadSandbox()
  }, [])

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const trimmedCommand = command.trim()

    if (!trimmedCommand) {
      return
    }

    if (sandboxStatus !== "ready" || !sandbox) {
      setOutputOk(false)
      setOutput("Sandbox is still loading.")
      return
    }

    try {
      const { ok, output } = await runCommands({
        sandbox,
        command: trimmedCommand,
      })

      setOutputOk(ok)
      setOutput(output)
      setCommand("")
    } catch (error) {
      console.error(error)
      setOutputOk(false)
      setOutput(
        error instanceof Error
          ? `Command failed: ${error.message}`
          : "Command failed."
      )
    }
  }

  return (
    <SandboxMainLayout>
        <SandboxHeader />
        <SandboxTerminalLayout>
            <SandboxStateSection sandboxStatus={sandboxStatus} />
            <SandboxTerminal
                sandboxStatus={sandboxStatus}
                outputOk={outputOk}
                output={output}
                command={command}
                onCommandChange={setCommand}
                onSubmit={handleSubmit}
            />
        </SandboxTerminalLayout>
    </SandboxMainLayout>
  )
}
