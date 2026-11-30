// app/b/[slug]/FilterLinks.tsx
import Link from 'next/link'
import { requestStatusConfig, requestTypeConfig } from '@/lib/constants/boards'
import type { BoardFilters } from '@/lib/validations/BoardFilters'

type Option = { value?: string; label: string }

function href (slug: string, filters: BoardFilters, patch: Partial<BoardFilters>) {
  const next = { ...filters, ...patch }
  const params = new URLSearchParams()
  if (next.type) params.set('type', next.type)
  if (next.status) params.set('status', next.status)
  const qs = params.toString()
  return qs ? `/b/${slug}?${qs}` : `/b/${slug}`
}

function Group ({
  label, options, active, makeHref
}: {
  label: string
  options: Option[]
  active?: string
  makeHref: (value?: string) => string
}) {
  return (
    <div className='flex flex-wrap items-center gap-2'>
      <span className='text-sm text-gray-500'>{label}:</span>
      {options.map(o => {
        const isActive = (o.value ?? undefined) === active
        return (
          <Link
            key={o.label}
            href={makeHref(o.value)}
            scroll={false}
            aria-current={isActive ? 'true' : undefined}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
              isActive
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'hover:border-blue-500'
            }`}
          >
            {o.label}
          </Link>
        )
      })}
    </div>
  )
}

export function FilterLinks ({ slug, filters }: { slug: string; filters: BoardFilters }) {
  const typeOptions: Option[] = [
    { label: 'All' },
    ...Object.entries(requestTypeConfig).map(([value, c]) => ({ value, label: c.label }))
  ]
  const statusOptions: Option[] = [
    { label: 'All' },
    ...Object.entries(requestStatusConfig).map(([value, c]) => ({ value, label: c.label }))
  ]

  return (
    <div className='mt-6 space-y-2'>
      <Group
        label='Type'
        options={typeOptions}
        active={filters.type}
        makeHref={v => href(slug, filters, { type: v as BoardFilters['type'] })}
      />
      <Group
        label='Status'
        options={statusOptions}
        active={filters.status}
        makeHref={v => href(slug, filters, { status: v as BoardFilters['status'] })}
      />
    </div>
  )
}