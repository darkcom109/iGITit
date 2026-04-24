"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { UserButton, SignOutButton } from "@clerk/nextjs"
import { Award, BookOpen, LayoutDashboard, LogIn, Menu, Terminal, UserPlus } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

interface SiteHeaderProps {
  isAuthenticated: boolean | undefined
}

interface NavigationItem {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
}

const authenticatedNavigation: NavigationItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/learning", label: "Lessons", icon: BookOpen },
  { href: "/achievements", label: "Achievements", icon: Award },
]

const guestNavigation: NavigationItem[] = [
  { href: "/", label: "Home", icon: LayoutDashboard },
  { href: "/signup", label: "Start", icon: BookOpen },
]

export function SiteHeader({ isAuthenticated }: SiteHeaderProps) {
  const pathname = usePathname()
  const navigation = isAuthenticated ? authenticatedNavigation : guestNavigation
  const mobileNavigation = isAuthenticated
    ? authenticatedNavigation
    : guestNavigation.filter((item) => item.href !== "/signup")

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/95 shadow-sm backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-4">
        <div className="flex items-center gap-3">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="size-5" />
                <span className="sr-only">Open navigation</span>
              </Button>
            </SheetTrigger>

            <SheetContent side="left" className="w-[22rem]">
              <SheetHeader>
                <SheetTitle>iGITit</SheetTitle>
                <SheetDescription>
                  Learn Git by doing, not by memorizing commands.
                </SheetDescription>
              </SheetHeader>

              <nav className="flex flex-col gap-2 px-4 pb-6">
                {mobileNavigation.map((item) => {
                  const Icon = item.icon
                  const isActive =
                    pathname === item.href || pathname.startsWith(`${item.href}/`)

                  return (
                    <SheetClose key={item.href} asChild>
                      <Link
                        href={item.href}
                        className={cn(
                          "flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors",
                          isActive
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        )}
                      >
                        <Icon className="size-4" />
                        {item.label}
                      </Link>
                    </SheetClose>
                  )
                })}

                {!isAuthenticated && (
                  <div className="mt-4 flex flex-col gap-2">
                    {(() => {
                      const isSignupActive =
                        pathname === "/signup" || pathname.startsWith("/signup/")

                      return (
                        <SheetClose asChild>
                          <Link
                            href="/signup"
                            className={cn(
                              "flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors",
                              isSignupActive
                                ? "bg-primary text-primary-foreground"
                                : "text-muted-foreground hover:bg-muted hover:text-foreground"
                            )}
                          >
                            <UserPlus className="size-4" />
                            Create account
                          </Link>
                        </SheetClose>
                      )
                    })()}
                    {(() => {
                      const isLoginActive =
                        pathname === "/login" || pathname.startsWith("/login/")

                      return (
                        <SheetClose asChild>
                          <Link
                            href="/login"
                            className={cn(
                              "flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors",
                              isLoginActive
                                ? "bg-primary text-primary-foreground"
                                : "text-muted-foreground hover:bg-muted hover:text-foreground"
                            )}
                          >
                            <LogIn className="size-4" />
                            Log in
                          </Link>
                        </SheetClose>
                      )
                    })()}
                  </div>
                )}
              </nav>
            </SheetContent>
          </Sheet>

          <Link
            href="/"
            className="flex items-center gap-3 rounded-2xl px-3 py-2 transition hover:bg-muted/40 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span className="inline-flex size-10 items-center justify-center rounded-3xl border border-black/10 bg-black text-white shadow-sm">
              <Terminal className="size-4" />
            </span>
            <div className="flex flex-col leading-none">
              <span className="text-sm font-semibold tracking-tight text-foreground">iGITit</span>
              <span className="hidden text-xs text-muted-foreground sm:block">
                Learn Git by doing
              </span>
            </div>
          </Link>
        </div>

        <nav
          className="hidden w-full max-w-xs gap-1 rounded-full border border-border/70 bg-card/80 p-1 shadow-sm md:grid lg:max-w-sm"
          style={{ gridTemplateColumns: `repeat(${navigation.length}, minmax(0, 1fr))` }}
        >
          {navigation.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`)

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full px-4 py-2 text-center text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <>
              <Button asChild variant="outline" className="hidden md:inline-flex">
                <SignOutButton />
              </Button>
              <UserButton
                appearance={{
                  elements: {
                    userButtonAvatarBox: "size-9",
                  },
                }}
              />
            </>
          ) : (
            <>
              <Button asChild variant="ghost" className="hidden sm:inline-flex">
                <Link href="/login">Log in</Link>
              </Button>
              <Button asChild>
                <Link href="/signup">Start learning</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
