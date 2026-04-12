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
    <Card className="border-border/70 bg-background/90 shadow-sm">
      <CardHeader className="space-y-5">
        <div className="flex items-start justify-between gap-4">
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

        <div className="flex items-center gap-4 rounded-2xl border border-border/70 bg-muted/35 p-4">
          <Avatar size="lg" className="ring-2 ring-background shadow-sm">
            <AvatarImage src={user?.imageUrl} alt={displayName} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>

          <div className="min-w-0 space-y-2">
            <p className="truncate text-base font-medium">{displayName}</p>
            <Badge variant="secondary" className="gap-1 rounded-full">
              <Sparkles className="size-3" />
              Authenticated
            </Badge>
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

        <div className="rounded-2xl border border-border/70 bg-muted/25 p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">Manage account</p>
              <p className="text-sm text-muted-foreground">
                Open Clerk account settings from the profile menu.
              </p>
            </div>
            <ChevronRight className="size-4 text-muted-foreground" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
