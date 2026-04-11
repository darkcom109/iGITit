"use client"

import { useEffect, useRef, useState } from "react"

import {
  GitSandboxInstance,
  initialiseSandbox,
  runCommands,
} from "../engine/sandbox-engine"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/shadcn/card"
import { Input } from "@/components/ui/shadcn/input"
import { cn } from "@/lib/utils"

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
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-8 px-6 py-10">
      <section className="space-y-3">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">
          Sandbox
        </p>
        <h1 className="text-4xl font-semibold tracking-tight">Browser Git Sandbox</h1>
        <p className="max-w-3xl text-base leading-7 text-muted-foreground">
          This page initializes a small Git repository in the browser and lets you run a
          limited set of commands against it. Start with <code>git status</code>.
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Sandbox State</CardTitle>
            <CardDescription>The repo is created in browser storage using LightningFS.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl border border-border/70 bg-muted/40 p-4">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground">
                Status
              </p>
              <p className="mt-2 text-base">
                {sandboxStatus === "loading" && "Preparing sandbox..."}
                {sandboxStatus === "ready" && "Sandbox ready"}
                {sandboxStatus === "error" && "Sandbox failed"}
              </p>
            </div>

            <div className="rounded-xl border border-border/70 bg-muted/40 p-4">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground">
                Try these
              </p>
              <div className="mt-3 space-y-2 font-mono text-sm text-foreground">
                <p>git status</p>
                <p>git add README.md</p>
                <p>git checkout -b feature/navbar</p>
                <p>git commit -m "update readme"</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <section className="overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-950 text-slate-100 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.65)]">
          <div className="flex items-center gap-2 border-b border-slate-800 bg-slate-900/90 px-5 py-4">
            <span className="size-3 rounded-full bg-red-500" />
            <span className="size-3 rounded-full bg-amber-400" />
            <span className="size-3 rounded-full bg-emerald-500" />
            <div className="ml-2 flex flex-col leading-none">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
                Practice terminal
              </p>
              <p className="mt-1 font-mono text-[0.8rem] text-slate-500">~/igitit/lesson-1</p>
            </div>
          </div>

          <div className="flex min-h-[360px] flex-col">
            <div className="flex-1 space-y-3 p-5">
              <p className="font-mono text-xs text-slate-500">
                {sandboxStatus === "loading" && "Preparing sandbox..."}
                {sandboxStatus === "ready" && "Sandbox ready. Press Enter to run commands."}
                {sandboxStatus === "error" && "Sandbox unavailable."}
              </p>
              <p
                className={cn(
                  "whitespace-pre-wrap font-mono text-sm leading-6",
                  outputOk ? "text-emerald-200" : "text-rose-300"
                )}
              >
                {output}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="border-t border-slate-800 bg-slate-900/90 px-5 py-4">
              <div className="flex items-center rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 shadow-inner">
                <span className="mr-3 font-mono text-sm text-emerald-300">$</span>
                <Input
                  value={command}
                  onChange={(event) => setCommand(event.currentTarget.value)}
                  disabled={sandboxStatus !== "ready"}
                  placeholder="Type a git command and press Enter"
                  className="h-auto border-none bg-transparent px-0 py-0 font-mono text-sm text-slate-100 shadow-none ring-0 placeholder:text-slate-500 focus-visible:border-none focus-visible:ring-0"
                  autoComplete="off"
                  spellCheck={false}
                />
              </div>
            </form>
          </div>
        </section>
      </div>
    </main>
  )
}
