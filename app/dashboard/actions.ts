'use server'

import { auth } from '@clerk/nextjs/server'
import { revalidatePath } from 'next/cache'
import {
  deleteLink as deleteLinkRecord,
  insertLink,
  updateLink as updateLinkRecord,
  type LinkResult,
} from '@/data/links'
import type { Link } from '@/db/schema'
import {
  createLinkSchema,
  deleteLinkSchema,
  updateLinkSchema,
  type CreateLinkInput,
  type DeleteLinkInput,
  type UpdateLinkInput,
} from '@/lib/validations/links'

export type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string }

const UNAUTHORIZED = { success: false, error: 'You must be signed in.' } as const
const INVALID = { success: false, error: 'Invalid input.' } as const

function toActionResult(result: LinkResult): ActionResult<Link> {
  switch (result.status) {
    case 'ok':
      revalidatePath('/dashboard')
      return { success: true, data: result.link }
    case 'conflict':
      return { success: false, error: 'That short code is already taken.' }
    case 'not_found':
      return { success: false, error: 'Link not found.' }
  }
}

export async function createLink(
  input: CreateLinkInput,
): Promise<ActionResult<Link>> {
  const { userId } = await auth()
  if (!userId) return UNAUTHORIZED

  const parsed = createLinkSchema.safeParse(input)
  if (!parsed.success) return INVALID

  try {
    return toActionResult(await insertLink(userId, parsed.data))
  } catch {
    return { success: false, error: 'Could not create the link.' }
  }
}

export async function updateLink(
  input: UpdateLinkInput,
): Promise<ActionResult<Link>> {
  const { userId } = await auth()
  if (!userId) return UNAUTHORIZED

  const parsed = updateLinkSchema.safeParse(input)
  if (!parsed.success) return INVALID

  const { id, ...values } = parsed.data
  try {
    return toActionResult(await updateLinkRecord(userId, id, values))
  } catch {
    return { success: false, error: 'Could not update the link.' }
  }
}

export async function deleteLink(
  input: DeleteLinkInput,
): Promise<ActionResult<Link>> {
  const { userId } = await auth()
  if (!userId) return UNAUTHORIZED

  const parsed = deleteLinkSchema.safeParse(input)
  if (!parsed.success) return INVALID

  try {
    const link = await deleteLinkRecord(userId, parsed.data.id)
    if (!link) return { success: false, error: 'Link not found.' }
    revalidatePath('/dashboard')
    return { success: true, data: link }
  } catch {
    return { success: false, error: 'Could not delete the link.' }
  }
}
