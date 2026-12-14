import { z } from 'zod'
import { requestStatusEnum } from '@/db/schema'

// Mirrors the DB checks on boards (title 3-100, description <= 1000).
export const createBoardSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'At least 3 characters')
    .max(100, 'At most 100 characters'),
  description: z
    .string()
    .trim()
    .max(1000, 'At most 1000 characters')
    .transform(value => (value === '' ? null : value))
})

export const setRequestStatusSchema = z.object({
  requestId: z.uuid(),
  status: z.enum(requestStatusEnum.enumValues)
})

export const deleteRequestSchema = z.object({
  requestId: z.uuid()
})

export type CreateBoardInput = z.infer<typeof createBoardSchema>
