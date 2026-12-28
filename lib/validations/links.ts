import { z } from 'zod'

export const SHORT_CODE_MIN = 3
export const SHORT_CODE_MAX = 32

const urlSchema = z
  .string()
  .trim()
  .max(2048, 'URL is too long')
  .pipe(
    z.url({
      protocol: /^https?$/,
      error: 'Enter a valid http(s) URL',
    }),
  )

const shortCodeSchema = z
  .string()
  .trim()
  .min(SHORT_CODE_MIN, `Short code must be at least ${SHORT_CODE_MIN} characters`)
  .max(SHORT_CODE_MAX, `Short code must be at most ${SHORT_CODE_MAX} characters`)
  .regex(/^[A-Za-z0-9_-]+$/, 'Use only letters, numbers, hyphens and underscores')

export const createLinkSchema = z.object({
  originalUrl: urlSchema,
  // Blank means "generate one for me".
  shortCode: z.union([z.literal(''), shortCodeSchema]),
})

export const updateLinkSchema = z.object({
  id: z.number().int().positive(),
  originalUrl: urlSchema,
  shortCode: shortCodeSchema,
})

export const deleteLinkSchema = z.object({
  id: z.number().int().positive(),
})

export type CreateLinkInput = z.infer<typeof createLinkSchema>
export type UpdateLinkInput = z.infer<typeof updateLinkSchema>
export type DeleteLinkInput = z.infer<typeof deleteLinkSchema>
