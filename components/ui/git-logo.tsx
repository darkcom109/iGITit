import { cn } from "@/lib/utils"

interface GitLogoProps {
  className?: string
}

export function GitLogo({ className }: GitLogoProps) {
  return (
    <div
      className={cn(
        "inline-flex h-12 w-12 items-center justify-center rounded-3xl bg-orange-500/10 text-orange-500 shadow-sm shadow-orange-500/10",
        className
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-7 w-7"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M7.998 4.285a1.998 1.998 0 0 0-1.998 1.998v2.912a2.005 2.005 0 0 0 1.289 1.857l3.053 1.176a2.004 2.004 0 0 0 2.632-.824l1.04-1.695 2.828 2.828a2 2 0 1 0 1.414-1.414l-2.828-2.828 1.695-1.04a2.004 2.004 0 0 0 .824-2.632L15.717 4.29A2.005 2.005 0 0 0 13.86 3.001H9.998a2 2 0 0 0-.999.284Zm-1 1.999a1 1 0 0 1 1-1h3.862a1 1 0 0 1 .862.5l1.194 1.942-1.694 1.04a1 1 0 0 0-.412 1.316l.355.79-3.053-1.176a1 1 0 0 1-.645-.928V6.284Zm8.891 12.437a1 1 0 1 1-1.414 1.414l-2.828-2.828 1.694-1.04a1 1 0 0 0 .412-1.316l-.355-.79 1.702-2.774 2.529 2.53a1 1 0 0 1-.825 1.657h-1.93l-1.04 1.695a1 1 0 0 1-1.316.412l-3.053-1.176-1.702 2.774 3.053 1.176a1 1 0 0 1 .645.928v2.912a1 1 0 0 1-1 1H9.998a1 1 0 0 1-1-1v-2.912a1 1 0 0 1 .645-.928l3.053-1.176 1.702-2.774 1.382.534 1.694 1.04-1.04 1.695a1 1 0 0 0 .412 1.316l.793.353h1.93a1 1 0 0 1 .825 1.657l-2.53 2.53Zm-2.791-7.545a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"
          fill="currentColor"
        />
      </svg>
    </div>
  )
}
