import Link from 'next/link'
import { Suspense } from 'react'
import { requireUser } from '@/lib/auth/session'
import { getMyRequests } from '@/lib/queries/profile'
import { MyRequestCard } from './MyRequestCard'

export default function ProfilePage () {
  return (
    <main className='mx-auto max-w-5xl p-8'>
      <h1 className='text-3xl font-bold'>Your requests</h1>

      <Suspense fallback={<p className='mt-8'>Loading your requests...</p>}>
        <ProfileContent />
      </Suspense>
    </main>
  )
}

async function ProfileContent () {
  // Checked here as well as in the proxy, next to the data it protects.
  const user = await requireUser()
  const myRequests = await getMyRequests(user.id)

  return (
    <>
      <p className='mt-2 text-sm text-gray-500'>
        Signed in as {user.username}. Your boards are on the{' '}
        <Link href='/dashboard' className='text-blue-600 hover:underline'>
          dashboard
        </Link>
        .
      </p>

      <div className='mt-8 space-y-4'>
        {myRequests.length === 0 && (
          <p className='text-gray-500'>
            You have not posted any requests yet.{' '}
            <Link href='/' className='text-blue-600 hover:underline'>
              Browse boards
            </Link>
          </p>
        )}

        {myRequests.map(({ request, boardTitle, boardSlug, voteCount }) => (
          <MyRequestCard
            key={request.id}
            requestId={request.id}
            title={request.title}
            description={request.description}
            type={request.type}
            status={request.status}
            boardTitle={boardTitle}
            boardSlug={boardSlug}
            voteCount={voteCount}
          />
        ))}
      </div>
    </>
  )
}