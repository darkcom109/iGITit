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
    <div className="space-y-8">
      <section className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <Card className="border-border/70 bg-card/90 shadow-sm">
          <CardHeader className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="rounded-full">
                Saved progress
              </Badge>
              <Badge variant="outline" className="rounded-full">
                Git workflows
              </Badge>
            </div>

            <div className="space-y-2">
              <CardTitle className="text-3xl tracking-tight">Dashboard</CardTitle>
              {dbUser ? (
                <CardDescription className="text-base leading-7">
                  Signed in as{" "}
                  <span className="font-medium text-foreground">{dbUser.username}</span>. Continue a saved lesson, browse all lessons, or open the sandbox.
                </CardDescription>
              ) : (
                <p className="text-sm text-red-600">{errorMessage}</p>
              )}
            </div>
          </CardHeader>

          {dbUser && (
            <CardContent className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-border/70 bg-muted/30 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium">Tracked lessons</p>
                    <BookOpen className="size-4 text-muted-foreground" />
                  </div>
                  <p className="mt-3 text-3xl font-semibold">{progressRows.length}</p>
                </div>

                <div className="rounded-2xl border border-border/70 bg-muted/30 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium">Active</p>
                    <Clock3 className="size-4 text-muted-foreground" />
                  </div>
                  <p className="mt-3 text-3xl font-semibold">{activeCount}</p>
                </div>

                <div className="rounded-2xl border border-border/70 bg-muted/30 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium">Completed</p>
                    <ArrowRight className="size-4 text-muted-foreground" />
                  </div>
                  <p className="mt-3 text-3xl font-semibold">{completedCount}</p>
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
        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Your lesson progress</h2>
            <p className="text-sm text-muted-foreground">
              Continue a lesson or review one you already completed.
            </p>
          </div>

          {progressRows.length === 0 ? (
            <Card className="border-dashed border-border/70 bg-card/80">
              <CardContent className="flex flex-col items-start gap-4 p-6">
                <p className="text-sm text-muted-foreground">
                  No lesson progress yet. Start lesson 1 or open the sandbox to begin.
                </p>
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
            <div className="grid gap-4 lg:grid-cols-2">
              {progressRows.map((progress) => {
                const lesson = getLessonById(String(progress.lessonId))
                const lessonTitle = lesson?.title ?? `Lesson ${progress.lessonId}`
                const totalSteps = lesson?.steps.length ?? 0
                const completedSteps =
                  progress.status === "completed" ? totalSteps : progress.currentStep
                const progressPercent =
                  totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0

                return (
                  <Card key={progress.id} className="border-border/70 bg-card/90 shadow-sm">
                    <CardHeader className="space-y-3">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <CardTitle className="text-lg">{lessonTitle}</CardTitle>
                          <CardDescription>{lesson?.summary}</CardDescription>
                        </div>
                        <Badge variant="outline" className="rounded-full uppercase tracking-[0.16em]">
                          {progress.status}
                        </Badge>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Steps</span>
                          <span className="font-medium">
                            {completedSteps}/{totalSteps}
                          </span>
                        </div>
                        <Progress value={progressPercent} />
                      </div>

                      <div className="flex items-center justify-between gap-4">
                        <p className="text-sm text-muted-foreground">
                          {progress.status === "completed"
                            ? "Completed workflow."
                            : `Next: ${lesson?.steps[progress.currentStep] ?? "Resume lesson"}`}
                        </p>

                        <Button asChild variant="outline">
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
