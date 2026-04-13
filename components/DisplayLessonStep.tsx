"use client"

import { useEffect, useRef, useState } from "react"

import {
  GitSandboxInstance,
  initializeLessonOneSandbox,
  runLessonOneCommand,
} from "@/app/engine/lesson-one"
import {
  formatLessonDifficulty,
  getLessonDifficulty,
  getLessonQuiz,
  Lesson,
  LessonStatus,
} from "@/app/lib/lesson"
import { cn } from "@/lib/utils"

import { Button } from "./ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog"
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
  initialStatus: LessonStatus
}

type TerminalEntry =
  | {
      type: "system"
      text: string
      tone?: "default" | "success" | "error" | "muted"
      animate?: boolean
    }
  | {
      type: "command"
      command: string
      output: string
      ok: boolean
      animate?: boolean
    }

type QuizFeedback = {
  tone: "success" | "error"
  text: string
}

function formatCommandList(commands: string[]) {
  return commands.map((command) => `- ${command}`).join("\n")
}

function formatStepList(steps: string[]) {
  return steps.map((step) => `- ${step}`).join("\n")
}

function formatBossText(text: string | undefined) {
  if (!text) {
    return text
  }

  return text
    .replace(/\. (?=[Rr]un )/g, ".\n")
    .replace(/(?<!^)\b[Rr]un this\b/g, "\n$&")
    .replace(/(`[^`]+`)(?:\.|$)/g, "$1")
}

function buildCompletedLessonMessage(lesson: Lesson) {
  return [
    "lesson-status: completed",
    lesson.goal,
    "",
    "commands-practiced:",
    formatCommandList(lesson.commands),
    "",
    "work-completed:",
    formatStepList(lesson.steps),
    "",
    'Type "again" to restart this lesson.',
  ].join("\n")
}

function buildCompletedConversation(lesson: Lesson) {
  return {
    boss: [
      "Good. You finished the lesson.",
      "",
      "Commands covered:",
      formatCommandList(lesson.commands),
    ].join("\n"),
    you: "",
  }
}

function buildQuizConversation(question: string) {
  return {
    boss: [
      "Good. The command sequence is done.",
      "",
      "Before I mark the lesson complete, answer this check:",
      question,
    ].join("\n"),
    you: "I'll answer the checkpoint below before closing out the lesson.",
  }
}

function buildQuizReadyMessage(question: string) {
  return [
    "quiz-status: unlocked",
    "Command phase complete.",
    question,
    "Choose an answer below to complete the lesson.",
  ].join("\n")
}

function getDifficultyBadgeClass(difficulty: ReturnType<typeof getLessonDifficulty>) {
  switch (difficulty) {
    case "easy":
      return "border-emerald-200 bg-emerald-100 text-emerald-800"
    case "medium":
      return "border-amber-200 bg-amber-100 text-amber-800"
    case "hard":
      return "border-rose-200 bg-rose-100 text-rose-800"
    default:
      return "border-border/70 bg-muted/60 text-muted-foreground"
  }
}

function AnimatedTerminalText({
  text,
  className,
  animate = true,
  speed = 8,
  onProgress,
}: {
  text: string
  className?: string
  animate?: boolean
  speed?: number
  onProgress?: () => void
}) {
  const [displayedText, setDisplayedText] = useState(animate ? "" : text)

  useEffect(() => {
    if (!animate) {
      setDisplayedText(text)
      return
    }

    if (!text) {
      setDisplayedText("")
      return
    }

    setDisplayedText("")
    let index = 0
    const intervalId = window.setInterval(() => {
      index += 1
      setDisplayedText(text.slice(0, index))

      if (index >= text.length) {
        window.clearInterval(intervalId)
      }
    }, speed)

    return () => {
      window.clearInterval(intervalId)
    }
  }, [animate, speed, text])

  useEffect(() => {
    onProgress?.()
  }, [displayedText, onProgress])

  return <div className={className}>{displayedText}</div>
}

export default function DisplayLessonStep({
  lesson,
  initialStep,
  initialStatus,
}: DisplayLessonStepProps) {
  const [step, setStep] = useState(initialStep)
  const [lessonStatus, setLessonStatus] = useState<LessonStatus>(initialStatus)
  const [input, setInput] = useState("")
  const [terminalEntries, setTerminalEntries] = useState<TerminalEntry[]>([])
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [quizFeedback, setQuizFeedback] = useState<QuizFeedback | null>(null)
  const [quizOpen, setQuizOpen] = useState(false)
  const [sandboxStatus, setSandboxStatus] = useState<"loading" | "ready" | "error">("loading")
  const [sandboxInstance, setSandboxInstance] = useState<GitSandboxInstance | null>(null)
  const sandboxInitStarted = useRef(false)
  const terminalViewportRef = useRef<HTMLDivElement | null>(null)

  const lessonQuiz = getLessonQuiz(lesson.id)
  const commandsComplete = step >= lesson.steps.length
  const awaitingQuiz = commandsComplete && lessonStatus !== "completed"
  const isComplete = lessonStatus === "completed"
  const lessonDifficulty = getLessonDifficulty(lesson.id)
  const currentCommand = commandsComplete ? undefined : lesson.commands[step]
  const chatStep = Math.min(step, lesson.conversation.length - 1)
  const currentConversation = isComplete
    ? buildCompletedConversation(lesson)
    : awaitingQuiz
      ? buildQuizConversation(lessonQuiz.question)
      : lesson.conversation[chatStep]
  const promptPath = `~/igitit/lesson-${lesson.id}`
  const scrollTerminalToBottom = () => {
    if (!terminalViewportRef.current) {
      return
    }

    terminalViewportRef.current.scrollTop = terminalViewportRef.current.scrollHeight
  }

  useEffect(() => {
    scrollTerminalToBottom()
  }, [terminalEntries])

  const syncLessonProgress = async (
    nextStep: number,
    explicitStatus?: LessonStatus
  ) => {
    const status =
      explicitStatus ??
      (nextStep === 0 ? "not_started" : "in_progress")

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

  const bootstrapSandbox = async (resumeStep: number, resumeStatus: LessonStatus) => {
    setSandboxStatus("loading")
    setSandboxInstance(null)
    setLessonStatus(resumeStatus)
    setSelectedAnswer(null)
    setQuizFeedback(null)
    setQuizOpen(false)

    const sandbox = await initializeLessonOneSandbox()
    const nextEntries: TerminalEntry[] = [
      {
        type: "system",
        text: "Booting lesson sandbox...",
        tone: "muted",
        animate: false,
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
        animate: false,
      })
    }

    setSandboxInstance(sandbox)
    setSandboxStatus("ready")
    nextEntries.push({
      type: "system",
      text:
        resumeStep > 0
          ? `Progress restored. ${
              resumeStatus === "completed"
                ? "Lesson already complete."
                : resumeStep >= lesson.steps.length
                  ? "Command phase restored. Finish the quiz to complete the lesson."
                  : `Resuming at step ${resumeStep + 1}.`
            }`
          : "Lesson sandbox ready.",
      tone: "success",
    })

    if (resumeStatus === "completed") {
      nextEntries.push({
        type: "system",
        text: buildCompletedLessonMessage(lesson),
        tone: "success",
        animate: false,
      })
    } else if (resumeStep >= lesson.steps.length) {
      nextEntries.push({
        type: "system",
        text: buildQuizReadyMessage(lessonQuiz.question),
        tone: "muted",
        animate: false,
      })
    }

    setTerminalEntries(nextEntries)
  }

  useEffect(() => {
    if (sandboxInitStarted.current) {
      return
    }

    sandboxInitStarted.current = true

    const initialise = async () => {
      try {
        await bootstrapSandbox(initialStep, initialStatus)
      } catch (error) {
        console.error(error)
        setSandboxStatus("error")
        setTerminalEntries([
          {
            type: "system",
            text: error instanceof Error ? error.message : "Sandbox failed to load.",
            tone: "error",
            animate: false,
          },
        ])
      }
    }

    void initialise()
  }, [initialStatus, initialStep, lesson.commands, lessonQuiz.question])

  const handleQuizSubmit = async () => {
    if (selectedAnswer === null) {
      return
    }

    if (selectedAnswer !== lessonQuiz.correctAnswer) {
      const feedback = {
        tone: "error" as const,
        text: `Not quite. ${lessonQuiz.explanation}`,
      }

      setQuizFeedback(feedback)
      setTerminalEntries((previousEntries) => [
        ...previousEntries,
        {
          type: "system",
          text: feedback.text,
          tone: "error",
        },
      ])
      return
    }

    const feedback = {
      tone: "success" as const,
      text: `Correct. ${lessonQuiz.explanation}`,
    }

    setLessonStatus("completed")
    setQuizFeedback(feedback)
    setQuizOpen(false)

    try {
      await syncLessonProgress(step, "completed")
    } catch (error) {
      console.error(error)
    }

    setTerminalEntries((previousEntries) => [
      ...previousEntries,
      {
        type: "system",
        text: feedback.text,
        tone: "success",
      },
      {
        type: "system",
        text: buildCompletedLessonMessage(lesson),
        tone: "success",
      },
    ])
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const command = input.trim()

    if (!command) {
      return
    }

    if (isComplete) {
      if (command.toLowerCase() !== "again") {
        setTerminalEntries((previousEntries) => [
          ...previousEntries,
          {
            type: "command",
            command,
            output: buildCompletedLessonMessage(lesson),
            ok: false,
          },
        ])
        setInput("")
        return
      }

      if (command.toLowerCase() === "again") {
        await handleReset()
        return
      }
    }

    if (awaitingQuiz) {
      setTerminalEntries((previousEntries) => [
        ...previousEntries,
          {
            type: "system",
          text: 'Use the "Take quiz" button to finish the checkpoint before typing more commands.',
          tone: "muted",
        },
      ])
      setInput("")
      return
    }

    if (!currentCommand) {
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
      setLessonStatus("in_progress")
      setSelectedAnswer(null)
      setQuizFeedback(null)
      setQuizOpen(false)
      setInput("")

      try {
        await syncLessonProgress(nextStep, "in_progress")
      } catch (error) {
        console.error(error)
      }

      if (nextStep >= lesson.steps.length) {
        setTerminalEntries((previousEntries) => [
          ...previousEntries,
          {
            type: "system",
            text: buildQuizReadyMessage(lessonQuiz.question),
            tone: "muted",
          },
        ])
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
    setLessonStatus("not_started")
    setInput("")
    setSelectedAnswer(null)
    setQuizFeedback(null)
    setQuizOpen(false)
    setTerminalEntries([])

    try {
      await syncLessonProgress(0, "not_started")
      await bootstrapSandbox(0, "not_started")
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
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  "rounded-full border px-3 py-1 text-sm font-medium",
                  getDifficultyBadgeClass(lessonDifficulty)
                )}
              >
                {formatLessonDifficulty(lessonDifficulty)}
              </div>
              <Dialog>
                <DialogTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-9 rounded-full border-border/70 bg-background px-4 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground"
                  >
                    Hints
                  </Button>
                </DialogTrigger>

                <DialogContent className="overflow-hidden p-0">
                  <DialogHeader>
                    <DialogTitle>Lesson hints</DialogTitle>
                    <DialogDescription>
                      Commands for this lesson and what each one is doing.
                    </DialogDescription>
                  </DialogHeader>

                  <div className="max-h-[28rem] overflow-y-auto px-6 py-5">
                    <div className="grid gap-3 md:grid-cols-2">
                      {lesson.commands.map((command, index) => (
                        <div
                          key={`${lesson.id}-hint-${command}`}
                          className="rounded-xl border border-border/70 bg-muted/25 p-4"
                        >
                          <p className="font-mono text-sm text-foreground">{command}</p>
                          <p className="mt-2 text-sm leading-6 text-muted-foreground">
                            {lesson.steps[index] ?? "Practice this command in the lesson sandbox."}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <DialogFooter className="border-t border-border pt-4">
                    <DialogClose asChild>
                      <Button type="button" variant="outline">
                        Close
                      </Button>
                    </DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <div className="rounded-full border border-border/70 bg-muted/60 px-3 py-1 text-sm font-medium text-muted-foreground">
                {isComplete
                  ? "Completed"
                  : awaitingQuiz
                    ? "Quiz checkpoint"
                    : `Step ${step + 1} of ${lesson.steps.length}`}
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="px-6 pb-6">
          <div className="space-y-6">
            {awaitingQuiz ? (
              <div className="flex justify-end">
                <Dialog open={quizOpen} onOpenChange={setQuizOpen}>
                  <DialogTrigger asChild>
                    <Button type="button">Take quiz</Button>
                  </DialogTrigger>

                  <DialogContent className="max-w-2xl overflow-hidden p-0">
                    <DialogHeader>
                      <DialogTitle>Checkpoint quiz</DialogTitle>
                      <DialogDescription>
                        Answer this before the lesson is marked complete.
                      </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-5 px-6 py-5">
                      <div className="space-y-2">
                        <p className="text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground">
                          Question
                        </p>
                        <p className="text-base font-medium text-foreground">
                          {lessonQuiz.question}
                        </p>
                      </div>

                      <div className="grid gap-3 md:grid-cols-2">
                        {lessonQuiz.options.map((option, index) => {
                          const isSelected = selectedAnswer === index
                          const optionLabel = String.fromCharCode(65 + index)

                          return (
                            <button
                              key={`${lesson.id}-quiz-option-${index}`}
                              type="button"
                              onClick={() => setSelectedAnswer(index)}
                              className={cn(
                                "rounded-2xl border px-4 py-4 text-left transition-colors",
                                isSelected
                                  ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                                  : "border-border/70 bg-muted/20 hover:bg-muted/35"
                              )}
                            >
                              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                                Option {optionLabel}
                              </p>
                              <p className="mt-2 text-sm leading-6 text-foreground">
                                {option}
                              </p>
                            </button>
                          )
                        })}
                      </div>

                      {quizFeedback ? (
                        <div
                          className={cn(
                            "rounded-2xl border px-4 py-3 text-sm leading-6",
                            quizFeedback.tone === "success"
                              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                              : "border-rose-200 bg-rose-50 text-rose-800"
                          )}
                        >
                          {quizFeedback.text}
                        </div>
                      ) : null}
                    </div>

                    <DialogFooter className="border-t border-border pt-4">
                      <DialogClose asChild>
                        <Button type="button" variant="outline">
                          Close
                        </Button>
                      </DialogClose>
                      <Button
                        type="button"
                        onClick={handleQuizSubmit}
                        disabled={selectedAnswer === null}
                      >
                        Check answer
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            ) : null}

            <div className="grid items-start gap-6 lg:grid-cols-[1.1fr_0.9fr]">
              <section className="flex h-[22rem] flex-col overflow-hidden rounded-3xl border border-border/70 bg-muted/40 p-0 shadow-sm">
                <div className="flex items-center rounded-t-3xl border-b border-border/70 bg-slate-950/95 px-5 py-4">
                  <p className="text-sm font-semibold text-slate-100">Scenario</p>
                </div>

                <div className="min-h-0 flex-1 space-y-6 overflow-y-auto bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.08),_transparent_38%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.08),_transparent_35%)] px-5 py-6">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-700 text-xs font-semibold text-slate-200">B</div>
                    <div className="max-w-[80%] rounded-[22px] rounded-tl-none bg-slate-800 px-4 py-3 text-sm leading-6 text-slate-100">
                      <p className="font-semibold text-[10px] uppercase tracking-[0.2em] text-slate-400">Boss</p>
                      <p className="mt-2 whitespace-pre-wrap">{formatBossText(currentConversation?.boss)}</p>
                    </div>
                  </div>

                  {!isComplete ? (
                    <div className="flex items-start justify-end gap-3">
                      <div className="max-w-[80%] rounded-[22px] rounded-tr-none bg-emerald-500 px-4 py-3 text-sm leading-6 text-slate-950">
                        <p className="font-semibold text-[10px] uppercase tracking-[0.2em] text-slate-800">You</p>
                        <p className="mt-2 whitespace-pre-wrap">{currentConversation?.you}</p>
                      </div>
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-xs font-semibold text-slate-950">Y</div>
                    </div>
                  ) : null}
                </div>
              </section>

              <section className="flex h-[22rem] self-start flex-col overflow-hidden rounded-xl border border-slate-800 bg-[#0b0d10] text-slate-100 shadow-none">
                <div className="flex items-center gap-2 border-b border-slate-800 bg-[#11151a] px-4 py-3">
                  <span className="size-3 rounded-full bg-red-500" />
                  <span className="size-3 rounded-full bg-amber-400" />
                  <span className="size-3 rounded-full bg-emerald-500" />
                  <p className="ml-2 font-mono text-xs text-slate-500">{promptPath}</p>
                </div>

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
                              <AnimatedTerminalText
                                className={cn(
                                  "whitespace-pre-wrap break-words pl-0",
                                  entry.ok ? "text-slate-300" : "text-rose-300"
                                )}
                                text={entry.output}
                                animate={entry.animate !== false}
                                onProgress={scrollTerminalToBottom}
                              />
                            ) : null}
                          </div>
                        ) : (
                          <AnimatedTerminalText
                            key={`${entry.text}-${index}`}
                            className={cn(
                              "whitespace-pre-wrap break-words",
                              entry.tone === "success" && "text-emerald-300",
                              entry.tone === "error" && "text-rose-300",
                              entry.tone === "muted" && "text-slate-500",
                              (!entry.tone || entry.tone === "default") && "text-slate-300"
                            )}
                            text={entry.text}
                            animate={entry.animate !== false}
                            onProgress={scrollTerminalToBottom}
                          />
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
                        placeholder={
                          isComplete
                            ? 'type "again" and press enter'
                            : "type a git command"
                        }
                        className="h-auto min-w-0 flex-1 border-none bg-transparent pl-1 pr-0 py-0 font-mono text-[13px] text-slate-100 shadow-none ring-0 placeholder:text-slate-600 focus-visible:border-none focus-visible:ring-0"
                        autoComplete="off"
                        spellCheck={false}
                      />
                    </label>
                  </form>
                </div>
              </section>
            </div>

          </div>
        </CardContent>
      </Card>
    </main>
  )
}
