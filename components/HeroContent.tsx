import { Button } from "@/components/ui/shadcn/button"
import {
  AnimatedSpan,
  Terminal,
  TypingAnimation,
} from "@/components/ui/shadcn/terminal"

export function HeroContent() {
  return (
    <main className="bg-background">
      <div className="mx-auto grid min-h-[calc(100vh-80px)] w-full max-w-6xl gap-10 px-6 py-20 md:grid-cols-10 md:items-center">
        <section className="flex flex-col gap-8 md:col-span-6">
          <div className="max-w-2xl">
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">
              Beginner-friendly Git learning
            </p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
              A cleaner header for the landing page, using only your shadcn setup.
            </h1>
            <p className="mt-4 text-lg leading-8 text-muted-foreground">
              The navigation now gives you a clear brand anchor, a useful learning
              dropdown, and the auth calls to action you actually need.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button>Start learning</Button>
            <Button variant="outline">See how it works</Button>
          </div>
        </section>

        <section className="md:col-span-4">
          <Terminal className="min-h-80 max-w-none">
            <TypingAnimation className="text-muted-foreground">
              $ git clone &quot;https://github.com/you/i-git-it.git&quot;
            </TypingAnimation>

            <AnimatedSpan className="text-green-600">
              Cloning into igitit...
            </AnimatedSpan>

            <TypingAnimation className="text-muted-foreground">
              $ git checkout -b learn-branching
            </TypingAnimation>

            <AnimatedSpan className="text-blue-600">
              Switched to a new branch &apos;learn-branching&apos;
            </AnimatedSpan>

            <TypingAnimation className="text-muted-foreground">
              $ git commit -m &quot;finish first lesson&quot;
            </TypingAnimation>

            <AnimatedSpan className="text-foreground">
              [learn-branching 1a2b3c4] finish first lesson
            </AnimatedSpan>
          </Terminal>
        </section>
      </div>
    </main>
  )
}
