import { readImage } from '@/lib/r2'
import { IMAGE_TYPES, isImageKey } from '@/lib/images'

/** Customers' photos. Middleware sends uploads.craftmypage.com here: the storage bucket has no public address of its own. */
export async function GET(_req: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const key = (await params).key.join('/')
  const image = isImageKey(key) ? await readImage(key) : null
  if (!image || !IMAGE_TYPES.includes(image.type)) return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } })
  // Every upload gets a new name, so a photo never changes and can be kept for a year.
  return new Response(image.body, { headers: { 'Content-Type': image.type, 'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable', 'X-Content-Type-Options': 'nosniff' } })
}
