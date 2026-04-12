import React from "react"

interface SandboxMainLayoutProps {
    children: React.ReactNode
}

export default function SandboxMainLayout({ children }: SandboxMainLayoutProps) {
    return (
        <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-8 px-6 py-10">
            { children }
        </main>
    )
}