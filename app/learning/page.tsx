import Link from "next/link"
import { asc, eq } from "drizzle-orm"

import { getOrCreateUser } from "@/db/get-or-create-user"
import { db } from "@/db"
import { lessonProgress } from "@/db/schema"
import { lessons } from "@/app/lib/lesson"
import { SiteHeader } from "@/components/SiteHeader"
import { Button } from "@/components/ui/shadcn/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/shadcn/card"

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

  return (
    <>
      <SiteHeader isAuthenticated={true} />

      <main className="mx-auto w-full max-w-6xl px-6 py-10">
        <div className="space-y-8">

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
                  <Card key={lesson.id} className="border-border/70 bg-background/90">
                    <CardHeader className="space-y-3">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <CardTitle className="text-lg">
                            Lesson {lesson.id}: {lesson.title}
                          </CardTitle>
                          <CardDescription>{lesson.summary}</CardDescription>
                        </div>

                        <span className="rounded-full border border-border/70 bg-muted px-3 py-1 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                          {status}
                        </span>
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
                        <div className="h-2 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-sky-500 transition-[width]"
                            style={{ width: `${progressPercent}%` }}
                          />
                        </div>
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
