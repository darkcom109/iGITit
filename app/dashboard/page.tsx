"use client"

import { useUser, SignOutButton } from "@clerk/nextjs"

export default function DashboardPage() {
    const { isLoaded, isSignedIn, user} = useUser()

    return (
        <div>
            
        </div>
    )
}
