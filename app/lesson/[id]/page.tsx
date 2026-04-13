import { notFound } from "next/navigation"

import { getOrCreateLessonProgress } from "@/db/get-or-create-lesson-progress"
import { getOrCreateUser } from "@/db/get-or-create-user"
import { getLessonById } from "@/app/lib/lesson"
import { SiteHeader } from "@/components/SiteHeader"
import DisplayLessonStep from "@/components/DisplayLessonStep"

interface LessonPageProps {
    params: Promise<{id: string}>
}

export default async function LessonPage({ params }: LessonPageProps) {
    const { id } = await params
    const lesson = getLessonById(id)

    if (!lesson) {
        notFound()
    }

    const dbUser = await getOrCreateUser()
    const progress = await getOrCreateLessonProgress(dbUser.id, Number(lesson.id))

    return (
        <>
            <SiteHeader isAuthenticated={true}/>
            <DisplayLessonStep
              lesson={lesson}
              initialStep={progress.currentStep}
              initialStatus={progress.status as "not_started" | "in_progress" | "completed"}
            />
        </>
    )
}
