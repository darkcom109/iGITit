"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"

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
    'Type "back" to return to the dashboard.',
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
    you: 'I will open the checkpoint by typing `quiz` in the terminal.',
  }
}

function buildQuizReadyMessage(question: string) {
  return [
    "quiz-status: unlocked",
    "Command phase complete.",
    question,
    'Type "quiz" and press enter to open the checkpoint.',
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

function getNextNotice(lesson: Lesson, stepIndex: number) {
  const nextStep = lesson.steps[stepIndex + 1]

  if (nextStep) {
    return `Next, notice that you are set up to: ${nextStep}.`
  }

  return 'Next, notice that the command phase is finished and you can type "quiz" to open the checkpoint.'
}

function getCommandExplanation(
  lesson: Lesson,
  command: string,
  stepIndex: number
) {
  const trimmedCommand = command.trim()

  if (trimmedCommand === "git status") {
    return {
      stateChange: "No Git state changed. You only inspected the current branch and working tree.",
      whyItWorked: "`git status` compares HEAD, the index, and the working tree to summarize what is modified, staged, or clean.",
      noticeNext: getNextNotice(lesson, stepIndex),
    }
  }

  if (trimmedCommand === "git log --oneline") {
    return {
      stateChange: "No Git state changed. You only inspected recent commits in compact form.",
      whyItWorked: "`git log --oneline` reads commit history and collapses each commit down to a short SHA and subject line.",
      noticeNext: getNextNotice(lesson, stepIndex),
    }
  }

  if (trimmedCommand === "git log") {
    return {
      stateChange: "No Git state changed. You inspected the fuller commit history.",
      whyItWorked: "`git log` reads commit objects and shows the detailed author and message metadata.",
      noticeNext: getNextNotice(lesson, stepIndex),
    }
  }

  if (trimmedCommand === "git branch" || trimmedCommand === "git branch -a") {
    return {
      stateChange: "No Git state changed. You only inspected the branch references available in the repo.",
      whyItWorked: "`git branch` reads refs from the repo. With `-a`, it also shows the remote-tracking refs you have locally.",
      noticeNext: getNextNotice(lesson, stepIndex),
    }
  }

  if (trimmedCommand === "git remote -v") {
    return {
      stateChange: "No Git state changed. You inspected how this repo is wired to its remotes.",
      whyItWorked: "`git remote -v` reads the configured fetch and push URLs for each remote name.",
      noticeNext: getNextNotice(lesson, stepIndex),
    }
  }

  if (trimmedCommand === "git diff") {
    return {
      stateChange: "No Git state changed. You inspected unstaged file changes in the working tree.",
      whyItWorked: "`git diff` compares the working tree against the index so you can review edits before staging them.",
      noticeNext: getNextNotice(lesson, stepIndex),
    }
  }

  if (trimmedCommand === "git diff --staged") {
    return {
      stateChange: "No Git state changed. You inspected exactly what is currently staged for the next commit.",
      whyItWorked: "`git diff --staged` compares the index against HEAD, so it shows the patch that would be committed right now.",
      noticeNext: getNextNotice(lesson, stepIndex),
    }
  }

  if (trimmedCommand === "git add .") {
    return {
      stateChange: "Changed files moved into the index, so Git now treats them as staged instead of only modified in the working tree.",
      whyItWorked: "`git add .` updates the index with the current contents of changed files under the current directory tree.",
      noticeNext: getNextNotice(lesson, stepIndex),
    }
  }

  const addFileMatch = trimmedCommand.match(/^git add ([^\s]+)$/)
  if (addFileMatch) {
    return {
      stateChange: `${addFileMatch[1]} moved into the index, while any other modified files stayed unstaged.`,
      whyItWorked: `\`git add ${addFileMatch[1]}\` stages only that path instead of staging every change in the repo.`,
      noticeNext: getNextNotice(lesson, stepIndex),
    }
  }

  const branchCreateMatch = trimmedCommand.match(/^git (?:checkout -b|switch -c) ([^\s]+)$/)
  if (branchCreateMatch) {
    return {
      stateChange: `A new branch named ${branchCreateMatch[1]} now exists, and HEAD moved onto that branch.`,
      whyItWorked: "Creating the branch writes a new ref, and checking it out updates the current branch pointer in the working tree.",
      noticeNext: getNextNotice(lesson, stepIndex),
    }
  }

  const switchMatch = trimmedCommand.match(/^git switch ([^\s]+)$/)
  if (switchMatch) {
    return {
      stateChange: `HEAD moved to ${switchMatch[1]}, so new commits will now land on that branch.`,
      whyItWorked: "`git switch` updates the current branch reference and refreshes the working tree to match that branch.",
      noticeNext: getNextNotice(lesson, stepIndex),
    }
  }

  const renameBranchMatch = trimmedCommand.match(/^git branch -m ([^\s]+)$/)
  if (renameBranchMatch) {
    return {
      stateChange: `The current branch reference was renamed to ${renameBranchMatch[1]}.`,
      whyItWorked: "`git branch -m` rewrites the branch ref name while keeping the same commit history behind it.",
      noticeNext: getNextNotice(lesson, stepIndex),
    }
  }

  if (/^git commit -m "(.+)"$/.test(trimmedCommand)) {
    return {
      stateChange: "A new commit was created from the staged snapshot, and the current branch now points at that new commit.",
      whyItWorked: "`git commit` reads the index, writes a new commit object, and advances the current branch to that commit.",
      noticeNext: getNextNotice(lesson, stepIndex),
    }
  }

  if (trimmedCommand === "git fetch origin") {
    return {
      stateChange: "Your local remote-tracking refs were refreshed, but your current branch was not merged or changed.",
      whyItWorked: "`git fetch origin` downloads remote ref updates and stores them locally so you can inspect them safely first.",
      noticeNext: getNextNotice(lesson, stepIndex),
    }
  }

  if (trimmedCommand === "git pull origin main") {
    return {
      stateChange: "Your local main branch was checked against origin/main and synchronized if remote changes existed.",
      whyItWorked: "`git pull` fetches from the remote and then updates the current branch with those fetched changes.",
      noticeNext: getNextNotice(lesson, stepIndex),
    }
  }

  const mergeMatch = trimmedCommand.match(/^git merge ([^\s]+)$/)
  if (mergeMatch) {
    return {
      stateChange: `${mergeMatch[1]} was integrated into the current branch, so the current branch history now includes that work.`,
      whyItWorked: "`git merge` combines the target branch history into the branch you currently have checked out.",
      noticeNext: getNextNotice(lesson, stepIndex),
    }
  }

  const pushMatch = trimmedCommand.match(/^git push origin ([^\s]+)$/)
  if (pushMatch) {
    return {
      stateChange: `The remote branch ${pushMatch[1]} now has the commits from your current local branch.`,
      whyItWorked: "`git push origin ...` updates the remote ref so your local branch history is published to origin.",
      noticeNext: getNextNotice(lesson, stepIndex),
    }
  }

  const restoreMatch = trimmedCommand.match(/^git restore ([^\s]+)$/)
  if (restoreMatch) {
    return {
      stateChange: `${restoreMatch[1]} in the working tree was reset back to the version from HEAD.`,
      whyItWorked: "`git restore` rewrites the working tree copy of a file from the committed version, discarding the local unstaged edit.",
      noticeNext: getNextNotice(lesson, stepIndex),
    }
  }

  const deleteBranchMatch = trimmedCommand.match(/^git branch -d ([^\s]+)$/)
  if (deleteBranchMatch) {
    return {
      stateChange: `The local branch ${deleteBranchMatch[1]} was removed from the repo's branch refs.`,
      whyItWorked: "`git branch -d` deletes a merged local branch reference after Git confirms it is safe to remove.",
      noticeNext: getNextNotice(lesson, stepIndex),
    }
  }

  if (trimmedCommand === "git stash list") {
    return {
      stateChange: "No Git state changed. You only inspected the saved stash entries.",
      whyItWorked: "`git stash list` reads the stash reflog so you can see what saved work is available.",
      noticeNext: getNextNotice(lesson, stepIndex),
    }
  }

  if (/^git stash push -m "(.+)"$/.test(trimmedCommand)) {
    return {
      stateChange: "Your local changes were saved into the stash and removed from the working tree, leaving the repo clean again.",
      whyItWorked: "`git stash push` stores the current local work in the stash stack so you can switch context without committing it.",
      noticeNext: getNextNotice(lesson, stepIndex),
    }
  }

  if (trimmedCommand === "git stash pop") {
    return {
      stateChange: "The latest stash was restored into the working tree and removed from the stash list.",
      whyItWorked: "`git stash pop` reapplies the newest stash entry and drops it once the restore succeeds.",
      noticeNext: getNextNotice(lesson, stepIndex),
    }
  }

  return {
    stateChange: "The repository state moved forward for the current lesson objective.",
    whyItWorked: "That command matched the expected Git operation for this step.",
    noticeNext: getNextNotice(lesson, stepIndex),
  }
}

function buildSuccessExplanationMessage(
  lesson: Lesson,
  command: string,
  stepIndex: number
) {
  const explanation = getCommandExplanation(lesson, command, stepIndex)

  return [
    "What happened:",
    explanation.stateChange,
    "",
    "Why it worked:",
    explanation.whyItWorked,
    "",
    "Next:",
    explanation.noticeNext,
  ].join("\n")
}

function doesCommandMatchLessonStep(
  expectedCommand: string,
  actualCommand: string,
  lesson: Lesson
) {
  if (actualCommand === expectedCommand) {
    return true
  }

  if (
    lesson.isCapstone &&
    expectedCommand.startsWith('git commit -m "') &&
    /^git commit -m "(.+)"$/.test(actualCommand)
  ) {
    return true
  }

  return false
}

function AnimatedTerminalText({
  text,
  className,
  animate = true,
  speed = 8,
  completionDelay = 700,
  onProgress,
  onComplete,
}: {
  text: string
  className?: string
  animate?: boolean
  speed?: number
  completionDelay?: number
  onProgress?: () => void
  onComplete?: () => void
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
    let completionTimeoutId: number | null = null
    const intervalId = window.setInterval(() => {
      index += 1
      setDisplayedText(text.slice(0, index))

      if (index >= text.length) {
        window.clearInterval(intervalId)
        completionTimeoutId = window.setTimeout(() => {
          onComplete?.()
        }, completionDelay)
      }
    }, speed)

    return () => {
      window.clearInterval(intervalId)
      if (completionTimeoutId !== null) {
        window.clearTimeout(completionTimeoutId)
      }
    }
  }, [animate, completionDelay, onComplete, speed, text])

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
  const router = useRouter()
  const [step, setStep] = useState(initialStep)
  const [lessonStatus, setLessonStatus] = useState<LessonStatus>(initialStatus)
  const [input, setInput] = useState("")
  const [terminalEntries, setTerminalEntries] = useState<TerminalEntry[]>([])
  const [completedAnimatedEntryIndexes, setCompletedAnimatedEntryIndexes] = useState<number[]>([])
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
  const showHints = !lesson.isCapstone
  const showLearnerReply = !isComplete && !lesson.isCapstone
  const lessonDifficulty = getLessonDifficulty(lesson.id)
  const currentCommand = commandsComplete ? undefined : lesson.commands[step]
  const chatStep = Math.min(step, lesson.conversation.length - 1)
  const currentConversation = isComplete
    ? buildCompletedConversation(lesson)
    : awaitingQuiz
      ? buildQuizConversation(lessonQuiz.question)
      : lesson.isCapstone
        ? lesson.conversation[0]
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

  const replaceTerminalEntries = (entries: TerminalEntry[]) => {
    setCompletedAnimatedEntryIndexes([])
    setTerminalEntries(entries)
  }

  const markTerminalEntryAnimationComplete = (index: number) => {
    setCompletedAnimatedEntryIndexes((previousIndexes) =>
      previousIndexes.includes(index)
        ? previousIndexes
        : [...previousIndexes, index]
    )
  }

  const activeAnimatedEntryIndex = terminalEntries.findIndex(
    (entry, index) =>
      entry.animate !== false && !completedAnimatedEntryIndexes.includes(index)
  )

  useEffect(() => {
    if (activeAnimatedEntryIndex === -1) {
      return
    }

    const activeEntry = terminalEntries[activeAnimatedEntryIndex]

    if (activeEntry?.type === "command" && !activeEntry.output) {
      markTerminalEntryAnimationComplete(activeAnimatedEntryIndex)
    }
  }, [activeAnimatedEntryIndex, terminalEntries])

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

    const sandbox = await initializeLessonOneSandbox(lesson.id)
    const nextEntries: TerminalEntry[] = [
      {
        type: "system",
        text: "Booting lesson sandbox...",
        tone: "muted",
        animate: false,
      },
    ]

    for (const [index, command] of lesson.commands.slice(0, resumeStep).entries()) {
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

      nextEntries.push({
        type: "system",
        text: buildSuccessExplanationMessage(lesson, command, index),
        tone: "muted",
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

    replaceTerminalEntries(nextEntries)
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
        replaceTerminalEntries([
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
      if (command.toLowerCase() === "back") {
        router.push("/dashboard")
        return
      }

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
      if (command.toLowerCase() === "quiz") {
        setTerminalEntries((previousEntries) => [
          ...previousEntries,
          {
            type: "command",
            command,
            output: "Opening checkpoint quiz...",
            ok: true,
          },
        ])
        setInput("")
        setQuizOpen(true)
        return
      }

      setTerminalEntries((previousEntries) => [
        ...previousEntries,
        {
          type: "command",
          command,
          output: 'Type "quiz" and press enter to open the checkpoint.',
          ok: false,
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

      if (!doesCommandMatchLessonStep(currentCommand, command, lesson)) {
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

      setTerminalEntries((previousEntries) => [
        ...previousEntries,
        {
          type: "system",
          text: buildSuccessExplanationMessage(lesson, command, step),
          tone: "muted",
        },
      ])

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
    replaceTerminalEntries([])

    try {
      await syncLessonProgress(0, "not_started")
      await bootstrapSandbox(0, "not_started")
    } catch (error) {
      console.error(error)
      setSandboxStatus("error")
      replaceTerminalEntries([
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
              {lesson.isCapstone ? (
                <div className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-sm font-medium text-amber-800">
                  Capstone
                </div>
              ) : null}
              {showHints ? (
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
              ) : null}
              <div className="rounded-full border border-border/70 bg-muted/60 px-3 py-1 text-sm font-medium text-muted-foreground">
                {isComplete
                  ? "Completed"
                  : awaitingQuiz
                    ? "Quiz checkpoint"
                    : lesson.isCapstone
                      ? "Capstone challenge"
                      : `Step ${step + 1} of ${lesson.steps.length}`}
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="px-6 pb-6">
          <div className="space-y-6">
            <Dialog open={quizOpen} onOpenChange={setQuizOpen}>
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

                  {showLearnerReply ? (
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
                      {terminalEntries.map((entry, index) => {
                        if (
                          activeAnimatedEntryIndex !== -1 &&
                          index > activeAnimatedEntryIndex
                        ) {
                          return null
                        }

                        const shouldAnimate =
                          entry.animate !== false &&
                          index === activeAnimatedEntryIndex

                        return entry.type === "command" ? (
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
                                animate={shouldAnimate}
                                onProgress={scrollTerminalToBottom}
                                onComplete={() => markTerminalEntryAnimationComplete(index)}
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
                            animate={shouldAnimate}
                            onProgress={scrollTerminalToBottom}
                            onComplete={() => markTerminalEntryAnimationComplete(index)}
                          />
                        )
                      })}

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
                      <span className="hidden shrink-0 text-slate-600 sm:inline">:</span>
                      <span className="hidden shrink-0 text-sky-400 sm:inline">
                        {promptPath}
                      </span>
                      <span className="shrink-0 text-slate-600">$</span>
                      <Input
                        value={input}
                        onChange={(event) => setInput(event.currentTarget.value)}
                        disabled={sandboxStatus !== "ready"}
                        placeholder={
                          isComplete
                            ? 'type "again" or "back"'
                            : awaitingQuiz
                              ? 'type "quiz" and press enter'
                              : lesson.isCapstone
                                ? "figure out the next git command"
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
