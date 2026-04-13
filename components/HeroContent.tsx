import Link from "next/link"
import { BookOpen, GitBranch, TerminalSquare, Trophy } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/shadcn/card"
import {
  AnimatedSpan,
  Terminal,
  TypingAnimation,
} from "@/components/ui/shadcn/terminal"

interface HeroContentProps {
  isAuthenticated: boolean | undefined
}

const highlights = [
  {
    title: "Guided lessons",
    description: "Step-by-step Git workflows with stateful progress tracking.",
    icon: BookOpen,
  },
  {
    title: "Interactive terminal",
    description: "Run realistic Git commands inside guided lessons before you touch real repos.",
    icon: TerminalSquare,
  },
  {
    title: "Workflow fluency",
    description: "Repeat branch, status, add, commit, and push until the sequence becomes automatic.",
    icon: GitBranch,
  },
]

export function HeroContent({ isAuthenticated }: HeroContentProps) {
  return (
    <main className="relative overflow-hidden">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-14 px-6 py-12 md:py-16">
        <section className="grid gap-8 xl:grid-cols-[1.1fr_0.9fr] xl:items-center">
          <div className="space-y-8">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="secondary" className="rounded-full px-3 py-1 text-xs uppercase tracking-[0.18em]">
                Practical Git learning
              </Badge>
              <Badge variant="outline" className="rounded-full px-3 py-1 text-xs uppercase tracking-[0.18em]">
                Interactive terminal
              </Badge>
            </div>

            <div className="space-y-5">
              <h1 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl md:text-6xl">
                Learn Git workflows by running commands yourself.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-muted-foreground">
                iGITit turns Git into hands-on practice. Start with guided workflows, build muscle memory, and explore repo state instead of memorizing isolated commands.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href={isAuthenticated ? "/dashboard" : "/signup"}>
                  {isAuthenticated ? "Open dashboard" : "Start learning"}
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href={isAuthenticated ? "/learning" : "/login"}>
                  {isAuthenticated ? "Browse lessons" : "Log in"}
                </Link>
              </Button>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <Card className="border-border/70 bg-card/80 shadow-sm ring-1 ring-primary/5">
                <CardContent className="p-5">
                  <p className="text-sm text-muted-foreground">Lessons</p>
                  <p className="mt-2 text-3xl font-semibold">10</p>
                </CardContent>
              </Card>
              <Card className="border-border/70 bg-card/80 shadow-sm ring-1 ring-primary/5">
                <CardContent className="p-5">
                  <p className="text-sm text-muted-foreground">Core commands</p>
                  <p className="mt-2 text-3xl font-semibold">9+</p>
                </CardContent>
              </Card>
              <Card className="border-border/70 bg-card/80 shadow-sm ring-1 ring-primary/5">
                <CardContent className="p-5">
                  <p className="text-sm text-muted-foreground">Mode</p>
                  <p className="mt-2 flex items-center gap-2 text-lg font-semibold">
                    <Trophy className="size-4 text-amber-500" />
                    Hands-on
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>

          <Card className="overflow-hidden rounded-[2rem] border border-slate-800/90 bg-slate-950 text-slate-100 shadow-2xl shadow-slate-900/20 ring-1 ring-white/5">
            <CardHeader className="border-b border-slate-800 bg-slate-900/80 px-6 py-5">
              <div className="flex items-center gap-2">
                <span className="size-3 rounded-full bg-rose-500" />
                <span className="size-3 rounded-full bg-amber-400" />
                <span className="size-3 rounded-full bg-emerald-500" />
                <CardTitle className="ml-3 text-sm font-medium text-slate-200">
                  Practice terminal
                </CardTitle>
              </div>
              <CardDescription className="text-slate-400">
                Learn the sequence by actually running it.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Terminal className="min-h-96 max-w-none rounded-none border-none bg-transparent shadow-none">
                <TypingAnimation className="text-white">
                  $ git status
                </TypingAnimation>

                <AnimatedSpan className="text-emerald-400">
                  On branch main
                </AnimatedSpan>

                <AnimatedSpan className="text-slate-400">
                  modified: README.md
                </AnimatedSpan>

                <TypingAnimation className="text-white">
                  $ git checkout -b feature/navbar
                </TypingAnimation>

                <AnimatedSpan className="text-sky-400">
                  Switched to a new branch &apos;feature/navbar&apos;
                </AnimatedSpan>

                <TypingAnimation className="text-white">
                  $ git commit -m &quot;add navbar&quot;
                </TypingAnimation>

                <AnimatedSpan className="text-amber-400">
                  [feature/navbar 1a2b3c4] add navbar
                </AnimatedSpan>
              </Terminal>
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          {highlights.map((highlight) => {
            const Icon = highlight.icon

            return (
              <Card key={highlight.title} className="border-border/70 bg-card/85 shadow-sm">
                <CardHeader className="space-y-3">
                  <div className="inline-flex size-11 items-center justify-center rounded-2xl border border-border/70 bg-muted/40">
                    <Icon className="size-5 text-primary" />
                  </div>
                  <CardTitle className="text-xl">{highlight.title}</CardTitle>
                  <CardDescription className="leading-7">
                    {highlight.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            )
          })}
        </section>
      </div>
    </main>
  )
}
