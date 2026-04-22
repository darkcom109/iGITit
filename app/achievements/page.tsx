import { asc, eq } from "drizzle-orm"
import { Award, Sparkles, Target, Trophy } from "lucide-react"

import { buildAchievements, getAchievementToneClass } from "@/app/lib/achievement"
import { lessons } from "@/app/lib/lesson"
import { SiteHeader } from "@/components/SiteHeader"
import { Badge } from "@/components/ui/badge"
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

export default async function AchievementsPage() {
  const dbUser = await getOrCreateUser()
  const progressRows = await db
    .select()
    .from(lessonProgress)
    .where(eq(lessonProgress.userId, dbUser.id))
    .orderBy(asc(lessonProgress.lessonId))

  const completedLessonIds = new Set(
    progressRows
      .filter((progress) => progress.status === "completed")
      .map((progress) => String(progress.lessonId))
  )

  const achievements = buildAchievements(completedLessonIds)
  const unlockedCount = achievements.filter((achievement) => achievement.unlocked).length
  const completionPercent =
    achievements.length > 0 ? Math.round((unlockedCount / achievements.length) * 100) : 0
  const lessonCompletionPercent =
    lessons.length > 0 ? Math.round((completedLessonIds.size / lessons.length) * 100) : 0

  return (
    <>
      <SiteHeader isAuthenticated={true} />

      <main className="mx-auto w-full max-w-6xl px-6 py-10">
        <div className="space-y-8">
          <section className="grid gap-6 lg:items-start">
            <Card className="rounded-[2rem] border-border/70 bg-card/90 shadow-none ring-1 ring-primary/10">
              <CardHeader className="space-y-4">
                <Badge
                  variant="secondary"
                  className="w-fit rounded-full px-3 py-1 text-[11px] uppercase tracking-[0.18em]"
                >
                  Achievements
                </Badge>
                <div className="space-y-2">
                  <CardTitle className="text-3xl tracking-tight">
                    Earn milestones as you complete the track
                  </CardTitle>
                  <CardDescription className="max-w-2xl text-sm leading-7 text-muted-foreground">
                    These are unlocked from real lesson completion, not placeholder badges.
                    Finish lessons, cover harder workflows, and push through the full track to
                    unlock the higher milestones.
                  </CardDescription>
                </div>
              </CardHeader>
            </Card>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Card className="rounded-[1.75rem] border-border/70 bg-card/90 shadow-sm">
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="flex size-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                    <Award className="size-5" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Unlocked</p>
                    <p className="text-2xl font-semibold">{unlockedCount}/{achievements.length}</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-[1.75rem] border-border/70 bg-card/90 shadow-sm">
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="flex size-11 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
                    <Target className="size-5" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Lessons complete</p>
                    <p className="text-2xl font-semibold">{completedLessonIds.size}/{lessons.length}</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-[1.75rem] border-border/70 bg-card/90 shadow-sm sm:col-span-2 lg:col-span-1">
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="flex size-11 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
                    <Sparkles className="size-5" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Track mastery</p>
                    <p className="text-2xl font-semibold">{lessonCompletionPercent}%</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>

          <Card className="rounded-[1.75rem] border-border/70 bg-card/90 shadow-sm">
            <CardHeader className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex size-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                  <Trophy className="size-5" />
                </div>
                <div>
                  <CardTitle className="text-xl">Achievement progress</CardTitle>
                  <CardDescription>
                    {unlockedCount} unlocked, {achievements.length - unlockedCount} still to earn.
                  </CardDescription>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>Unlocked achievements</span>
                  <span className="font-medium text-foreground">{completionPercent}%</span>
                </div>
                <Progress value={completionPercent} className="h-2.5 rounded-full" />
              </div>
            </CardHeader>
          </Card>

          <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {achievements.map((achievement) => {
              const progress = achievement.target > 0
                ? Math.min(100, Math.round((achievement.current / achievement.target) * 100))
                : 0

              return (
                <Card
                  key={achievement.id}
                  className="h-full rounded-[1.75rem] border-border/70 bg-card/95 shadow-sm ring-1 ring-primary/10"
                >
                  <CardHeader className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-2">
                        <CardTitle className="text-lg leading-tight">
                          {achievement.title}
                        </CardTitle>
                        <CardDescription className="text-sm leading-6">
                          {achievement.description}
                        </CardDescription>
                      </div>
                      <Badge
                        variant="secondary"
                        className={getAchievementToneClass(achievement.tone, achievement.unlocked)}
                      >
                        {achievement.unlocked ? "Unlocked" : "Locked"}
                      </Badge>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span>Progress</span>
                        <span className="font-medium text-foreground">
                          {Math.min(achievement.current, achievement.target)}/{achievement.target}
                        </span>
                      </div>
                      <Progress value={progress} className="h-2.5 rounded-full" />
                    </div>

                  </CardContent>
                </Card>
              )
            })}
          </section>
        </div>
      </main>
    </>
  )
}
