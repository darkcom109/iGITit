import "server-only"

import { and, eq } from "drizzle-orm"

import { db } from "@/db"
import { lessonProgress } from "@/db/schema"

export async function getOrCreateLessonProgress(userId: string, lessonId: number) {
  const [existingProgress] = await db
    .select()
    .from(lessonProgress)
    .where(
      and(
        eq(lessonProgress.userId, userId),
        eq(lessonProgress.lessonId, lessonId)
      )
    )
    .limit(1)

  if (existingProgress) {
    return existingProgress
  }

  const [newProgress] = await db
    .insert(lessonProgress)
    .values({
      userId,
      lessonId,
    })
    .returning()

  return newProgress
}
