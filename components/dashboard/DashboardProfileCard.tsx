"use client"

import { UserButton, useUser } from "@clerk/nextjs"
import { ChevronRight, Sparkles } from "lucide-react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/shadcn/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"

interface DashboardProfileCardProps {
  fallbackUsername: string
}

export default function DashboardProfileCard({
  fallbackUsername,
}: DashboardProfileCardProps) {
  const { user } = useUser()

  const displayName =
    user?.fullName ??
    user?.username ??
    fallbackUsername

  const emailAddress = user?.primaryEmailAddress?.emailAddress
  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  return (
    <Card className="border-border/70 bg-card/95 shadow-none ring-1 ring-primary/10 rounded-[2rem] p-6">
      <CardHeader className="space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <CardTitle className="text-xl">Profile</CardTitle>
            <CardDescription>Your authenticated account details.</CardDescription>
          </div>
          <UserButton
            appearance={{
              elements: {
                userButtonAvatarBox: "size-11",
              },
            }}
          />
        </div>

        <div className="flex flex-col gap-4 rounded-[1.75rem] border border-border/70 bg-muted/40 p-4 sm:flex-row sm:items-center">
          <Avatar size="lg" className="ring-2 ring-background shadow-sm">
            <AvatarImage src={user?.imageUrl} alt={displayName} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>

          <div className="min-w-0 space-y-2">
            <p className="truncate text-lg font-semibold">{displayName}</p>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="gap-1 rounded-full px-3 py-1 text-xs uppercase tracking-[0.18em]">
                <Sparkles className="size-3" />
                Authenticated
              </Badge>
              <span className="rounded-full bg-background/80 px-3 py-1 text-xs font-medium text-muted-foreground">
                {emailAddress ? "Primary email connected" : "No email on file"}
              </span>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
            Name
          </p>
          <p className="mt-1 text-base font-medium">{displayName}</p>
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
            Email
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {emailAddress ?? "No primary email available"}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
