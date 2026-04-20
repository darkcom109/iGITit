"use client"

import { SiteHeader } from "@/components/SiteHeader"
import { useUser } from "@clerk/nextjs"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { isSignedIn } = useUser()

  return (
    <>
      <SiteHeader isAuthenticated={isSignedIn} />
      <div className="min-h-[calc(100vh-4.5rem)] bg-[linear-gradient(180deg,#fafbff_0%,#f4f7ff_55%,#f8fafc_100%)]">
        <div className="mx-auto flex w-full max-w-7xl justify-center px-6 py-8 md:px-8 md:py-10">
          <div className="w-full">{children}</div>
        </div>
      </div>
    </>
  )
}
