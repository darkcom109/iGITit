import "server-only"

import { auth, currentUser } from "@clerk/nextjs/server"
import { eq } from "drizzle-orm"

import { db } from "@/db"
import { users } from "@/db/schema"

function buildUsername(clerkUsername: string | null, firstName: string | null, emailAddress: string | undefined, userId: string) {
  const emailUsername = emailAddress?.split("@")[0]

  return (
    clerkUsername ??
    firstName ??
    emailUsername ??
    `user-${userId.slice(-6)}`
  )
}

export async function getOrCreateUser() {
  const { userId } = await auth()

  if (!userId) {
    throw new Error("No signed-in Clerk user found.")
  }

  const [existingUser] = await db
    .select()
    .from(users)
    .where(eq(users.clerkUserId, userId))
    .limit(1)

  if (existingUser) {
    return existingUser
  }

  const clerkUser = await currentUser()
  const username = buildUsername(
    clerkUser?.username ?? null,
    clerkUser?.firstName ?? null,
    clerkUser?.emailAddresses[0]?.emailAddress,
    userId
  )

  const [newUser] = await db
    .insert(users)
    .values({
      clerkUserId: userId,
      username,
    })
    .returning()

  return newUser
}
