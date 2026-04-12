import { createClient } from "@/utils/supabase/server"
import { cookies } from "next/headers"

export default async function Page() {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)

  const { data: lessons, error } = await supabase
    .from("lessons")
    .select("*")

  if (error) {
    return <p>{error.message}</p>
  }

  return (
    <ul>
      {lessons?.map((lesson) => (
        <li key={lesson.id}>{lesson.title}</li>
      ))}
    </ul>
  )
}
