"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { Award, BookOpen, LayoutDashboard, Terminal } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface DashboardOnboardingProps {
  userId: string
  username: string
  hasProgress: boolean
}

const onboardingSteps = [
  {
    icon: LayoutDashboard,
    eyebrow: "Dashboard",
    title: "This is your control panel",
    description:
      "Use the dashboard to see what to do next, review lesson progress, and jump back into your current workflow.",
  },
  {
    icon: BookOpen,
    eyebrow: "Lessons",
    title: "Learn by running real Git commands",
    description:
      "Open a lesson, work through the terminal steps, and finish the checkpoint quiz to mark the lesson complete.",
  },
  {
    icon: Terminal,
    eyebrow: "Sandbox",
    title: "The terminal is where the practice happens",
    description:
      "Each lesson gives you a guided Git sandbox. Type commands directly into the prompt and use hints if you get stuck.",
  },
  {
    icon: Award,
    eyebrow: "Achievements",
    title: "Progress unlocks milestones",
    description:
      "As you complete lessons and tougher workflows, the achievements page fills out automatically from your real progress.",
  },
]

export default function DashboardOnboarding({
  userId,
  username,
  hasProgress,
}: DashboardOnboardingProps) {
  const [open, setOpen] = useState(false)
  const [stepIndex, setStepIndex] = useState(0)

  const storageKey = useMemo(() => `igitit-onboarding:${userId}`, [userId])
  const isLastStep = stepIndex === onboardingSteps.length - 1
  const currentStep = onboardingSteps[stepIndex]
  const CurrentIcon = currentStep.icon

  useEffect(() => {
    const hasSeenOnboarding = window.localStorage.getItem(storageKey) === "seen"

    if (!hasSeenOnboarding && !hasProgress) {
      setOpen(true)
    }
  }, [hasProgress, storageKey])

  const completeOnboarding = () => {
    window.localStorage.setItem(storageKey, "seen")
    setOpen(false)
  }

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      completeOnboarding()
      return
    }

    setOpen(true)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="overflow-hidden p-0">
        <DialogHeader>
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <CurrentIcon className="size-5" />
            </div>
            <div className="min-w-0 space-y-1">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                {currentStep.eyebrow}
              </p>
              <DialogTitle>
                {stepIndex === 0 ? `Welcome, ${username}` : currentStep.title}
              </DialogTitle>
              <DialogDescription>
                {stepIndex === 0
                  ? `Your account is ready. Here is a quick walkthrough of how iGITit works before you start your first lesson.`
                  : currentStep.description}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-5 px-6 py-5">
          <div className="flex items-center gap-2">
            {onboardingSteps.map((_, index) => (
              <span
                key={index}
                className={
                  index === stepIndex
                    ? "h-2.5 w-8 rounded-full bg-primary"
                    : "h-2.5 w-2.5 rounded-full bg-border"
                }
              />
            ))}
          </div>
        </div>

        <DialogFooter className="justify-between border-t border-border pt-4">
          <Button type="button" variant="ghost" onClick={completeOnboarding}>
            Skip
          </Button>

          <div className="flex items-center gap-2">
            {stepIndex > 0 ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => setStepIndex((previousStep) => previousStep - 1)}
              >
                Back
              </Button>
            ) : null}

            {isLastStep ? (
              <>
                <Button asChild variant="outline">
                  <Link href="/learning" onClick={completeOnboarding}>
                    Browse lessons
                  </Link>
                </Button>
                <Button type="button" onClick={completeOnboarding}>
                  Finish
                </Button>
              </>
            ) : (
              <Button
                type="button"
                onClick={() => setStepIndex((previousStep) => previousStep + 1)}
              >
                Next
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
