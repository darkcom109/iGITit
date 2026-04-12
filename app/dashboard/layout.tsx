"use client"

import { SiteHeader } from "@/components/SiteHeader"
import { useUser } from "@clerk/nextjs"

export default function DashboardLayout({
    children
}: {
    children: React.ReactNode
}) {

    const { isSignedIn } = useUser()

    return (
        <>
            <SiteHeader isAuthenticated={isSignedIn}/>
            <div className="flex w-full justify-center p-6 md:p-10">
                <div className="w-full max-w-6xl">
                    {children}
                </div>
            </div>
        </>
    )
}
