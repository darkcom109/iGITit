"use client"

import { SiteHeader } from "@/components/SiteHeader"
import { HeroContent } from "@/components/HeroContent"
import { useUser } from "@clerk/nextjs"


export default function Home() {

  const { isSignedIn } = useUser()

  return (
    <>
      <SiteHeader isAuthenticated={isSignedIn}/>
      <HeroContent isAuthenticated={isSignedIn} />
    </>
  )
}
