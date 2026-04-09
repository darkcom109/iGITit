"use client"

import { Lesson, lessons } from "@/app/lib/lesson"
import React, { useState } from "react"
import { Button } from "./ui/shadcn/button"
import { Input } from "./ui/shadcn/input"

interface DisplayLessonStepProps {
    lesson: Lesson
}

export default function DisplayLessonStep({ lesson }: DisplayLessonStepProps) {

    const [step, setStep] = useState<number>(0)
    const [input, setInput] = useState<string>("")
    const [output, setOutput] = useState<string>("")

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        if (input == lesson.commands[step]) {
            setOutput("CORRECT ANSWER")
            setStep(step + 1)
            setInput("")
        }
        else {
            setOutput("WRONG ANSWER")
        }
    }

    return (
        <div>
            <p>{lesson.title}</p>
            <p>{lesson.summary}</p>
            { step >= lesson.steps.length ? (
                <p>COMPLETED!!!!!</p>
            ) : (
                <p>{lesson.steps[step]}</p>
            )}
            
            <p>Use the command <b>{lesson.commands[step]}</b></p>
            <p>{output}</p>

            <form onSubmit={handleSubmit}>
                <Input value={input} onChange={(event) => setInput(event.target.value)}/>
            </form>
        </div>
    )
}