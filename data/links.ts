import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { links } from "@/db/schema";

// Public lookup used by the redirect route handler; intentionally not scoped by userId.
export async function getOriginalUrlByShortCode(
  shortCode: string,
): Promise<string | null> {
  const [link] = await db
    .select({ originalUrl: links.originalUrl })
    .from(links)
    .where(eq(links.shortCode, shortCode))
    .limit(1);

  return link?.originalUrl ?? null;
}
