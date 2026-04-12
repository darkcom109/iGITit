"use client"

import * as React from "react"
import { Progress as ProgressPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

type ProgressProps = React.ComponentProps<typeof ProgressPrimitive.Root> & {
  animate?: boolean
}

function Progress({
  className,
  value,
  animate = false,
  ...props
}: ProgressProps) {
  const [internalValue, setInternalValue] = React.useState(
    animate ? 0 : value || 0
  )

  React.useEffect(() => {
    if (!animate) {
      setInternalValue(value || 0)
      return
    }

    setInternalValue(0)
    const frame = window.requestAnimationFrame(() => {
      setInternalValue(value || 0)
    })

    return () => window.cancelAnimationFrame(frame)
  }, [animate, value])

  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={value}
      className={cn(
        "relative flex h-1 w-full items-center overflow-x-hidden rounded-full bg-muted",
        className
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className="size-full flex-1 bg-primary transition-all duration-700 ease-out"
        style={{ transform: `translateX(-${100 - (internalValue || 0)}%)` }}
      />
    </ProgressPrimitive.Root>
  )
}

export { Progress }
