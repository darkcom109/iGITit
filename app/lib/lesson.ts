export interface Lesson {
  id: string
  slug: string
  title: string
  summary: string
  scenario: string
  goal: string
  steps: string[]
  commands: string[]
}

export const lessons: Lesson[] = [
  {
    id: "1",
    slug: "branch-commit-push",
    title: "Create a branch, commit and push",
    summary: "Practice the most common Git workflow you will use on real teams.",
    scenario:
      "You have been asked to start work on a small feature without using main.",
    goal:
      "Create a feature branch, stage your work, commit it with a useful message, and push the branch to origin.",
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
