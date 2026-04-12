import { NextResponse } from "next/server"

import { db } from "@/db"
import { getOrCreateUser } from "@/db/get-or-create-user"
import { lessonProgress } from "@/db/schema"

export async function POST(request: Request) {
  try {
    const body = await request.json() as {
      lessonId?: number
      currentStep?: number
      status?: string
    }

    const lessonId = body.lessonId
    const currentStep = body.currentStep
    const status = body.status

    if (!Number.isInteger(lessonId) || !Number.isInteger(currentStep)) {
      return NextResponse.json(
        { message: "lessonId and currentStep must be integers." },
        { status: 400 }
      )
    }

    if (status !== "not_started" && status !== "in_progress" && status !== "completed") {
      return NextResponse.json(
        { message: "Invalid lesson status." },
        { status: 400 }
      )
    }

    const safeLessonId = lessonId as number
    const safeCurrentStep = currentStep as number
    const safeStatus = status as "not_started" | "in_progress" | "completed"

    const user = await getOrCreateUser()

    const [progress] = await db
      .insert(lessonProgress)
      .values({
        userId: user.id,
        lessonId: safeLessonId,
        currentStep: safeCurrentStep,
        status: safeStatus,
        completedAt: safeStatus === "completed" ? new Date() : null,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [lessonProgress.userId, lessonProgress.lessonId],
        set: {
          currentStep: safeCurrentStep,
          status: safeStatus,
          completedAt: safeStatus === "completed" ? new Date() : null,
          updatedAt: new Date(),
        },
      })
      .returning()

    return NextResponse.json({ progress })
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Failed to save lesson progress.",
      },
      { status: 500 }
    )
  }
}
