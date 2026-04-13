"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { Search, SlidersHorizontal } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/shadcn/card"

type Difficulty = "easy" | "medium" | "hard"
type Status = "not_started" | "in_progress" | "completed"
type DifficultyFilter = "all" | Difficulty | "capstone"
type StatusFilter = "all" | Status

export interface LearningCatalogItem {
  id: string
  title: string
  goal: string
  href: string
  difficulty: Difficulty
  difficultyLabel: string
  isCapstone: boolean
  status: Status
  progressCopy: string
  completedStepCount: number
  totalSteps: number
  progressPercent: number
}

interface LearningCatalogProps {
  items: LearningCatalogItem[]
}

function getDifficultyBadgeClass(difficulty: Difficulty) {
  switch (difficulty) {
    case "easy":
      return "rounded-full bg-emerald-100 text-emerald-800 hover:bg-emerald-100"
    case "medium":
      return "rounded-full bg-amber-100 text-amber-800 hover:bg-amber-100"
    case "hard":
      return "rounded-full bg-rose-100 text-rose-800 hover:bg-rose-100"
    default:
      return "rounded-full"
  }
}

function getActionLabel(status: Status) {
  if (status === "completed") return "Review"
  if (status === "in_progress") return "Continue"
  return "Start"
}

export function LearningCatalog({ items }: LearningCatalogProps) {
  const [query, setQuery] = useState("")
  const [showFilters, setShowFilters] = useState(false)
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>("all")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")

  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    return items.filter((item) => {
      const matchesQuery =
        normalizedQuery.length === 0 ||
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.goal.toLowerCase().includes(normalizedQuery)

      const matchesDifficulty =
        difficultyFilter === "all"
          ? true
          : difficultyFilter === "capstone"
            ? item.isCapstone
            : item.difficulty === difficultyFilter

      const matchesStatus =
        statusFilter === "all" ? true : item.status === statusFilter

      return matchesQuery && matchesDifficulty && matchesStatus
    })
  }, [difficultyFilter, items, query, statusFilter])

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
            placeholder="Search lessons"
            className="h-11 rounded-full border-border/70 bg-background pl-10"
          />
        </div>

        <Button
          type="button"
          variant="outline"
          className="h-11 rounded-full border-border/70 px-5"
          onClick={() => setShowFilters((current) => !current)}
        >
          <SlidersHorizontal className="size-4" />
          Filters
        </Button>
      </div>

      {showFilters ? (
        <Card className="border-border/70 bg-muted/20 shadow-none">
          <CardContent className="grid gap-5 p-5 md:grid-cols-2">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Difficulty
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  ["all", "All"],
                  ["easy", "Easy"],
                  ["medium", "Medium"],
                  ["hard", "Hard"],
                  ["capstone", "Capstone"],
                ].map(([value, label]) => (
                  <Button
                    key={value}
                    type="button"
                    variant={difficultyFilter === value ? "default" : "outline"}
                    size="sm"
                    className="rounded-full"
                    onClick={() => setDifficultyFilter(value as DifficultyFilter)}
                  >
                    {label}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Status
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  ["all", "All"],
                  ["not_started", "Not started"],
                  ["in_progress", "In progress"],
                  ["completed", "Completed"],
                ].map(([value, label]) => (
                  <Button
                    key={value}
                    type="button"
                    variant={statusFilter === value ? "default" : "outline"}
                    size="sm"
                    className="rounded-full"
                    onClick={() => setStatusFilter(value as StatusFilter)}
                  >
                    {label}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {filteredItems.length === 0 ? (
        <Card className="border-border/70 bg-card/90 shadow-sm">
          <CardContent className="p-6">
            <p className="text-lg font-medium">No matching lessons</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Change the search query or clear the filters to see more lessons.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
          {filteredItems.map((item) => (
            <Card key={item.id} className="border-border/70 bg-card/90 shadow-sm">
              <CardHeader className="space-y-3">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <CardTitle className="text-lg">{item.title}</CardTitle>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant="secondary"
                      className={getDifficultyBadgeClass(item.difficulty)}
                    >
                      {item.difficultyLabel}
                    </Badge>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">{item.goal}</p>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Step progress</span>
                    <span className="font-medium">
                      {item.completedStepCount}/{item.totalSteps}
                    </span>
                  </div>
                  <Progress value={item.progressPercent} />
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div className="text-sm text-muted-foreground">{item.progressCopy}</div>

                  <Button asChild variant="outline">
                    <Link href={item.href}>{getActionLabel(item.status)}</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
