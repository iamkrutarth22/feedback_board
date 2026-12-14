// src/components/UserNav.tsx
import Link from 'next/link'
import { getCurrentUser } from '@/lib/auth/session'
import { logout } from '@/lib/auth/actions'

export async function UserNav () {
  const user = await getCurrentUser()

  if (!user) {
    return (
      <nav className='flex gap-4 text-sm'>
        <Link href='/login'>Log in</Link>
        <Link href='/signup'>Sign up</Link>
      </nav>
    )
  }

  return (
    <nav className='flex items-center gap-4 text-sm'>
      <Link href='/dashboard' className='hover:text-blue-600'>Dashboard</Link>
      <Link href='/profile' className='hover:text-blue-600'>{user.username}</Link>
      <form action={logout}><button>Log out</button></form>
    </nav>
  )
}
