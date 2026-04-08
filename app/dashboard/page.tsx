"use client"

import { useUser, SignOutButton } from "@clerk/nextjs"

export default function DashboardPage() {
    const { isLoaded, isSignedIn, user} = useUser()

    return (
        <div>
            <h1>Hello {user?.firstName} </h1>
            <SignOutButton />
        </div>
    )
}