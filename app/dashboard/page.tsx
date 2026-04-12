import Link from "next/link"
import { asc, eq } from "drizzle-orm"

import { db } from "@/db"
import { getOrCreateUser } from "@/db/get-or-create-user"
import { lessonProgress } from "@/db/schema"
import { getLessonById } from "@/app/lib/lesson"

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

    return (
        <div className="space-y-4">
            <div>
                <h1 className="text-2xl font-semibold">Dashboard</h1>
                {dbUser ? (
                    <p className="text-sm text-muted-foreground">
                        Local user synced for{" "}
                        <span className="font-medium text-foreground">{dbUser.username}</span>.
                    </p>
                ) : (
                    <p className="text-sm text-red-600">{errorMessage}</p>
                )}
            </div>

            {dbUser && (
                <>
                    <div className="flex flex-col gap-2">
                        <Link href="/lesson/1">Go to Lesson 1</Link>
                        <Link href="/sandbox">Go to Sandbox</Link>
                    </div>

                    <section className="space-y-3">
                        <h2 className="text-lg font-semibold">Your lesson progress</h2>

                        {progressRows.length === 0 ? (
                            <p className="text-sm text-muted-foreground">
                                No lesson progress yet.
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {progressRows.map((progress) => {
                                    const lesson = getLessonById(String(progress.lessonId))
                                    const lessonTitle = lesson?.title ?? `Lesson ${progress.lessonId}`
                                    const totalSteps = lesson?.steps.length ?? 0
                                    const currentStepLabel =
                                        progress.status === "completed"
                                            ? `${totalSteps}/${totalSteps}`
                                            : `${progress.currentStep}/${totalSteps}`

                                    return (
                                        <div
                                            key={progress.id}
                                            className="rounded-xl border border-border/70 bg-muted/40 p-4"
                                        >
                                            <div className="flex items-start justify-between gap-4">
                                                <div>
                                                    <p className="font-medium">{lessonTitle}</p>
                                                    <p className="text-sm text-muted-foreground">
                                                        Status: {progress.status}
                                                    </p>
                                                    <p className="text-sm text-muted-foreground">
                                                        Step progress: {currentStepLabel}
                                                    </p>
                                                </div>

                                                <Link
                                                    href={`/lesson/${progress.lessonId}`}
                                                    className="text-sm font-medium underline underline-offset-4"
                                                >
                                                    {progress.status === "completed" ? "Review" : "Continue"}
                                                </Link>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </section>
                </>
            )}
        </div>
    )
}
