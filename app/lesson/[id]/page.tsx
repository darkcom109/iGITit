import { notFound } from "next/navigation"
import { getLessonById } from "@/app/lib/lesson"
import { SiteHeader } from "@/components/SiteHeader"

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
            <div>
                <h1>{lesson.title}</h1>
                <p>{lesson.scenario}</p>
                
                {lesson.steps.map((step, index) => {
                    return (
                        <p key={index}>{step}</p>
                    )
                })}
            </div>
        </>
    )
}