"use client"

import { useState, useEffect } from "react"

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
        </div>
    )
}
