import Link from "next/link"
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu"
import { Button } from "@/components/ui/shadcn/button"
import { Terminal } from "lucide-react"
import { SignOutButton } from "@clerk/nextjs"

interface SiteHeaderProps {
  isAuthenticated: boolean | undefined
}

export function SiteHeader({ isAuthenticated } : SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center gap-6 px-6 py-4 md:grid md:grid-cols-3">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50 justify-self-start"
        >
          <span className="inline-flex size-10 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground">
            <Terminal />
          </span>
          <div className="flex flex-col leading-none">
            <span className="text-sm font-semibold tracking-tight">iGITit</span>
            <span className="text-xs text-muted-foreground hidden md:block">
              Learn Git by doing
            </span>
          </div>
        </Link>

        <NavigationMenu className="hidden flex-1 justify-center md:flex justify-self-center">
          <NavigationMenuList className="gap-1 rounded-full border border-border/70 bg-background/80 px-2 py-1 shadow-sm">

            { isAuthenticated ? (
              <>
                <NavigationMenuItem>
                  <NavigationMenuLink asChild>
                    <Link href="/dashboard" className="px-3 py-2">
                      Dashboard
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>

                <NavigationMenuItem>
                  <NavigationMenuLink asChild>
                    <Link href="/learning" className="px-3 py-2">
                      Learning
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>

                <NavigationMenuItem>
                  <NavigationMenuLink asChild>
                    <Link href="/sandbox" className="px-3 py-2">
                      Sandbox
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>
              </>
            ) : (
              <>
                <NavigationMenuItem>
                  <NavigationMenuLink asChild>
                    <Link href="/signup" className="px-3 py-2">
                      Learn
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>

                <NavigationMenuItem>
                  <NavigationMenuLink asChild>
                    <Link href="/signup" className="px-3 py-2">
                      Features
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>

                <NavigationMenuItem>
                  <NavigationMenuLink asChild>
                    <Link href="/login" className="px-3 py-2">
                      FAQ
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>
              </>
            )}
            
          </NavigationMenuList>
        </NavigationMenu>
        
        { isAuthenticated ? (
          <div className="flex items-center gap-2 justify-self-end">
            <Button asChild className="cursor-pointer">
              <SignOutButton>
                Logout
              </SignOutButton>
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-2 justify-self-end">
            <Button asChild variant="ghost" className="cursor-pointer">
              <Link href="/login">
                Log in
              </Link>
            </Button>
            <Button asChild className="cursor-pointer">
              <Link href="/signup">
                Start learning
              </Link>
            </Button>
          </div>
        )}
      </div>
    </header>
  )
}
