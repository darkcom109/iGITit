import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  AnimatedSpan,
  Terminal,
  TypingAnimation,
} from "@/components/ui/shadcn/terminal"

interface HeroContentProps {
  isAuthenticated: boolean | undefined
}

export function HeroContent({ isAuthenticated }: HeroContentProps) {
  return (
    <main className="relative overflow-hidden">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-14 px-6 py-12 md:py-16">
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-[3fr_2fr] lg:items-center">
          <div className="space-y-8">
            <div className="flex flex-wrap items-center gap-3">
              <Badge
                variant="secondary"
                className="rounded-full px-3 py-1 text-xs uppercase tracking-[0.18em]"
              >
                Practical Git learning
              </Badge>
              <Badge
                variant="outline"
                className="rounded-full px-3 py-1 text-xs uppercase tracking-[0.18em]"
              >
                Interactive terminal
              </Badge>
            </div>

            <div className="space-y-5">
              <h1 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl md:text-6xl">
                Learn Git workflows by running commands yourself.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-muted-foreground">
                iGITit turns Git into hands-on practice. Start with guided
                workflows, build muscle memory, and explore repo state instead of
                memorizing isolated commands.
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
          </div>

          <div className="overflow-hidden rounded-[2rem] border border-slate-800/90 bg-slate-950 text-slate-100 shadow-2xl shadow-slate-900/20 ring-1 ring-white/5">
            <div className="border-b border-slate-800/90 bg-slate-900/80 px-6 py-5">
              <div className="flex items-center gap-2">
                <span className="size-3 rounded-full bg-rose-500" />
                <span className="size-3 rounded-full bg-amber-400" />
                <span className="size-3 rounded-full bg-emerald-500" />
                <p className="ml-3 text-sm font-medium text-slate-200">
                  Practice terminal
                </p>
              </div>
              <p className="mt-3 text-sm text-slate-400">
                Learn the sequence by actually running it.
              </p>
            </div>

            <Terminal
              showHeader={false}
              className="min-h-[16rem] max-w-none rounded-none border-none bg-[#020617] font-mono text-sm leading-8 shadow-none"
            >
              <TypingAnimation className="text-white">$ git status</TypingAnimation>

              <AnimatedSpan className="text-emerald-400">
                On branch main
              </AnimatedSpan>

              <AnimatedSpan className="text-slate-400">
                modified: README.md
              </AnimatedSpan>

              <TypingAnimation className="mt-2 text-white">
                $ git checkout -b feature/navbar
              </TypingAnimation>

              <AnimatedSpan className="text-sky-400">
                Switched to a new branch &apos;feature/navbar&apos;
              </AnimatedSpan>

              <TypingAnimation className="mt-2 text-white">
                $ git commit -m &quot;add navbar&quot;
              </TypingAnimation>

              <AnimatedSpan className="text-amber-400">
                [feature/navbar 1a2b3c4] add navbar
              </AnimatedSpan>
            </Terminal>
          </div>
        </section>
      </div>
    </main>
  )
}
