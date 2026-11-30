// src/lib/auth/session.ts
import 'server-only'
import { cache } from 'react'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { users } from '@/db/schema'
import { signToken, verifyToken, SESSION_TTL_SECONDS } from './token'
import { connection } from 'next/server'

export const SESSION_COOKIE = 'session'

export async function createSession (userId: string) {
  const token = await signToken(userId)
  const jar = await cookies()
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL_SECONDS
  })
}

export async function deleteSession () {
  const jar = await cookies()
  jar.delete(SESSION_COOKIE)
}

export const getSession = cache(async () => {
  const jar = await cookies()
  const token = jar.get(SESSION_COOKIE)?.value
  if (!token) return null // logged out: nothing to verify

  await connection() // jwtVerify reads the current time for `exp`
  return verifyToken(token)
})

// DB lookup so deleted users stop being "logged in" even with a valid token
export const getCurrentUser = cache(async () => {
  const session = await getSession()
  if (!session) return null
  const [user] = await db
    .select({ id: users.id, username: users.username, email: users.email })
    .from(users)
    .where(eq(users.id, session.userId))
    .limit(1)
  return user ?? null
})

export async function requireUser () {
  const user = await getCurrentUser()
  if (!user) redirect('/login')
  return user
}