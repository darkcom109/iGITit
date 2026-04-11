"use client"

import { SiteHeader } from "@/components/SiteHeader"
import { useUser } from "@clerk/nextjs"

export default function SandboxLayout({
    children
}: {
    children: React.ReactNode
}) {

    const { isSignedIn } = useUser()

    return (
        <>
            <SiteHeader isAuthenticated={isSignedIn}/>
            {children}
        </>
    )
}
