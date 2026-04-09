export interface Lesson {
  id: string
  slug: string
  title: string
  scenario: string
  steps: string[]
  commands: string[]
}

export const lessons: Lesson[] = [
  {
    id: "1",
    slug: "branch-commit-push",
    title: "Create a branch, commit and push",
    scenario:
      "You have been asked to start work on a small feature without using main.",
    steps: [
      "Create a new branch",
      "Stage your changes",
      "Commit with a useful message",
      "Push the branch to remote origin",
    ],
    commands: [
      "git checkout -b feature/navbar",
      "git add .",
      'git commit -m "add navbar"',
      "git push origin feature/navbar",
    ],
  },
]

export function getLessonById(id: string) {
  return lessons.find((lesson) => lesson.id === id)
}
