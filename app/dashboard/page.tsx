"use client"

import Link from "next/link"
import { useState, useEffect } from "react"

export default function DashboardPage() {
    return (
        <div>
            <h1>Dashboard</h1>
            <Link href="/lesson/1">Go to Lesson 1</Link>
            <Link href="/sandbox">Go to Sandbox</Link>
        </div>
    )
}
