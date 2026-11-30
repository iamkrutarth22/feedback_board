import { requestStatusConfig, requestTypeConfig } from '@/lib/constants/boards'
import { getBoardBySlug, getBoardRequests } from '@/lib/queries/boards'
import { parseBoardFilters } from '@/lib/utils/parseBoardFilters'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { FilterLinks } from './FilterLinks'

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ type?: string; status?: string }>
}

export default function BoardPage ({ params, searchParams }: Props) {
  return (
    <main className='mx-auto max-w-5xl p-8'>
      <Link href='/' className='text-sm text-gray-500 hover:text-blue-600'>
        ← Back to boards
      </Link>

      <Suspense fallback={<p className='mt-8'>Loading board...</p>}>
        <BoardContent params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  )
}

async function BoardContent ({
  params,
  searchParams
}: Pick<Props, 'params' | 'searchParams'>) {
  const { slug } = await params
  const query = await searchParams

  const board = await getBoardBySlug(slug)
  if (!board) notFound()

  // const requests = await getBoardRequests(board.id, parseBoardFilters(query))
  const filters = parseBoardFilters(query)
  const requests = await getBoardRequests(board.id, filters)
  // ...
  {
    /* <p className='mt-2 text-gray-500'>{board.description}</p>
<FilterLinks slug={slug} filters={filters} />
<div className='mt-8 space-y-4'></div> */
  }
  return (
    <>
      <h1 className='mt-6 text-3xl font-bold'>{board.title}</h1>
      <p className='mt-2 text-gray-500'>{board.description}</p>
      {/* Request list goes here */}
      <FilterLinks slug={slug} filters={filters} />
      <div className='mt-8 space-y-4'>
        {requests.map(({ request, voteCount }) => {
          const type = requestTypeConfig[request.type]
          const status = requestStatusConfig[request.status]

          return (
            <article key={request.id} className='rounded-xl border p-5'>
              <div className='flex flex-wrap items-center gap-2'>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${type.color}`}
                >
                  {type.label}
                </span>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${status.color}`}
                >
                  {status.label}
                </span>
              </div>

              <h2 className='mt-3 text-lg font-semibold'>{request.title}</h2>

              <p className='mt-2 text-sm text-gray-600'>
                {request.description}
              </p>

              <p className='mt-4 text-sm font-medium'>▲ {voteCount} votes</p>
            </article>
          )
        })}
      </div>
    </>
  )
}
