"use client"

import { SiteHeader } from "@/components/SiteHeader"
import { useUser } from "@clerk/nextjs"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/shadcn/card"

export default function AuthLayout({
    children
}: {
    children: React.ReactNode
}) {

    const { isSignedIn } = useUser()

    return (
      <>
        <SiteHeader isAuthenticated={isSignedIn}/>
        <main className="mx-auto flex min-h-[calc(100vh-72px)] w-full max-w-6xl items-center px-6 py-10">
          <div className="grid w-full gap-8 lg:grid-cols-[1fr_420px] lg:items-center">
            <Card className="hidden border-border/70 bg-card/85 shadow-sm lg:block">
              <CardHeader className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary" className="rounded-full px-3 py-1">
                    Guided lessons
                  </Badge>
                  <Badge variant="outline" className="rounded-full px-3 py-1">
                    Real command flow
                  </Badge>
                </div>
                <CardTitle className="text-3xl tracking-tight">
                  Build Git fluency by doing the work.
                </CardTitle>
                <CardDescription className="max-w-xl text-base leading-7">
                  Sign in to save lesson progress, resume where you left off, and move through Git workflows in a structured way.
                </CardDescription>
              </CardHeader>

              <CardContent className="grid gap-4 md:grid-cols-3">
                <div className="rounded-2xl border border-border/70 bg-muted/30 p-4">
                  <p className="text-sm font-medium">Stateful lessons</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Resume from your saved lesson step.
                  </p>
                </div>
                <div className="rounded-2xl border border-border/70 bg-muted/30 p-4">
                  <p className="text-sm font-medium">Interactive terminal</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Practice commands inside guided lessons without touching a real repo.
                  </p>
                </div>
                <div className="rounded-2xl border border-border/70 bg-muted/30 p-4">
                  <p className="text-sm font-medium">Progress tracking</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    See what you started and what you completed.
                  </p>
                </div>
              </CardContent>
            </Card>

            <div className="mx-auto w-full max-w-md rounded-3xl border border-border/70 bg-card/90 p-4 shadow-sm sm:p-6">
              {children}
            </div>
          </div>
        </main>
      </>
    )
}
