import { getLessonDifficulty, lessons } from "@/app/lib/lesson"

export interface Achievement {
  id: string
  title: string
  description: string
  current: number
  target: number
  unlocked: boolean
  tone: "emerald" | "amber" | "rose" | "sky" | "violet"
}

function countMatchingLessons(
  completedLessonIds: Set<string>,
  predicate: (lesson: (typeof lessons)[number]) => boolean
) {
  return lessons.filter((lesson) => completedLessonIds.has(lesson.id) && predicate(lesson)).length
}

export function buildAchievements(completedLessonIds: Set<string>) {
  const completedCount = completedLessonIds.size
  const easyCompleted = countMatchingLessons(
    completedLessonIds,
    (lesson) => getLessonDifficulty(lesson.id) === "easy"
  )
  const mediumCompleted = countMatchingLessons(
    completedLessonIds,
    (lesson) => getLessonDifficulty(lesson.id) === "medium"
  )
  const hardCompleted = countMatchingLessons(
    completedLessonIds,
    (lesson) => getLessonDifficulty(lesson.id) === "hard"
  )
  const branchWorkflowCompleted = countMatchingLessons(completedLessonIds, (lesson) =>
    lesson.commands.some(
      (command) =>
        command.includes("checkout -b") ||
        command.includes("switch -c") ||
        command.includes("git branch -m") ||
        command.includes("git branch -d") ||
        command.includes("git merge ")
    )
  )
  const remoteWorkflowCompleted = countMatchingLessons(completedLessonIds, (lesson) =>
    lesson.commands.some(
      (command) =>
        command.includes("git push ") ||
        command.includes("git pull ") ||
        command.includes("git fetch ") ||
        command.includes("git remote -v")
    )
  )
  const stashWorkflowCompleted = countMatchingLessons(completedLessonIds, (lesson) =>
    lesson.commands.some((command) => command.includes("git stash"))
  )

  const achievements: Achievement[] = [
    {
      id: "first-win",
      title: "First Win",
      description: "Complete your first lesson from start to finish.",
      current: completedCount,
      target: 1,
      unlocked: completedCount >= 1,
      tone: "emerald",
    },
    {
      id: "easy-run",
      title: "Easy Run",
      description: "Complete 5 easy lessons.",
      current: easyCompleted,
      target: 5,
      unlocked: easyCompleted >= 5,
      tone: "emerald",
    },
    {
      id: "medium-momentum",
      title: "Medium Momentum",
      description: "Complete 3 medium lessons.",
      current: mediumCompleted,
      target: 3,
      unlocked: mediumCompleted >= 3,
      tone: "amber",
    },
    {
      id: "hard-earned",
      title: "Hard Earned",
      description: "Complete 2 hard lessons.",
      current: hardCompleted,
      target: 2,
      unlocked: hardCompleted >= 2,
      tone: "rose",
    },
    {
      id: "branch-builder",
      title: "Branch Builder",
      description: "Complete 4 lessons that focus on branches and merges.",
      current: branchWorkflowCompleted,
      target: 4,
      unlocked: branchWorkflowCompleted >= 4,
      tone: "sky",
    },
    {
      id: "remote-ready",
      title: "Remote Ready",
      description: "Complete 4 lessons that involve remotes, pulling, fetching, or pushing.",
      current: remoteWorkflowCompleted,
      target: 4,
      unlocked: remoteWorkflowCompleted >= 4,
      tone: "violet",
    },
    {
      id: "stash-saver",
      title: "Stash Saver",
      description: "Finish both stash lessons so you can pause and resume work safely.",
      current: stashWorkflowCompleted,
      target: 2,
      unlocked: stashWorkflowCompleted >= 2,
      tone: "amber",
    },
    {
      id: "halfway-there",
      title: "Halfway There",
      description: "Complete 50% of the lesson track.",
      current: completedCount,
      target: Math.ceil(lessons.length / 2),
      unlocked: completedCount >= Math.ceil(lessons.length / 2),
      tone: "sky",
    },
    {
      id: "igitit-master",
      title: "iGITit Master",
      description: "Complete every lesson in the track.",
      current: completedCount,
      target: lessons.length,
      unlocked: completedCount >= lessons.length,
      tone: "rose",
    },
  ]

  return achievements
}

export function getAchievementToneClass(tone: Achievement["tone"], unlocked: boolean) {
  if (!unlocked) {
    return "border-border/70 bg-muted/40 text-muted-foreground"
  }

  switch (tone) {
    case "emerald":
      return "border-emerald-200 bg-emerald-100 text-emerald-800"
    case "amber":
      return "border-amber-200 bg-amber-100 text-amber-800"
    case "rose":
      return "border-rose-200 bg-rose-100 text-rose-800"
    case "sky":
      return "border-sky-200 bg-sky-100 text-sky-800"
    case "violet":
      return "border-violet-200 bg-violet-100 text-violet-800"
    default:
      return "border-border/70 bg-muted/40 text-muted-foreground"
  }
}
