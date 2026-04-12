"use client"

import { UserButton, useUser } from "@clerk/nextjs"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/shadcn/card"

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

  return (
    <Card className="border-border/70 bg-background/90">
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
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
      </CardHeader>

      <CardContent className="space-y-3">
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
