export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

/** Names we made ourselves: {site}/{time}-{file name}. Nothing else in the bucket can be asked for. */
export const isImageKey = (key: string) => /^[a-z0-9]+\/\d+-[a-z0-9._-]+$/.test(key) && !key.includes('..')

/** The host refuses uploads over 4.5 MB, and phone photos are often bigger. */
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024

/** The size a photo is shrunk to: never enlarged, longest side 2000 pixels. */
export function fitWithin(width: number, height: number, max = 2000) {
  const scale = Math.min(1, max / Math.max(width, height))
  return { width: Math.round(width * scale), height: Math.round(height * scale) }
}
