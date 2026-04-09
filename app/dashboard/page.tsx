"use client"

import Link from "next/link"
import { useState, useEffect } from "react"
import GitSandbox from "@/components/GitSandbox"

export default function DashboardPage() {
    const [message, setMessage] = useState("Loading...")

    useEffect(() => {
        async function loadMessage() {
            try {
                const response = await fetch("/api/hello")
                const data = await response.json()
                setMessage(data.message)
            }
            catch(error) {
                console.log(error)
            }
        }

        loadMessage()
    }, [])

    return (
        <div>
            <h1>Dashboard</h1>
            <p>{ message }</p>
            <Link href="/lesson/1">Go to Lesson 1</Link>
            <GitSandbox />
        </div>
    )
}
