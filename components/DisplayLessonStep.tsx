/*
"use client"

import { Lesson } from "@/app/lib/lesson"
import { useEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"
import { runLessonOneCommand, initializeLessonOneSandbox, GitSandboxInstance } from "@/app/engine/lesson-one"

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
}

export default function DisplayLessonStep({ lesson }: DisplayLessonStepProps) {

    const [step, setStep] = useState<number>(0)
    const [input, setInput] = useState<string>("")
    const [output, setOutput] = useState<string>("")
    const [outputOk, setOutputOk] = useState<boolean>(true)
    const [sandboxStatus, setSandboxStatus] = useState<"loading" | "ready" | "error">("loading")
    const isComplete = step >= lesson.steps.length
    const currentCommand = lesson.commands[step]
    const [sandboxInstance, setSandboxInstance] = useState<GitSandboxInstance | null>(null)
    const sandboxInitStarted = useRef(false)

    useEffect(() => {
        if (sandboxInitStarted.current) {
            return
        }

        sandboxInitStarted.current = true

        const initialisation = async () => {
            try {
                setSandboxStatus("loading")
                const sandbox: GitSandboxInstance = await initializeLessonOneSandbox()
                setSandboxInstance(sandbox)
                setSandboxStatus("ready")
                setOutput("")
                setOutputOk(true)
            }
            catch(error) {
                console.error(error)
                setSandboxStatus("error")
                setOutputOk(false)
                setOutput("Sandbox failed to load.")
            }
        }

        void initialisation()
    }, [sandboxInstance])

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
            setOutputOk(false)
            setOutput("Sandbox is still loading.")
            return
        }
        else {
            setOutput("")
        }

        try {
            const { ok, output } = await runLessonOneCommand(sandboxInstance, command)
            setOutputOk(ok)
            setOutput(output)
            setInput("")

            if (ok && command === currentCommand) {
                setStep((currentStep) => currentStep + 1)
                return
            }

            if (ok) {
                setOutput(`${output}\n\nThat command worked, but it is not the current lesson objective.`)
            }
        }
        catch(error) {
            console.error(error)
            setOutputOk(false)
            setOutput("Sandbox command failed.")
        }
    }

    const handleReset = () => {
        setStep(0)
        setInput("")
        setOutput("")
        setOutputOk(true)
    }

    return (
        <main className="mx-auto w-full max-w-6xl px-6 py-10">
            <Card className="bg-card/95 shadow-sm">
                <CardHeader className="gap-3 px-6 pt-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-1">
                            <CardTitle className="text-2xl tracking-tight">
                                {lesson.title}
                            </CardTitle>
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
                    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                        <section className="space-y-6">
                            <div className="rounded-2xl border border-border/70 bg-muted/35 p-5">
                                <p className="text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground">
                                    Scenario
                                </p>
                                <p className="mt-3 text-base leading-7 text-foreground">
                                    {lesson.scenario}
                                </p>
                            </div>

                            <div className="rounded-2xl border border-border/70 bg-background p-5">
                                <p className="text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground">
                                    Current objective
                                </p>
                                <p className="mt-3 text-base leading-7 text-foreground">
                                    {isComplete
                                        ? "You finished the full workflow for this lesson."
                                        : lesson.steps[step]}
                                </p>
                            </div>
                        </section>

                        <section className="overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-950 text-slate-100 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.65)]">
                            <div className="flex items-center gap-2 border-b border-slate-800 bg-slate-900/90 px-5 py-4">
                                <span className="size-3 rounded-full bg-red-500" />
                                <span className="size-3 rounded-full bg-amber-400" />
                                <span className="size-3 rounded-full bg-emerald-500" />
                                <div className="ml-2 flex flex-col leading-none">
                                    <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
                                        Practice terminal
                                    </p>
                                    <p className="mt-1 font-mono text-[0.8rem] text-slate-500">
                                        ~/igitit/lesson-{lesson.id}
                                    </p>
                                </div>
                            </div>

                            {isComplete ? (
                                <div className="space-y-4 p-5">
                                    <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4">
                                        <p className="text-sm font-medium uppercase tracking-[0.18em] text-emerald-300">
                                            Lesson complete
                                        </p>
                                        <p className="mt-2 text-sm leading-6 text-emerald-50">
                                            You created the branch, staged the work, committed it, and pushed it to origin.
                                        </p>
                                    </div>

                                    <Button type="button" variant="outline" onClick={handleReset} className="border-slate-700 bg-slate-900 text-slate-100 hover:bg-slate-800 hover:text-white">
                                        Try lesson again
                                    </Button>
                                </div>
                            ) : (
                                <div className="space-y-4 p-5">
                                    <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-900/90 p-4">
                                        <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
                                            Expected command
                                        </p>
                                        <code className="block overflow-x-auto rounded-md bg-slate-950 px-3 py-2 font-mono text-sm text-sky-300">
                                            {currentCommand}
                                        </code>
                                    </div>

                                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                                        <label className="block text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
                                            Run command
                                        </label>
                                        <div className="flex items-center rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 shadow-inner">
                                            <span className="mr-3 font-mono text-sm text-emerald-300">$</span>
                                            <Input
                                                value={input}
                                                onChange={(event) => setInput(event.currentTarget.value)}
                                                disabled={sandboxStatus !== "ready"}
                                                placeholder="Type a git command and press Enter"
                                                className="h-auto border-none bg-transparent px-0 py-0 font-mono text-sm text-slate-100 shadow-none ring-0 placeholder:text-slate-500 focus-visible:border-none focus-visible:ring-0"
                                                autoComplete="off"
                                                spellCheck={false}
                                            />
                                        </div>
                                    </form>

                                    {sandboxStatus !== "ready" && (
                                        <p className="text-xs text-slate-400">
                                            {sandboxStatus === "loading" ? "Preparing lesson sandbox..." : "Sandbox unavailable."}
                                        </p>
                                    )}

                                    <p
                                        className={cn(
                                            "min-h-6 whitespace-pre-wrap text-sm",
                                            outputOk ? "text-emerald-300" : "text-rose-300"
                                        )}
                                    >
                                        {output}
                                    </p>
                                </div>
                            )}
                        </section>
                    </div>
                </CardContent>
            </Card>
        </main>
    )
}
*/