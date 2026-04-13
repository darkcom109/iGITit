import Link from "next/link"
import { asc, eq } from "drizzle-orm"

import {
  formatLessonDifficulty,
  getLessonDifficulty,
  lessons,
} from "@/app/lib/lesson"
import { SiteHeader } from "@/components/SiteHeader"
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

export default async function LearningPage() {
  const dbUser = await getOrCreateUser()
  const progressRows = await db
    .select()
    .from(lessonProgress)
    .where(eq(lessonProgress.userId, dbUser.id))
    .orderBy(asc(lessonProgress.lessonId))

  const progressMap = new Map(
    progressRows.map((progress) => [String(progress.lessonId), progress])
  )

  const completedLessons = progressRows.filter(
    (progress) => progress.status === "completed"
  ).length

  const inProgressLessons = progressRows.filter(
    (progress) => progress.status === "in_progress"
  ).length

  return (
    <>
      <SiteHeader isAuthenticated={true} />

      <main className="mx-auto w-full max-w-6xl px-6 py-10">
        <div className="space-y-8">
          <section className="space-y-4">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight">Lesson catalog</h2>
              <p className="text-sm text-muted-foreground">
                Choose a lesson and continue from your saved progress.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-border/70 bg-muted/30 p-4">
                <p className="text-sm font-medium text-muted-foreground">Total lessons</p>
                <p className="mt-3 text-3xl font-semibold">{lessons.length}</p>
              </div>
              <div className="rounded-2xl border border-border/70 bg-muted/30 p-4">
                <p className="text-sm font-medium text-muted-foreground">In progress</p>
                <p className="mt-3 text-3xl font-semibold">{inProgressLessons}</p>
              </div>
              <div className="rounded-2xl border border-border/70 bg-muted/30 p-4">
                <p className="text-sm font-medium text-muted-foreground">Completed</p>
                <p className="mt-3 text-3xl font-semibold">{completedLessons}</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
              {lessons.map((lesson) => {
                const progress = progressMap.get(lesson.id)
                const difficulty = getLessonDifficulty(lesson.id)
                const status = progress?.status ?? "not_started"
                const completedStepCount =
                  status === "completed"
                    ? lesson.steps.length
                    : progress?.currentStep ?? 0
                const progressPercent =
                  lesson.steps.length > 0
                    ? Math.round((completedStepCount / lesson.steps.length) * 100)
                    : 0

                return (
                  <Card key={lesson.id} className="border-border/70 bg-card/90 shadow-sm">
                    <CardHeader className="space-y-3">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <CardTitle className="text-lg">
                            Lesson {lesson.id}: {lesson.title}
                          </CardTitle>
                        </div>

                        <Badge
                          variant="secondary"
                          className={
                            difficulty === "easy"
                              ? "rounded-full bg-emerald-100 text-emerald-800 hover:bg-emerald-100"
                              : difficulty === "medium"
                                ? "rounded-full bg-amber-100 text-amber-800 hover:bg-amber-100"
                                : "rounded-full bg-rose-100 text-rose-800 hover:bg-rose-100"
                          }
                        >
                          {formatLessonDifficulty(difficulty)}
                        </Badge>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-4">
                      <p className="text-sm text-muted-foreground">{lesson.goal}</p>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Step progress</span>
                          <span className="font-medium">
                            {completedStepCount}/{lesson.steps.length}
                          </span>
                        </div>
                        <Progress value={progressPercent} />
                      </div>

                      <div className="flex items-center justify-between gap-4">
                        <div className="text-sm text-muted-foreground">
                          {status === "completed"
                            ? "Completed workflow."
                            : progress
                              ? `Next step: ${lesson.steps[progress.currentStep] ?? "Resume lesson"}`
                              : "Not started yet."}
                        </div>

                        <Button asChild variant="outline">
                          <Link href={`/lesson/${lesson.id}`}>
                            {status === "completed"
                              ? "Review"
                              : status === "in_progress"
                                ? "Continue"
                                : "Start"}
                          </Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </section>
        </div>
      </main>
    </>
  )
}
