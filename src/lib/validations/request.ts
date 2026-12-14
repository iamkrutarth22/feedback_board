import { z } from 'zod'
import { requestTypeEnum } from '@/db/schema'

// Field rules shared by create and edit. They mirror the DB checks on requests
// (title 3-120, description 1-5000), so the same limits live in both places.
const title = z
  .string()
  .trim()
  .min(3, 'At least 3 characters')
  .max(120, 'At most 120 characters')

const description = z
  .string()
  .trim()
  .min(1, 'Add a short description')
  .max(5000, 'At most 5000 characters')

const type = z.enum(requestTypeEnum.enumValues, { error: 'Pick a type' })

export const createRequestSchema = z.object({
  // Same format as the DB check on boards.slug. Still untrusted input.
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Invalid board'),
  title,
  description,
  type
})

export const updateOwnRequestSchema = z.object({
  requestId: z.uuid(),
  title,
  description,
  type
})

export const deleteOwnRequestSchema = z.object({
  requestId: z.uuid()
})

export const setUpvoteSchema = z.object({
  requestId: z.uuid(),
  voted: z.boolean()
})

export type CreateRequestInput = z.infer<typeof createRequestSchema>
