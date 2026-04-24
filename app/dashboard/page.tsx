import Link from "next/link"
import { asc, eq } from "drizzle-orm"
import { Activity, ChartColumn } from "lucide-react"

import {
  formatLessonDifficulty,
  getLessonById,
  getLessonDifficulty,
  lessons,
} from "@/app/lib/lesson"
import { getCommandReference } from "@/app/lib/command-reference"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DialogClose,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/shadcn/card"
import DashboardOnboarding from "@/components/dashboard/DashboardOnboarding"
import { db } from "@/db"
import { getOrCreateUser } from "@/db/get-or-create-user"
import { lessonProgress } from "@/db/schema"

const pieSegmentColors = ["#2563eb", "#ea580c"]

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
  const totalLessons = lessons.length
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
  const learnedCommands = Array.from(
    new Set(
      lessons
        .filter((lesson) => completedLessonIds.has(lesson.id))
        .flatMap((lesson) => lesson.commands)
    )
  )
  const learnedCommandReferences = learnedCommands.map((command) =>
    getCommandReference(command)
  )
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
  const regularLessonsLeft = lessons.filter(
    (lesson) => !lesson.isCapstone && !completedLessonIds.has(lesson.id)
  ).length
  const capstonesLeft = lessons.filter(
    (lesson) => lesson.isCapstone && !completedLessonIds.has(lesson.id)
  ).length
  const lessonsLeftByType = [
    {
      label: "Lessons",
      lessonsLeft: regularLessonsLeft,
      total: lessons.filter((lesson) => !lesson.isCapstone).length,
    },
    {
      label: "Capstone",
      lessonsLeft: capstonesLeft,
      total: lessons.filter((lesson) => lesson.isCapstone).length,
    },
  ]
  const dailyActivity = Array.from({ length: 7 }, (_, index) => {
    const currentDay = new Date()
    currentDay.setHours(0, 0, 0, 0)
    currentDay.setDate(currentDay.getDate() - (6 - index))

    const dayKey = currentDay.toISOString().slice(0, 10)
    const activityCount = progressRows.reduce((count, progress) => {
      const activityDate = progress.completedAt ?? progress.updatedAt

      if (!activityDate) {
        return count
      }

      const normalizedActivityDate = new Date(activityDate)
      normalizedActivityDate.setHours(0, 0, 0, 0)

      return normalizedActivityDate.toISOString().slice(0, 10) === dayKey
        ? count + 1
        : count
    }, 0)

    return {
      label: currentDay.toLocaleDateString("en-GB", { weekday: "short" }),
      activityCount,
    }
  })
  const maxDailyActivity = Math.max(
    ...dailyActivity.map((day) => day.activityCount),
    1
  )
  const lineChartHeight = 180
  const lineChartWidth = 520
  const lineChartPaddingTop = 20
  const lineChartPaddingRight = 20
  const lineChartPaddingBottom = 34
  const lineChartPaddingLeft = 46
  const yAxisMax = Math.max(maxDailyActivity, 2)
  const yAxisSteps = yAxisMax
  const yAxisTicks = Array.from({ length: yAxisSteps + 1 }, (_, index) => {
    const value = yAxisMax - index
    const y =
      lineChartPaddingTop +
      (index * (lineChartHeight - lineChartPaddingTop - lineChartPaddingBottom)) /
        yAxisSteps

    return { value, y }
  })
  const xAxisY = lineChartHeight - lineChartPaddingBottom
  const yAxisX = lineChartPaddingLeft
  const linePoints = dailyActivity.map((day, index) => {
    const x =
      lineChartPaddingLeft +
      (index *
        (lineChartWidth - lineChartPaddingLeft - lineChartPaddingRight)) /
        Math.max(dailyActivity.length - 1, 1)
    const y =
      xAxisY -
      (day.activityCount / yAxisMax) *
        (lineChartHeight - lineChartPaddingTop - lineChartPaddingBottom)

    return {
      ...day,
      x,
      y,
    }
  })
  const linePath = linePoints
    .map((point, index) =>
      `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`
    )
    .join(" ")
  const totalLessonsLeft = lessonsLeftByType.reduce(
    (sum, stage) => sum + stage.lessonsLeft,
    0
  )
  let pieCursor = -90
  const pieSegments = lessonsLeftByType
    .filter((stage) => stage.lessonsLeft > 0)
    .map((stage, index) => {
      const sweep = totalLessonsLeft > 0 ? (stage.lessonsLeft / totalLessonsLeft) * 360 : 0
      const startAngle = pieCursor
      const endAngle = pieCursor + sweep
      pieCursor += sweep

      return {
        ...stage,
        color: pieSegmentColors[index % pieSegmentColors.length],
        startAngle,
        endAngle,
      }
    })
  const describeArc = (
    centerX: number,
    centerY: number,
    radius: number,
    startAngle: number,
    endAngle: number
  ) => {
    const polarToCartesian = (angle: number) => {
      const radians = (angle * Math.PI) / 180

      return {
        x: centerX + radius * Math.cos(radians),
        y: centerY + radius * Math.sin(radians),
      }
    }

    const start = polarToCartesian(startAngle)
    const end = polarToCartesian(endAngle)
    const angleDelta = endAngle - startAngle

    if (angleDelta >= 359.999) {
      const mid = polarToCartesian(startAngle + 180)

      return [
        `M ${centerX} ${centerY}`,
        `L ${start.x.toFixed(2)} ${start.y.toFixed(2)}`,
        `A ${radius} ${radius} 0 1 1 ${mid.x.toFixed(2)} ${mid.y.toFixed(2)}`,
        `A ${radius} ${radius} 0 1 1 ${start.x.toFixed(2)} ${start.y.toFixed(2)}`,
        "Z",
      ].join(" ")
    }

    const largeArcFlag = angleDelta > 180 ? 1 : 0

    return [
      `M ${centerX} ${centerY}`,
      `L ${start.x.toFixed(2)} ${start.y.toFixed(2)}`,
      `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`,
      "Z",
    ].join(" ")
  }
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
      {dbUser ? (
        <DashboardOnboarding
          userId={dbUser.id}
          username={dbUser.username}
          hasProgress={progressRows.length > 0}
        />
      ) : null}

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
                        ? `You have ${totalLessons} guided Git lessons ready. Start with the tutorial or browse the lesson catalog.`
                        : `You have completed ${completedCount} of ${totalLessons} lessons. ${activeLesson ? `Next up: ${activeLesson.title}.` : nextLesson ? `Next up: ${nextLesson.title}.` : "You have finished every lesson. Review completed workflows whenever you need a refresher."}`}
                    </CardDescription>
                  ) : (
                    <p className="text-sm text-red-600">{errorMessage}</p>
                  )}
                </div>
              </div>

              {dbUser ? (
                <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <Button asChild className="w-full text-xs sm:w-auto sm:text-base">
                    <Link href={primaryLessonHref}>{primaryLessonLabel}</Link>
                  </Button>
                  <Button asChild variant="outline" className="w-full text-xs sm:w-auto sm:text-base">
                    <Link href="/learning">Browse lessons</Link>
                  </Button>
                  <Button asChild variant="outline" className="w-full text-xs sm:w-auto sm:text-base">
                    <Link href="/achievements">View achievements</Link>
                  </Button>
                </div>
              ) : null}
            </div>

            {dbUser ? (
              <>
                <div className="grid gap-4 lg:grid-cols-2">
                  <div className="hidden rounded-[1.75rem] border border-border/70 bg-[linear-gradient(180deg,rgba(255,255,255,1),rgba(248,250,252,0.92))] p-5 shadow-sm lg:block">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          Daily activity
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          Lesson progress touched over the last seven days.
                        </p>
                      </div>
                      <span className="inline-flex size-10 items-center justify-center rounded-full bg-background text-muted-foreground shadow-sm">
                        <Activity className="size-5" />
                      </span>
                    </div>

                    <div className="mt-6 rounded-[1.5rem] border border-slate-100 bg-[linear-gradient(180deg,#f8fbff_0%,#ffffff_100%)] px-4 pt-4 pb-8">
                      <svg
                        viewBox={`0 0 ${lineChartWidth} ${lineChartHeight}`}
                        className="h-56 w-full sm:h-44"
                        preserveAspectRatio="none"
                        role="img"
                        aria-label="Daily activity line graph"
                      >
                        {yAxisTicks.map((tick) => (
                          <g key={`${tick.value}-${tick.y}`}>
                            <line
                              x1={yAxisX}
                              y1={tick.y}
                              x2={lineChartWidth - lineChartPaddingRight}
                              y2={tick.y}
                              stroke="#e2e8f0"
                              strokeDasharray="4 6"
                              strokeWidth="1"
                            />
                            <text
                              x={yAxisX - 10}
                              y={tick.y + 4}
                              textAnchor="end"
                              className="fill-slate-500 text-[11px] font-medium"
                            >
                              {tick.value}
                            </text>
                          </g>
                        ))}
                        <line
                          x1={yAxisX}
                          y1={lineChartPaddingTop}
                          x2={yAxisX}
                          y2={xAxisY}
                          stroke="#94a3b8"
                          strokeWidth="1.5"
                        />
                        <line
                          x1={yAxisX}
                          y1={xAxisY}
                          x2={lineChartWidth - lineChartPaddingRight}
                          y2={xAxisY}
                          stroke="#94a3b8"
                          strokeWidth="1.5"
                        />
                        <path
                          d={linePath}
                          fill="none"
                          stroke="#2563eb"
                          strokeWidth="4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        {linePoints.map((point) => (
                          <g key={point.label}>
                            <circle
                              cx={point.x}
                              cy={point.y}
                              r="6"
                              fill="#ffffff"
                              stroke="#2563eb"
                              strokeWidth="3"
                            />
                            <text
                              x={point.x}
                              y={lineChartHeight - 12}
                              textAnchor="middle"
                              className="fill-slate-500 text-[11px] font-semibold uppercase tracking-[0.14em]"
                            >
                              {point.label}
                            </text>
                          </g>
                        ))}
                      </svg>
                    </div>
                  </div>

                  <div className="rounded-[1.75rem] border border-border/70 bg-[linear-gradient(180deg,rgba(255,255,255,1),rgba(248,250,252,0.92))] p-5 shadow-sm">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          Lessons left
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          Remaining lessons by track segment.
                        </p>
                      </div>
                      <span className="inline-flex size-10 items-center justify-center rounded-full bg-background text-muted-foreground shadow-sm">
                        <ChartColumn className="size-5" />
                      </span>
                    </div>

                    <div className="mt-6 grid gap-5 md:grid-cols-[13rem_1fr] md:items-center">
                      <div className="mx-auto flex w-full max-w-[13rem] flex-col items-center gap-4">
                        <svg
                          viewBox="0 0 220 220"
                          className="h-44 w-44"
                          role="img"
                          aria-label="Lessons left pie chart"
                        >
                          {totalLessonsLeft > 0 ? (
                            <>
                              {pieSegments.map((segment) => (
                                <path
                                  key={segment.label}
                                  d={describeArc(
                                    110,
                                    110,
                                    84,
                                    segment.startAngle,
                                    segment.endAngle
                                  )}
                                  fill={segment.color}
                                />
                              ))}
                              <circle cx="110" cy="110" r="38" fill="white" />
                              <text
                                x="110"
                                y="102"
                                textAnchor="middle"
                                className="fill-slate-500 text-[12px] font-medium uppercase tracking-[0.14em]"
                              >
                                Left
                              </text>
                              <text
                                x="110"
                                y="126"
                                textAnchor="middle"
                                className="fill-slate-900 text-[28px] font-semibold"
                              >
                                {totalLessonsLeft}
                              </text>
                            </>
                          ) : (
                            <>
                              <circle cx="110" cy="110" r="84" fill="#e2e8f0" />
                              <circle cx="110" cy="110" r="38" fill="white" />
                              <text
                                x="110"
                                y="102"
                                textAnchor="middle"
                                className="fill-slate-500 text-[12px] font-medium uppercase tracking-[0.14em]"
                              >
                                Left
                              </text>
                              <text
                                x="110"
                                y="126"
                                textAnchor="middle"
                                className="fill-slate-900 text-[28px] font-semibold"
                              >
                                0
                              </text>
                            </>
                          )}
                        </svg>
                      </div>

                      <div className="space-y-3">
                        {lessonsLeftByType.map((stage, index) => (
                          <div
                            key={stage.label}
                            className="flex items-center justify-between gap-4 rounded-2xl border border-slate-100 bg-white/80 px-4 py-3"
                          >
                            <div className="flex items-center gap-3">
                              <span
                                className="size-3 rounded-full"
                                style={{
                                  backgroundColor:
                                    pieSegmentColors[index % pieSegmentColors.length],
                                }}
                              />
                              <div>
                                <p className="text-sm font-semibold text-foreground">
                                  {stage.label}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {stage.total} total lessons
                                </p>
                              </div>
                            </div>
                            <p className="text-sm font-medium text-foreground">
                              {stage.lessonsLeft} left
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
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
                  Commands
                </Badge>
                <div>
                  <CardTitle className="text-3xl font-semibold tracking-tight">
                    Command reference
                  </CardTitle>
                  <CardDescription className="mt-2 text-sm">
                    Review the Git commands you have already practiced and what each one does.
                  </CardDescription>
                </div>
              </div>

              {learnedCommandReferences.length > 0 ? (
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline">Open reference</Button>
                  </DialogTrigger>
                  <DialogContent className="flex max-h-[85vh] flex-col overflow-hidden p-0">
                    <DialogHeader>
                      <DialogTitle>Command reference</DialogTitle>
                      <DialogDescription>
                        Detailed explanations for the commands you have already learned.
                      </DialogDescription>
                    </DialogHeader>

                    <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 py-5">
                      {learnedCommandReferences.map((reference) => (
                        <div
                          key={reference.command}
                          className="rounded-2xl border border-border/70 bg-muted/20 p-4"
                        >
                          <div className="space-y-2">
                            <p className="text-lg font-semibold text-foreground">
                              {reference.title}
                            </p>
                            <div className="w-fit rounded-full border border-border/70 bg-background px-4 py-2 font-mono text-sm text-foreground">
                              {reference.command}
                            </div>
                            <p className="text-sm leading-6 text-muted-foreground">
                              {reference.description}
                            </p>
                            <p className="text-sm leading-6 text-muted-foreground">
                              {reference.detail}
                            </p>
                          </div>
                        </div>
                      ))}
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
            </CardHeader>

            <CardContent className="p-6 pt-0">
              {learnedCommands.length > 0 ? (
                <div className="flex flex-wrap gap-3">
                  {learnedCommands.map((command) => (
                    <div
                      key={command}
                      className="rounded-full border border-border/70 bg-muted/25 px-4 py-2 font-mono text-sm text-foreground"
                    >
                      {command}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-[1.5rem] border border-dashed border-border/70 bg-muted/15 p-6">
                  <p className="text-sm text-muted-foreground">
                    Complete your first lesson to unlock your command reference.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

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
                      Start the tutorial or browse the lesson catalog to begin learning
                      Git with hands-on workflows.
                    </p>
                  </div>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Button asChild>
                      <Link href="/lesson/0">Start tutorial</Link>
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
