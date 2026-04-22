import Link from "next/link"
import { asc, eq } from "drizzle-orm"
import { BookOpen, ChartColumn, Search, Sparkles, Target } from "lucide-react"

import {
  formatLessonDifficulty,
  getLessonById,
  getLessonDifficulty,
  lessons,
} from "@/app/lib/lesson"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
      <section className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">
            Hello {dbUser?.username ?? "there"},
          </p>
          <div className="space-y-1">
            <h1 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
              Learning dashboard
            </h1>
            <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
              Track your Git lessons, see where progress is building, and jump
              straight back into the next workflow.
            </p>
          </div>
        </div>

        <div className="flex w-full flex-col gap-3 sm:flex-row xl:w-auto">
          <div className="relative w-full xl:w-72">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              readOnly
              aria-label="Search lessons"
              placeholder="Search lessons"
              className="h-11 rounded-full border-border/70 bg-card pl-10 pr-4 shadow-sm"
            />
          </div>
          <Button asChild variant="outline" className="h-11 rounded-full px-5">
            <Link href="/learning">Open catalog</Link>
          </Button>
        </div>
      </section>

      <section>
        <Card className="rounded-[2rem] border-border/70 bg-card/95 py-0 shadow-[0_22px_55px_-38px_rgba(15,23,42,0.18)] ring-1 ring-primary/8">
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
                  <div className="rounded-[1.5rem] border border-border/70 bg-[linear-gradient(145deg,rgba(236,253,245,0.72),rgba(255,255,255,1))] p-4">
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

                  <div className="rounded-[1.5rem] border border-border/70 bg-[linear-gradient(145deg,rgba(239,246,255,0.9),rgba(255,255,255,1))] p-4">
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

                  <div className="rounded-[1.5rem] border border-border/70 bg-[linear-gradient(145deg,rgba(245,243,255,0.9),rgba(255,255,255,1))] p-4">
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
                  <div className="rounded-[1.75rem] border border-border/70 bg-[linear-gradient(180deg,rgba(255,255,255,1),rgba(248,250,252,0.92))] p-5 shadow-sm">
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
                          <div className="flex h-44 w-full items-end rounded-[1.25rem] bg-slate-50 p-2">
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

                  <div className="rounded-[1.75rem] border border-border/70 bg-[linear-gradient(180deg,rgba(255,255,255,1),rgba(248,250,252,0.92))] p-5 shadow-sm">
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
          <Card className="rounded-[2rem] border-border/70 bg-card/95 py-0 shadow-[0_22px_55px_-38px_rgba(15,23,42,0.16)]">
            <CardHeader className="flex flex-col gap-4 p-6 md:flex-row md:items-end md:justify-between">
              <div className="space-y-2">
                <Badge
                  variant="secondary"
                  className="rounded-full px-3 py-1 text-[11px] uppercase tracking-[0.18em]"
                >
                  Pipeline
                </Badge>
                <div>
                  <CardTitle className="text-3xl font-semibold tracking-tight">
                    Lesson progress
                  </CardTitle>
                  <CardDescription className="mt-2 text-sm">
                    Resume active workflows, review completed lessons, and move
                    through the track without losing your place.
                  </CardDescription>
                </div>
              </div>

              <div className="rounded-full border border-border/70 bg-muted/25 px-4 py-2 text-sm text-muted-foreground">
                {completedCount} completed / {activeCount} active
              </div>
            </CardHeader>

            <CardContent className="p-6 pt-0">
              {progressRows.length === 0 ? (
                <div className="rounded-[1.75rem] border border-dashed border-border/70 bg-muted/15 p-6">
                  <div className="space-y-3">
                    <p className="text-xl font-semibold">No lesson progress yet</p>
                    <p className="text-sm text-muted-foreground">
                      Start lesson 1 or browse the lesson catalog to begin learning
                      Git with hands-on workflows.
                    </p>
                  </div>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Button asChild>
                      <Link href="/lesson/1">Start lesson 1</Link>
                    </Button>
                    <Button asChild variant="outline">
                      <Link href="/learning">Browse lessons</Link>
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="overflow-hidden rounded-[1.5rem] border border-border/70">
                  <div className="hidden grid-cols-[minmax(0,1.9fr)_minmax(0,11rem)] gap-4 border-b border-border/70 bg-muted/20 px-5 py-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground lg:grid">
                    <span>Lesson</span>
                    <span>Progress</span>
                  </div>

                  <div className="divide-y divide-border/70">
                    {progressRows.map((progress) => {
                      const lesson = getLessonById(String(progress.lessonId))
                      const lessonTitle =
                        lesson?.title ?? `Lesson ${progress.lessonId}`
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
                        <Link
                          key={progress.id}
                          href={`/lesson/${progress.lessonId}`}
                          className="grid gap-4 px-5 py-5 transition-colors duration-200 hover:bg-slate-50 focus-visible:bg-slate-50 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,11rem)] lg:items-start"
                        >
                          <div className="min-w-0 space-y-2">
                            <div className="flex flex-wrap items-center gap-3">
                              <p className="text-lg font-semibold text-foreground">
                                {lessonTitle}
                              </p>
                              <Badge
                                variant="secondary"
                                className={getDifficultyBadgeClass(difficulty)}
                              >
                                {formatLessonDifficulty(difficulty)}
                              </Badge>
                            </div>
                            <p className="text-sm leading-6 text-muted-foreground">
                              {lesson?.summary}
                            </p>
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                              <span>
                                {completedSteps}/{totalSteps}
                              </span>
                              <span>{progressPercent}%</span>
                            </div>
                            <Progress
                              value={progressPercent}
                              className="h-2.5 rounded-full"
                            />
                          </div>
                        </Link>
                      )
                    })}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </section>
      ) : null}
    </div>
  )
}
