import { NextResponse } from "next/server";
import { getOriginalUrlByShortCode } from "@/data/links";

function parseHttpUrl(value: string): URL | null {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ shortCode: string }> },
) {
  const { shortCode } = await params;

  const originalUrl = await getOriginalUrlByShortCode(shortCode);
  const target = originalUrl ? parseHttpUrl(originalUrl) : null;

  if (!target) {
    return new NextResponse("Link not found", { status: 404 });
  }

  return NextResponse.redirect(target, 307);
}
