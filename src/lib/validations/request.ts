import { z } from 'zod'
import { requestTypeEnum } from '@/db/schema'

export const createRequestSchema = z.object({
  // Must match the DB check on boards.slug
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Invalid board'),
  title: z
    .string()
    .trim()
    .min(3, 'At least 3 characters')
    .max(120, 'At most 120 characters'),
  description: z
    .string()
    .trim()
    .min(1, 'Add a short description')
    .max(5000, 'At most 5000 characters'),
  type: z.enum(requestTypeEnum.enumValues, { error: 'Pick a type' })
})

export type CreateRequestInput = z.infer<typeof createRequestSchema>