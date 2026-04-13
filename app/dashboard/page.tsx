import Link from "next/link"
import { asc, eq } from "drizzle-orm"
import { BookOpen, ChartColumn, Sparkles, Target } from "lucide-react"

import {
  formatLessonDifficulty,
  getLessonById,
  getLessonDifficulty,
  lessons,
} from "@/app/lib/lesson"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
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

const lessonStageDefinitions = [
  { label: "Intro", start: 1, end: 5 },
  { label: "Workflows", start: 6, end: 10 },
  { label: "Remotes", start: 11, end: 14 },
  { label: "Branches", start: 15, end: 18 },
  { label: "Recovery", start: 19, end: 20 },
  { label: "Capstones", start: 21, end: 23 },
]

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
  const trackedCount = progressRows.length

  const activeProgress =
    progressRows.find((progress) => progress.status !== "completed") ?? null
  const totalLessons = lessons.length
  const completionPercent =
    totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0
  const activeLesson = activeProgress
    ? getLessonById(String(activeProgress.lessonId))
    : null
  const completedLessonIds = new Set(
    progressRows
      .filter((progress) => progress.status === "completed")
      .map((progress) => String(progress.lessonId))
  )
  const nextLesson =
    lessons.find((lesson) => !completedLessonIds.has(lesson.id)) ?? null
  const primaryLessonHref = activeProgress
    ? `/lesson/${activeProgress.lessonId}`
    : nextLesson
      ? `/lesson/${nextLesson.id}`
      : "/learning"
  const primaryLessonLabel = activeLesson
    ? `Continue ${activeLesson.title}`
    : nextLesson
      ? nextLesson.isCapstone
        ? nextLesson.title
        : `Next Lesson: ${nextLesson.title}`
      : "Review lessons"
  const focusLessonId = activeProgress
    ? Number(activeProgress.lessonId)
    : nextLesson
      ? Number(nextLesson.id)
      : null
  const stageBars = lessonStageDefinitions.map((stage) => {
    const stageLessons = lessons.filter((lesson) => {
      const lessonId = Number(lesson.id)
      return lessonId >= stage.start && lessonId <= stage.end
    })
    const completedInStage = stageLessons.filter((lesson) =>
      completedLessonIds.has(lesson.id)
    ).length
    const percent =
      stageLessons.length > 0
        ? Math.round((completedInStage / stageLessons.length) * 100)
        : 0

    return {
      ...stage,
      percent,
      completedInStage,
      total: stageLessons.length,
      isFocus:
        focusLessonId !== null &&
        focusLessonId >= stage.start &&
        focusLessonId <= stage.end,
    }
  })
  const getDifficultyBadgeClass = (difficulty: ReturnType<typeof getLessonDifficulty>) => {
    switch (difficulty) {
      case "easy":
        return "rounded-full bg-emerald-100 text-emerald-800 hover:bg-emerald-100"
      case "medium":
        return "rounded-full bg-amber-100 text-amber-800 hover:bg-amber-100"
      case "hard":
        return "rounded-full bg-rose-100 text-rose-800 hover:bg-rose-100"
      default:
        return "rounded-full"
    }
  }

  return (
    <div className="space-y-10">
      <section>
        <Card className="rounded-[2rem] border-border/70 bg-card/95 py-0 shadow-sm ring-1 ring-primary/10">
          <CardContent className="space-y-6 p-6">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
              <div className="space-y-3">
                <Badge
                  variant="secondary"
                  className="rounded-full px-3 py-1 text-[11px] uppercase tracking-[0.18em]"
                >
                  Overview
                </Badge>

                <div className="space-y-2">
                  <CardTitle className="text-3xl font-semibold tracking-tight">
                    {dbUser
                      ? `Welcome back, ${dbUser.username}`
                      : "Your learning dashboard"}
                  </CardTitle>
                  {dbUser ? (
                    <CardDescription className="max-w-2xl text-sm leading-7 text-muted-foreground">
                      {progressRows.length === 0
                        ? `You have ${totalLessons} guided Git lessons ready. Start with lesson 1 or browse the lesson catalog.`
                        : `You have completed ${completedCount} of ${totalLessons} lessons. ${activeLesson ? `Next up: ${activeLesson.title}.` : nextLesson ? `Next up: ${nextLesson.title}.` : "You have finished every lesson. Review completed workflows whenever you need a refresher."}`}
                    </CardDescription>
                  ) : (
                    <p className="text-sm text-red-600">{errorMessage}</p>
                  )}
                </div>
              </div>

              {dbUser ? (
                <div className="flex flex-wrap gap-3">
                  <Button asChild>
                    <Link href={primaryLessonHref}>{primaryLessonLabel}</Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link href="/learning">Browse lessons</Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link href="/achievements">View achievements</Link>
                  </Button>
                </div>
              ) : null}
            </div>

            {dbUser ? (
              <>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-[1.5rem] border border-border/70 bg-muted/25 p-4">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex size-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                        <BookOpen className="size-5" />
                      </span>
                      <div>
                        <p className="text-sm text-muted-foreground">Tracked</p>
                        <p className="text-2xl font-semibold text-foreground">
                          {trackedCount}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-[1.5rem] border border-border/70 bg-muted/25 p-4">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex size-11 items-center justify-center rounded-full bg-sky-100 text-sky-700">
                        <Sparkles className="size-5" />
                      </span>
                      <div>
                        <p className="text-sm text-muted-foreground">Active</p>
                        <p className="text-2xl font-semibold text-foreground">
                          {activeCount}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-[1.5rem] border border-border/70 bg-muted/25 p-4">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex size-11 items-center justify-center rounded-full bg-violet-100 text-violet-700">
                        <Target className="size-5" />
                      </span>
                      <div>
                        <p className="text-sm text-muted-foreground">Completed</p>
                        <p className="text-2xl font-semibold text-foreground">
                          {completedCount}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 xl:grid-cols-[1.35fr_0.95fr]">
                  <div className="rounded-[1.75rem] border border-border/70 bg-muted/20 p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          Learning graph
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          Progress by lesson stage across the full track.
                        </p>
                      </div>
                      <span className="inline-flex size-10 items-center justify-center rounded-full bg-background text-muted-foreground shadow-sm">
                        <ChartColumn className="size-5" />
                      </span>
                    </div>

                    <div className="mt-8 flex h-60 items-end justify-between gap-3">
                      {stageBars.map((stage) => (
                        <div
                          key={stage.label}
                          className="flex min-w-0 flex-1 flex-col items-center gap-3"
                        >
                          <div className="flex h-44 w-full items-end rounded-[1.25rem] bg-background p-2">
                            <div
                              className={`w-full rounded-[0.9rem] transition-all ${
                                stage.isFocus
                                  ? "bg-[linear-gradient(180deg,#8b5cf6,#4f46e5)]"
                                  : "bg-slate-200"
                              }`}
                              style={{
                                height: `${Math.max(18, stage.percent)}%`,
                              }}
                            />
                          </div>

                          <div className="space-y-1 text-center">
                            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                              {stage.label}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {stage.completedInStage}/{stage.total}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-[1.75rem] border border-border/70 bg-muted/20 p-5">
                    <p className="text-sm font-medium text-foreground">
                      Current workflow
                    </p>
                    {activeLesson ? (
                      <>
                        <p className="mt-4 text-3xl font-medium text-foreground">
                          {activeLesson.isCapstone
                            ? "Capstone in progress"
                            : `Step ${(activeProgress?.currentStep ?? 0) + 1} of ${activeLesson.steps.length}`}
                        </p>
                        {activeLesson.isCapstone ? (
                          <p className="mt-2 text-sm leading-6 text-muted-foreground">
                            Work from the repo state and your Git knowledge. The next-step hint is intentionally hidden.
                          </p>
                        ) : (
                          <>
                            <p className="mt-2 text-sm leading-6 text-muted-foreground">
                              {activeLesson.steps[activeProgress?.currentStep ?? 0]}
                            </p>
                            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                              Course progress
                            </p>
                            <div className="mt-3 space-y-3">
                              <div className="flex items-center justify-between text-sm text-muted-foreground">
                                <span>
                                  {completedCount} of {totalLessons} lessons completed
                                </span>
                                <span className="font-medium text-foreground">
                                  {completionPercent}%
                                </span>
                              </div>
                              <Progress
                                value={completionPercent}
                                className="h-2.5 rounded-full"
                                animate
                              />
                            </div>
                          </>
                        )}
                      </>
                    ) : progressRows.length === 0 ? (
                      <>
                        <p className="mt-4 text-3xl font-medium text-foreground">
                          Ready to start
                        </p>
                        <p className="mt-2 text-sm leading-6 text-muted-foreground">
                          Start the first lesson to unlock hands-on Git practice and begin filling out the learning graph.
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="mt-4 text-3xl font-medium text-foreground">
                          Track complete
                        </p>
                        <p className="mt-2 text-sm leading-6 text-muted-foreground">
                          All lessons completed. Revisit any workflow whenever you need a refresher.
                        </p>
                      </>
                    )}
                  </div>
                </div>
              </>
            ) : null}
          </CardContent>
        </Card>
      </section>

      {dbUser ? (
        <section className="space-y-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight">
                Your lesson progress
              </h2>
              <p className="text-sm text-muted-foreground">
                Continue the next workflow or revisit lessons you have already
                mastered.
              </p>
            </div>
            <div className="rounded-full border border-border/70 bg-muted/30 px-4 py-2 text-sm text-muted-foreground">
              {completedCount} completed / {activeCount} active
            </div>
          </div>

          {progressRows.length === 0 ? (
            <Card className="rounded-[1.75rem] border-dashed border-border/70 bg-card/80 p-6 shadow-sm">
              <CardContent className="flex flex-col items-start gap-6 p-0">
                <div className="space-y-3">
                  <p className="text-xl font-semibold">No lesson progress yet</p>
                  <p className="text-sm text-muted-foreground">
                    Start lesson 1 or browse the lesson catalog to begin learning
                    Git with hands-on workflows.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Button asChild>
                    <Link href="/lesson/1">Start lesson 1</Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link href="/learning">Browse lessons</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-2">
              {progressRows.map((progress) => {
                const lesson = getLessonById(String(progress.lessonId))
                const lessonTitle = lesson?.title ?? `Lesson ${progress.lessonId}`
                const difficulty = getLessonDifficulty(String(progress.lessonId))
                const totalSteps = lesson?.steps.length ?? 0
                const completedSteps =
                  progress.status === "completed"
                    ? totalSteps
                    : progress.currentStep
                const progressPercent =
                  totalSteps > 0
                    ? Math.round((completedSteps / totalSteps) * 100)
                    : 0

                return (
                  <Card
                    key={progress.id}
                    className="h-full rounded-[1.75rem] border border-border/70 bg-card/95 shadow-sm ring-1 ring-primary/10"
                  >
                    <CardHeader className="space-y-4">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0 space-y-2">
                          <CardTitle className="min-h-[3rem] text-lg leading-tight">
                            {lessonTitle}
                          </CardTitle>
                          <CardDescription className="text-sm">
                            {lesson?.summary}
                          </CardDescription>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge
                            variant="secondary"
                            className={getDifficultyBadgeClass(difficulty)}
                          >
                            {formatLessonDifficulty(difficulty)}
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent className="flex flex-1 flex-col justify-between space-y-4">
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
                              : lesson?.isCapstone
                                ? "Capstone challenge in progress"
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
      ) : null}
    </div>
  )
}
