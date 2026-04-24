import { asc, eq } from "drizzle-orm"

import {
  formatLessonDifficulty,
  getLessonDifficulty,
  LessonStatus,
  lessons,
} from "@/app/lib/lesson"
import { LearningCatalog } from "@/components/learning/LearningCatalog"
import { SiteHeader } from "@/components/SiteHeader"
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
  const catalogItems = lessons.map((lesson) => {
    const progress = progressMap.get(lesson.id)
    const difficulty = getLessonDifficulty(lesson.id)
    const status = (progress?.status ?? "not_started") as LessonStatus
    const completedStepCount =
      status === "completed"
        ? lesson.steps.length
        : progress?.currentStep ?? 0
    const progressPercent =
      lesson.steps.length > 0
        ? Math.round((completedStepCount / lesson.steps.length) * 100)
        : 0

    return {
      id: lesson.id,
      title: lesson.id === "0"
        ? lesson.title
        : lesson.isCapstone
        ? lesson.title
        : `Lesson ${lesson.id}: ${lesson.title}`,
      goal: lesson.goal,
      href: `/lesson/${lesson.id}`,
      difficulty,
      difficultyLabel: formatLessonDifficulty(difficulty),
      isCapstone: Boolean(lesson.isCapstone),
      status,
      completedStepCount,
      totalSteps: lesson.steps.length,
      progressPercent,
      progressCopy:
        status === "completed"
          ? "Completed workflow."
          : progress
            ? lesson.isCapstone
              ? "Capstone in progress. No next-step hints."
              : `Next step: ${lesson.steps[progress.currentStep] ?? "Resume lesson"}`
            : "Not started yet.",
    }
  })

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

            <LearningCatalog items={catalogItems} />
          </section>
        </div>
      </main>
    </>
  )
}
