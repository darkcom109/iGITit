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
            <div className="ms-auto me-auto">
              {children}
            </div>
        </main>
      </>
    )
}
