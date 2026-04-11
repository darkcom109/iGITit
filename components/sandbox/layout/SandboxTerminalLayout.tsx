import React from "react";

interface SandboxTerminalLayoutProps {
    children: React.ReactNode
}

export default function SandboxTerminalLayout({ children }: SandboxTerminalLayoutProps) {
    return (
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            { children }
        </div>
    )
}