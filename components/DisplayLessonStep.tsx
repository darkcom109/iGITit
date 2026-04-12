"use client"

import { useEffect, useRef, useState } from "react"

import {
  GitSandboxInstance,
  initializeLessonOneSandbox,
  runLessonOneCommand,
} from "@/app/engine/lesson-one"
import { Lesson } from "@/app/lib/lesson"
import { cn } from "@/lib/utils"

import { Button } from "./ui/shadcn/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/shadcn/card"
import { Input } from "./ui/shadcn/input"

interface DisplayLessonStepProps {
  lesson: Lesson
  initialStep: number
}

type TerminalEntry =
  | {
      type: "system"
      text: string
      tone?: "default" | "success" | "error" | "muted"
    }
  | {
      type: "command"
      command: string
      output: string
      ok: boolean
    }

export default function DisplayLessonStep({
  lesson,
  initialStep,
}: DisplayLessonStepProps) {
  const [step, setStep] = useState(initialStep)
  const [input, setInput] = useState("")
  const [terminalEntries, setTerminalEntries] = useState<TerminalEntry[]>([])
  const [sandboxStatus, setSandboxStatus] = useState<"loading" | "ready" | "error">("loading")
  const [sandboxInstance, setSandboxInstance] = useState<GitSandboxInstance | null>(null)
  const sandboxInitStarted = useRef(false)
  const terminalViewportRef = useRef<HTMLDivElement | null>(null)

  const isComplete = step >= lesson.steps.length
  const currentCommand = lesson.commands[step]
  const chatStep = Math.min(step, lesson.conversation.length - 1)
  const currentConversation = lesson.conversation[chatStep]
  const promptPath = `~/igitit/lesson-${lesson.id}`

  useEffect(() => {
    if (!terminalViewportRef.current) {
      return
    }

    terminalViewportRef.current.scrollTop = terminalViewportRef.current.scrollHeight
  }, [terminalEntries])

  const syncLessonProgress = async (nextStep: number) => {
    const status =
      nextStep >= lesson.steps.length ? "completed" : nextStep === 0 ? "not_started" : "in_progress"

    const response = await fetch("/api/lesson-progress", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        lessonId: Number(lesson.id),
        currentStep: nextStep,
        status,
      }),
    })

    if (!response.ok) {
      throw new Error("Failed to save lesson progress.")
    }
  }

  const bootstrapSandbox = async (resumeStep: number) => {
    setSandboxStatus("loading")
    setSandboxInstance(null)

    const sandbox = await initializeLessonOneSandbox()
    const nextEntries: TerminalEntry[] = [
      {
        type: "system",
        text: "Booting lesson sandbox...",
        tone: "muted",
      },
    ]

    for (const command of lesson.commands.slice(0, resumeStep)) {
      const result = await runLessonOneCommand(sandbox, command)

      if (!result.ok) {
        throw new Error(`Failed to restore sandbox state for "${command}".`)
      }

      nextEntries.push({
        type: "command",
        command,
        output: result.output,
        ok: result.ok,
      })
    }

    setSandboxInstance(sandbox)
    setSandboxStatus("ready")
    nextEntries.push({
      type: "system",
      text:
        resumeStep > 0
          ? `Progress restored. ${resumeStep >= lesson.steps.length ? "Lesson already complete." : `Resuming at step ${resumeStep + 1}.`}`
          : "Lesson sandbox ready.",
      tone: "success",
    })
    setTerminalEntries(nextEntries)
  }

  useEffect(() => {
    if (sandboxInitStarted.current) {
      return
    }

    sandboxInitStarted.current = true

    const initialise = async () => {
      try {
        await bootstrapSandbox(initialStep)
      } catch (error) {
        console.error(error)
        setSandboxStatus("error")
        setTerminalEntries([
          {
            type: "system",
            text: error instanceof Error ? error.message : "Sandbox failed to load.",
            tone: "error",
          },
        ])
      }
    }

    void initialise()
  }, [initialStep, lesson.commands])

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (isComplete || !currentCommand) {
      return
    }

    const command = input.trim()

    if (!command) {
      return
    }

    if (sandboxStatus !== "ready" || !sandboxInstance) {
      setTerminalEntries((previousEntries) => [
        ...previousEntries,
        {
          type: "system",
          text: "Sandbox is still loading.",
          tone: "error",
        },
      ])
      return
    }

    try {
      const { ok, output } = await runLessonOneCommand(sandboxInstance, command)
      setTerminalEntries((previousEntries) => [
        ...previousEntries,
        {
          type: "command",
          command,
          output,
          ok,
        },
      ])
      setInput("")

      if (!ok) {
        return
      }

      if (command !== currentCommand) {
        setTerminalEntries((previousEntries) => [
          ...previousEntries,
          {
            type: "system",
            text: "That command worked, but it is not the current lesson objective.",
            tone: "muted",
          },
        ])
        return
      }

      const nextStep = step + 1
      setStep(nextStep)

      try {
        await syncLessonProgress(nextStep)
      } catch (error) {
        console.error(error)
      }
    } catch (error) {
      console.error(error)
      setTerminalEntries((previousEntries) => [
        ...previousEntries,
        {
          type: "system",
          text: error instanceof Error ? error.message : "Sandbox command failed.",
          tone: "error",
        },
      ])
    }
  }

  const handleReset = async () => {
    setStep(0)
    setInput("")
    setTerminalEntries([])

    try {
      await syncLessonProgress(0)
      await bootstrapSandbox(0)
    } catch (error) {
      console.error(error)
      setSandboxStatus("error")
      setTerminalEntries([
        {
          type: "system",
          text: error instanceof Error ? error.message : "Sandbox failed to reset.",
          tone: "error",
        },
      ])
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-10">
      <Card className="bg-card/95 shadow-sm">
        <CardHeader className="gap-3 px-6 pt-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <CardTitle className="text-2xl tracking-tight">{lesson.title}</CardTitle>
              <CardDescription className="max-w-2xl text-base leading-7">
                {lesson.summary}
              </CardDescription>
            </div>
            <div className="rounded-full border border-border/70 bg-muted/60 px-3 py-1 text-sm font-medium text-muted-foreground">
              {isComplete ? "Completed" : `Step ${step + 1} of ${lesson.steps.length}`}
            </div>
          </div>
        </CardHeader>

        <CardContent className="px-6 pb-6">
          <div className="grid items-start gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <section className="flex h-[22rem] flex-col overflow-hidden rounded-3xl border border-border/70 bg-muted/40 p-0 shadow-sm">
              <div className="flex items-center rounded-t-3xl border-b border-border/70 bg-slate-950/95 px-5 py-4">
                <p className="text-sm font-semibold text-slate-100">Scenario</p>
              </div>

              <div className="min-h-0 flex-1 space-y-6 overflow-y-auto bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.08),_transparent_38%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.08),_transparent_35%)] px-5 py-6">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-700 text-xs font-semibold text-slate-200">
                      B
                    </div>
                    <div className="max-w-[80%] rounded-[22px] rounded-br-none bg-slate-800 px-4 py-3 text-sm leading-6 text-slate-100">
                      <p className="font-semibold text-[10px] uppercase tracking-[0.2em] text-slate-400">Boss</p>
                      <p className="mt-2 whitespace-pre-wrap">{currentConversation?.boss}</p>
                    </div>
                  </div>

                  <div className="flex items-start justify-end gap-3">
                    <div className="max-w-[80%] rounded-[22px] rounded-bl-none bg-emerald-500 px-4 py-3 text-sm leading-6 text-slate-950">
                      <p className="font-semibold text-[10px] uppercase tracking-[0.2em] text-slate-800">You</p>
                      <p className="mt-2 whitespace-pre-wrap">{currentConversation?.you}</p>
                    </div>
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-xs font-semibold text-slate-950">
                      Y
                    </div>
                  </div>
              </div>
            </section>

            <section className="flex h-[22rem] self-start flex-col overflow-hidden rounded-xl border border-slate-800 bg-[#0b0d10] text-slate-100 shadow-none">
              <div className="flex items-center gap-2 border-b border-slate-800 bg-[#11151a] px-4 py-3">
                <span className="size-3 rounded-full bg-red-500" />
                <span className="size-3 rounded-full bg-amber-400" />
                <span className="size-3 rounded-full bg-emerald-500" />
                <p className="ml-2 font-mono text-xs text-slate-500">{promptPath}</p>
              </div>

              {isComplete ? (
                <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
                  <div className="font-mono text-[13px] leading-6 text-slate-200">
                    <div className="text-emerald-300">lesson-status: completed</div>
                    <pre className="mt-2 whitespace-pre-wrap text-slate-300">{lesson.goal}</pre>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleReset}
                    className="border-slate-700 bg-transparent text-slate-100 hover:bg-slate-900 hover:text-white"
                  >
                    Try lesson again
                  </Button>
                </div>
              ) : (
                <div className="flex min-h-0 flex-1 flex-col p-0">
                  <div
                    ref={terminalViewportRef}
                    className="min-h-0 flex-1 overflow-y-scroll px-4 py-4 font-mono text-[13px] leading-6 [scrollbar-color:#334155_#0b0d10] [scrollbar-width:thin] [&::-webkit-scrollbar]:w-3 [&::-webkit-scrollbar-track]:bg-[#0b0d10] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-[3px] [&::-webkit-scrollbar-thumb]:border-solid [&::-webkit-scrollbar-thumb]:border-[#0b0d10] [&::-webkit-scrollbar-thumb]:bg-slate-700"
                  >
                    <div className="space-y-3">
                      {terminalEntries.map((entry, index) =>
                        entry.type === "command" ? (
                          <div key={`${entry.command}-${index}`} className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-emerald-400">learner@igitit</span>
                              <span className="text-slate-600">:</span>
                              <span className="text-sky-400">{promptPath}</span>
                              <span className="text-slate-600">$</span>
                              <span className="text-slate-100">{entry.command}</span>
                            </div>
                            {entry.output ? (
                              <pre
                                className={cn(
                                  "whitespace-pre-wrap break-words pl-0",
                                  entry.ok ? "text-slate-300" : "text-rose-300"
                                )}
                              >
                                {entry.output}
                              </pre>
                            ) : null}
                          </div>
                        ) : (
                          <div
                            key={`${entry.text}-${index}`}
                            className={cn(
                              "whitespace-pre-wrap break-words",
                              entry.tone === "success" && "text-emerald-300",
                              entry.tone === "error" && "text-rose-300",
                              entry.tone === "muted" && "text-slate-500",
                              (!entry.tone || entry.tone === "default") && "text-slate-300"
                            )}
                          >
                            {entry.text}
                          </div>
                        )
                      )}

                      {sandboxStatus === "loading" && terminalEntries.length === 0 ? (
                        <div className="text-slate-500">Preparing lesson sandbox...</div>
                      ) : null}

                    </div>
                  </div>

                  <form
                    onSubmit={handleSubmit}
                    className="border-t border-slate-800 px-5 py-3"
                  >
                    <label className="flex min-w-0 items-center gap-2 font-mono text-[13px]">
                      <span className="shrink-0 text-emerald-400">learner@igitit</span>
                      <span className="shrink-0 text-slate-600">:</span>
                      <span className="shrink-0 text-sky-400">{promptPath}</span>
                      <span className="shrink-0 text-slate-600">$</span>
                      <Input
                        value={input}
                        onChange={(event) => setInput(event.currentTarget.value)}
                        disabled={sandboxStatus !== "ready"}
                        placeholder="type a git command and press enter"
                        className="h-auto min-w-0 flex-1 border-none bg-transparent pl-1 pr-0 py-0 font-mono text-[13px] text-slate-100 shadow-none ring-0 placeholder:text-slate-600 focus-visible:border-none focus-visible:ring-0"
                        autoComplete="off"
                        spellCheck={false}
                      />
                    </label>
                  </form>
                </div>
              )}
            </section>
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
