import Link from "next/link"
import { asc, eq } from "drizzle-orm"
import { ArrowRight, BookOpen, Clock3 } from "lucide-react"

import { getLessonById } from "@/app/lib/lesson"
import { DashboardProfileCard } from "@/components/dashboard"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/shadcn/card"
import { db } from "@/db"
import { getOrCreateUser } from "@/db/get-or-create-user"
import { lessonProgress } from "@/db/schema"

export default async function DashboardPage() {
  let dbUser: Awaited<ReturnType<typeof getOrCreateUser>> | null = null
  let progressRows: typeof lessonProgress.$inferSelect[] = []
  let errorMessage: string | null = null

  try {
    dbUser = await getOrCreateUser()
    progressRows = await db
      .select()
      .from(lessonProgress)
      .where(eq(lessonProgress.userId, dbUser.id))
      .orderBy(asc(lessonProgress.lessonId))
  } catch (error) {
    errorMessage =
      error instanceof Error ? error.message : "Failed to load dashboard."
  }

  const completedCount = progressRows.filter(
    (progress) => progress.status === "completed"
  ).length

  const activeCount = progressRows.filter(
    (progress) => progress.status === "in_progress"
  ).length

  const activeProgress =
    progressRows.find((progress) => progress.status !== "completed") ?? null

  return (
    <div className="space-y-10">
      <section className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card className="border-border/70 bg-card/90 shadow-none ring-1 ring-primary/10 rounded-[2rem] p-6">
          <CardHeader className="space-y-5">
            <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary" className="rounded-full px-3 py-1 text-[11px] uppercase tracking-[0.18em]">
                    Saved progress
                  </Badge>
                  <Badge variant="outline" className="rounded-full px-3 py-1 text-[11px] uppercase tracking-[0.18em]">
                    Git workflows
                  </Badge>
                </div>

                <div className="space-y-2">
                  <CardTitle className="text-3xl font-semibold tracking-tight">
                    Your learning dashboard
                  </CardTitle>
                  {dbUser ? (
                    <CardDescription className="max-w-2xl text-sm leading-7 text-muted-foreground">
                      Welcome back, <span className="font-semibold text-foreground">{dbUser.username}</span>. Keep your workflow momentum going with saved lessons, quick access to the sandbox, and progress tracking.
                    </CardDescription>
                  ) : (
                    <p className="text-sm text-red-600">{errorMessage}</p>
                  )}
                </div>
              </div>
            </div>
          </CardHeader>

          {dbUser && (
            <CardContent className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-[1.75rem] border border-border/70 bg-muted/30 p-4 shadow-sm">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                      Tracked lessons
                    </p>
                    <BookOpen className="size-4 text-muted-foreground" />
                  </div>
                  <p className="mt-3 text-2xl font-semibold">{progressRows.length}</p>
                </div>

                <div className="rounded-[1.75rem] border border-border/70 bg-muted/30 p-4 shadow-sm">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                      Active
                    </p>
                    <Clock3 className="size-4 text-muted-foreground" />
                  </div>
                  <p className="mt-3 text-2xl font-semibold">{activeCount}</p>
                </div>

                <div className="rounded-[1.75rem] border border-border/70 bg-muted/30 p-4 shadow-sm">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                      Completed
                    </p>
                    <ArrowRight className="size-4 text-muted-foreground" />
                  </div>
                  <p className="mt-3 text-2xl font-semibold">{completedCount}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button asChild>
                  <Link href={activeProgress ? `/lesson/${activeProgress.lessonId}` : "/lesson/1"}>
                    {activeProgress ? "Continue lesson" : "Start lesson 1"}
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/learning">Browse lessons</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/sandbox">Open sandbox</Link>
                </Button>
              </div>
            </CardContent>
          )}
        </Card>

        {dbUser ? (
          <DashboardProfileCard fallbackUsername={dbUser.username} />
        ) : (
          <Card className="border-border/70 bg-card/90 shadow-sm">
            <CardHeader>
              <CardTitle>Profile</CardTitle>
              <CardDescription>Unable to load your account details.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-red-600">{errorMessage}</p>
            </CardContent>
          </Card>
        )}
      </section>

      {dbUser && (
        <section className="space-y-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight">Your lesson progress</h2>
              <p className="text-sm text-muted-foreground">
                Continue the next workflow or revisit lessons you have already mastered.
              </p>
            </div>
            <div className="rounded-full border border-border/70 bg-muted/30 px-4 py-2 text-sm text-muted-foreground">
              {completedCount} completed • {activeCount} active
            </div>
          </div>

          {progressRows.length === 0 ? (
            <Card className="rounded-[1.75rem] border-dashed border-border/70 bg-card/80 p-6 shadow-sm">
              <CardContent className="flex flex-col items-start gap-6 p-0">
                <div className="space-y-3">
                  <p className="text-xl font-semibold">No lesson progress yet</p>
                  <p className="text-sm text-muted-foreground">
                    Start lesson 1 or open the sandbox to begin learning Git with hands-on workflows.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Button asChild>
                    <Link href="/lesson/1">Start lesson 1</Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link href="/sandbox">Open sandbox</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-5 xl:grid-cols-2">
              {progressRows.map((progress) => {
                const lesson = getLessonById(String(progress.lessonId))
                const lessonTitle = lesson?.title ?? `Lesson ${progress.lessonId}`
                const totalSteps = lesson?.steps.length ?? 0
                const completedSteps =
                  progress.status === "completed" ? totalSteps : progress.currentStep
                const progressPercent =
                  totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0

                return (
                  <Card
                    key={progress.id}
                    className="rounded-[1.75rem] border border-border/70 bg-card/95 shadow-sm ring-1 ring-primary/10"
                  >
                    <CardHeader className="space-y-4">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                                  <CardTitle className="text-lg leading-tight">{lessonTitle}</CardTitle>
                          <CardDescription className="text-sm">{lesson?.summary}</CardDescription>
                        </div>
                        <Badge
                          variant="outline"
                          className="rounded-full px-3 py-1 text-xs uppercase tracking-[0.18em]"
                        >
                          {progress.status}
                        </Badge>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                          <span>Progress</span>
                          <span className="font-medium text-foreground">
                            {completedSteps}/{totalSteps}
                          </span>
                        </div>
                        <Progress value={progressPercent} className="h-2.5 rounded-full" />
                      </div>

                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            {progress.status === "completed"
                              ? "Workflow complete"
                              : `Next: ${lesson?.steps[progress.currentStep] ?? "Resume lesson"}`}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {progressPercent}% finished
                          </p>
                        </div>
                        <Button asChild variant="outline" className="w-full sm:w-auto">
                          <Link href={`/lesson/${progress.lessonId}`}>
                            {progress.status === "completed" ? "Review" : "Continue"}
                          </Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </section>
      )}
    </div>
  )
}
