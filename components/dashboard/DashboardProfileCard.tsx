"use client"

import { UserButton, useUser } from "@clerk/nextjs"
import { AtSign, Mail, ShieldCheck } from "lucide-react"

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
  const username = user?.username
  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  return (
    <Card className="h-full rounded-[2rem] border-border/70 bg-card/95 p-6 shadow-none ring-1 ring-primary/10">
      <CardHeader className="space-y-5 p-0">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <CardDescription className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Account
            </CardDescription>
            <CardTitle className="text-xl">Profile</CardTitle>
          </div>
          <UserButton
            appearance={{
              elements: {
                userButtonAvatarBox: "size-11",
              },
            }}
          />
        </div>

        <div className="flex flex-col gap-4 rounded-[1.75rem] border border-border/70 bg-muted/35 p-5 sm:flex-row sm:items-center">
          <Avatar size="lg" className="ring-2 ring-background shadow-sm">
            <AvatarImage src={user?.imageUrl} alt={displayName} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>

          <div className="min-w-0 space-y-3">
            <div className="space-y-1">
              <p className="truncate text-lg font-semibold">{displayName}</p>
              <p className="truncate text-sm text-muted-foreground">
                {emailAddress ?? "No primary email available"}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="secondary"
                className="gap-1 rounded-full px-3 py-1 text-xs uppercase tracking-[0.18em]"
              >
                <ShieldCheck className="size-3" />
                Authenticated
              </Badge>
              {username ? (
                <span className="rounded-full bg-background/80 px-3 py-1 text-xs font-medium text-muted-foreground">
                  @{username}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="mt-5 space-y-3 p-0">
        <div className="rounded-[1.5rem] border border-border/70 bg-background/80 p-4">
          <div className="flex items-start gap-3">
            <div className="rounded-full bg-muted p-2 text-muted-foreground">
              <Mail className="size-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Primary email
              </p>
              <p className="mt-1 break-all text-sm font-medium text-foreground">
                {emailAddress ?? "No primary email available"}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-[1.5rem] border border-border/70 bg-background/80 p-4">
          <div className="flex items-start gap-3">
            <div className="rounded-full bg-muted p-2 text-muted-foreground">
              <AtSign className="size-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Username
              </p>
              <p className="mt-1 text-sm font-medium text-foreground">
                {username ? `@${username}` : fallbackUsername}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
