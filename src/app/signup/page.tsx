// src/app/signup/page.tsx  (server component)
import Link from 'next/link'
import { SignupForm } from './SignupForm'
// import { SignupForm } from './SignupForm'

export default function SignupPage () {
  return (
    <main className='mx-auto max-w-sm p-8'>
      <h1 className='mb-6 text-2xl font-bold'>Sign up</h1>
      <SignupForm />
      <p className='mt-4 text-sm text-gray-500'>
        Already have an account?{' '}
        <Link href='/login' className='text-blue-600'>Log in</Link>
      </p>
    </main>
  )
}