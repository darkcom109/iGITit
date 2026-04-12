import Link from "next/link"
import { asc, eq } from "drizzle-orm"

import { lessons } from "@/app/lib/lesson"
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
          <section className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
            <Card className="border-border/70 bg-card/90 shadow-sm">
              <CardHeader className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary" className="rounded-full">
                    Lesson catalog
                  </Badge>
                  <Badge variant="outline" className="rounded-full">
                    Saved progress
                  </Badge>
                </div>
                <CardTitle className="text-3xl tracking-tight">All lessons</CardTitle>
                <CardDescription className="max-w-2xl text-base leading-7">
                  Choose a lesson, continue from your saved step, or revisit a completed workflow.
                </CardDescription>
              </CardHeader>

              <CardContent className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-border/70 bg-muted/30 p-4">
                  <p className="text-sm font-medium">Total lessons</p>
                  <p className="mt-3 text-3xl font-semibold">{lessons.length}</p>
                </div>
                <div className="rounded-2xl border border-border/70 bg-muted/30 p-4">
                  <p className="text-sm font-medium">In progress</p>
                  <p className="mt-3 text-3xl font-semibold">{inProgressLessons}</p>
                </div>
                <div className="rounded-2xl border border-border/70 bg-muted/30 p-4">
                  <p className="text-sm font-medium">Completed</p>
                  <p className="mt-3 text-3xl font-semibold">{completedLessons}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/70 bg-card/90 shadow-sm">
              <CardHeader className="space-y-3">
                <div className="space-y-1">
                  <CardTitle className="text-2xl">Pick a workflow</CardTitle>
                  <CardDescription className="text-sm text-muted-foreground">
                    Start with the basics or continue from where you stopped.
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-2xl bg-muted/30 p-4 text-sm text-muted-foreground">
                  Choose one of the following entry points to jump right back into your Git learning flow.
                </div>
                <div className="grid gap-3">
                  <Button asChild className="w-full">
                    <Link href="/lesson/1">Start lesson 1</Link>
                  </Button>
                  <Button asChild variant="outline" className="w-full">
                    <Link href="/sandbox">Open sandbox</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="space-y-4">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">Lesson catalog</h2>
              <p className="text-sm text-muted-foreground">
                Choose a lesson and continue from your saved progress.
              </p>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              {lessons.map((lesson) => {
                const progress = progressMap.get(lesson.id)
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
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <CardTitle className="text-lg">
                            Lesson {lesson.id}: {lesson.title}
                          </CardTitle>
                          <CardDescription>{lesson.summary}</CardDescription>
                        </div>

                        <Badge variant="outline" className="rounded-full uppercase tracking-[0.16em]">
                          {status}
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
