import 'server-only'
import { randomBytes } from 'node:crypto'
import { and, desc, eq } from 'drizzle-orm'
import { db } from '@/db'
import { links, type Link } from '@/db/schema'

export type LinkResult =
  | { status: 'ok'; link: Link }
  | { status: 'conflict' }
  | { status: 'not_found' }

const GENERATED_CODE_LENGTH = 7
const GENERATED_CODE_ATTEMPTS = 5
const CODE_ALPHABET =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'

function generateShortCode() {
  const bytes = randomBytes(GENERATED_CODE_LENGTH)
  return Array.from(
    bytes,
    (byte) => CODE_ALPHABET[byte % CODE_ALPHABET.length],
  ).join('')
}

function isUniqueViolation(error: unknown) {
  let current: unknown = error
  while (current && typeof current === 'object') {
    if ((current as { code?: unknown }).code === '23505') return true
    current = (current as { cause?: unknown }).cause
  }
  return false
}

// Public lookup used by the redirect route handler; intentionally not scoped by userId.
export async function getOriginalUrlByShortCode(
  shortCode: string,
): Promise<string | null> {
  const [link] = await db
    .select({ originalUrl: links.originalUrl })
    .from(links)
    .where(eq(links.shortCode, shortCode))
    .limit(1)

  return link?.originalUrl ?? null
}

export async function getLinksByUserId(userId: string): Promise<Link[]> {
  return db
    .select()
    .from(links)
    .where(eq(links.userId, userId))
    .orderBy(desc(links.createdAt))
}

async function insertOne(
  userId: string,
  values: { originalUrl: string; shortCode: string },
): Promise<LinkResult> {
  try {
    const [link] = await db
      .insert(links)
      .values({ ...values, userId })
      .returning()
    return { status: 'ok', link }
  } catch (error) {
    if (isUniqueViolation(error)) return { status: 'conflict' }
    throw error
  }
}

export async function insertLink(
  userId: string,
  values: { originalUrl: string; shortCode?: string },
): Promise<LinkResult> {
  if (values.shortCode) {
    return insertOne(userId, {
      originalUrl: values.originalUrl,
      shortCode: values.shortCode,
    })
  }

  for (let attempt = 0; attempt < GENERATED_CODE_ATTEMPTS; attempt++) {
    const result = await insertOne(userId, {
      originalUrl: values.originalUrl,
      shortCode: generateShortCode(),
    })
    if (result.status !== 'conflict') return result
  }
  return { status: 'conflict' }
}

export async function updateLink(
  userId: string,
  id: number,
  values: { originalUrl: string; shortCode: string },
): Promise<LinkResult> {
  try {
    const [link] = await db
      .update(links)
      .set(values)
      .where(and(eq(links.id, id), eq(links.userId, userId)))
      .returning()
    return link ? { status: 'ok', link } : { status: 'not_found' }
  } catch (error) {
    if (isUniqueViolation(error)) return { status: 'conflict' }
    throw error
  }
}

export async function deleteLink(
  userId: string,
  id: number,
): Promise<Link | null> {
  const [link] = await db
    .delete(links)
    .where(and(eq(links.id, id), eq(links.userId, userId)))
    .returning()
  return link ?? null
}
