import Link from "next/link"
import { asc, eq } from "drizzle-orm"

import { lessons, getLessonById } from "@/app/lib/lesson"
import { DashboardProfileCard } from "@/components/dashboard"
import { Button } from "@/components/ui/shadcn/button"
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

    const completedLessons = progressRows.filter(
        (progress) => progress.status === "completed"
    ).length

    const inProgressLessons = progressRows.filter(
        (progress) => progress.status === "in_progress"
    ).length

    const activeProgress =
        progressRows.find((progress) => progress.status !== "completed") ?? null

    return (
        <div className="space-y-8">
            <section className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
                <Card className="overflow-hidden border-border/70 bg-[radial-gradient(circle_at_top_left,_rgba(34,197,94,0.14),_transparent_34%),linear-gradient(135deg,_rgba(15,23,42,1),_rgba(2,6,23,0.96))] text-slate-100 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.55)]">
                    <CardHeader className="space-y-3">
                        <CardTitle className="text-3xl tracking-tight">
                            {dbUser ? `Welcome back, ${dbUser.username}.` : "Dashboard"}
                        </CardTitle>
                        <CardDescription className="max-w-2xl text-sm leading-7 text-slate-300">
                            Track your Git lessons, resume where you left off, and jump into the sandbox when you want to experiment outside the guided flow.
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-6">
                        <div className="grid gap-3 sm:grid-cols-3">
                            <div className="rounded-2xl border border-slate-800/80 bg-slate-950/70 p-4">
                                <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
                                    Total lessons
                                </p>
                                <p className="mt-3 text-3xl font-semibold">{lessons.length}</p>
                            </div>

                            <div className="rounded-2xl border border-slate-800/80 bg-slate-950/70 p-4">
                                <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
                                    In progress
                                </p>
                                <p className="mt-3 text-3xl font-semibold">{inProgressLessons}</p>
                            </div>

                            <div className="rounded-2xl border border-slate-800/80 bg-slate-950/70 p-4">
                                <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
                                    Completed
                                </p>
                                <p className="mt-3 text-3xl font-semibold">{completedLessons}</p>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-3">
                            <Button asChild size="lg" className="bg-emerald-500 text-slate-950 hover:bg-emerald-400">
                                <Link href={activeProgress ? `/lesson/${activeProgress.lessonId}` : "/lesson/1"}>
                                    {activeProgress ? "Continue lesson" : "Start lesson 1"}
                                </Link>
                            </Button>

                            <Button asChild size="lg" variant="outline" className="border-slate-700 bg-transparent text-slate-100 hover:bg-slate-900 hover:text-white">
                                <Link href="/learning">Browse lessons</Link>
                            </Button>

                            <Button asChild size="lg" variant="outline" className="border-slate-700 bg-transparent text-slate-100 hover:bg-slate-900 hover:text-white">
                                <Link href="/sandbox">Open sandbox</Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {dbUser ? (
                    <DashboardProfileCard fallbackUsername={dbUser.username} />
                ) : (
                    <Card className="border-border/70">
                        <CardHeader>
                            <CardTitle>Profile</CardTitle>
                            <CardDescription>Dashboard data could not be loaded.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-red-600">{errorMessage}</p>
                        </CardContent>
                    </Card>
                )}
            </section>

            {dbUser && (
                <section className="space-y-4">
                    <div className="flex items-end justify-between gap-4">
                        <div>
                            <h2 className="text-2xl font-semibold tracking-tight">Your lesson progress</h2>
                            <p className="text-sm text-muted-foreground">
                                Resume guided Git workflows from where you left off.
                            </p>
                        </div>
                    </div>

                    {progressRows.length === 0 ? (
                        <Card className="border-dashed border-border/70 bg-muted/30">
                            <CardContent className="flex flex-col items-start gap-4 p-6">
                                <div>
                                    <p className="font-medium">No lesson progress yet.</p>
                                    <p className="text-sm text-muted-foreground">
                                        Start lesson 1 to begin tracking your workflow progress.
                                    </p>
                                </div>
                                <Button asChild>
                                    <Link href="/lesson/1">Start first lesson</Link>
                                </Button>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="grid gap-4 lg:grid-cols-2">
                            {progressRows.map((progress) => {
                                const lesson = getLessonById(String(progress.lessonId))
                                const lessonTitle = lesson?.title ?? `Lesson ${progress.lessonId}`
                                const totalSteps = lesson?.steps.length ?? 0
                                const completedStepCount =
                                    progress.status === "completed"
                                        ? totalSteps
                                        : progress.currentStep
                                const progressPercent =
                                    totalSteps > 0
                                        ? Math.round((completedStepCount / totalSteps) * 100)
                                        : 0

                                return (
                                    <Card
                                        key={progress.id}
                                        className="border-border/70 bg-background/90"
                                    >
                                        <CardHeader className="space-y-3">
                                            <div className="flex items-start justify-between gap-4">
                                                <div>
                                                    <CardTitle className="text-lg">{lessonTitle}</CardTitle>
                                                    <CardDescription>
                                                        {lesson?.summary ?? "Lesson progress"}
                                                    </CardDescription>
                                                </div>

                                                <span className="rounded-full border border-border/70 bg-muted px-3 py-1 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                                                    {progress.status}
                                                </span>
                                            </div>
                                        </CardHeader>

                                        <CardContent className="space-y-4">
                                            <div className="space-y-2">
                                                <div className="flex items-center justify-between text-sm">
                                                    <span className="text-muted-foreground">
                                                        Step progress
                                                    </span>
                                                    <span className="font-medium">
                                                        {completedStepCount}/{totalSteps}
                                                    </span>
                                                </div>
                                                <div className="h-2 overflow-hidden rounded-full bg-muted">
                                                    <div
                                                        className="h-full rounded-full bg-emerald-500 transition-[width]"
                                                        style={{ width: `${progressPercent}%` }}
                                                    />
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between gap-4">
                                                <p className="text-sm text-muted-foreground">
                                                    {progress.status === "completed"
                                                        ? "Completed workflow."
                                                        : `Next step: ${lesson?.steps[progress.currentStep] ?? "Resume lesson"}`}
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
