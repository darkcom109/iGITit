import { notFound } from "next/navigation"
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

    return (
        <>
            <SiteHeader isAuthenticated={true}/>
            <DisplayLessonStep lesson={lesson}/>
        </>
    )
}