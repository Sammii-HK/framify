'use client'

import { useState, useRef, useCallback } from 'react'
import { fitWithin, IMAGE_TYPES, MAX_UPLOAD_BYTES } from '@/lib/images'

/** Makes a phone photo small enough to send and quick to load. Animated GIFs are left alone. */
async function shrink(file: File): Promise<File> {
  if (file.type === 'image/gif') return file
  const picture = await createImageBitmap(file)
  const { width, height } = fitWithin(picture.width, picture.height)
  if (width === picture.width && file.size < 600_000) return file
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  canvas.getContext('2d')!.drawImage(picture, 0, 0, width, height)
  // PNGs may be logos with see-through parts, so they stay PNG unless that is too big.
  for (const [type, ending] of file.type === 'image/png' ? [['image/png', 'png'], ['image/jpeg', 'jpg']] : [['image/jpeg', 'jpg']]) {
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, type, 0.82))
    if (blob && blob.size <= MAX_UPLOAD_BYTES) return new File([blob], file.name.replace(/\.[^.]*$/, '') + '.' + ending, { type })
  }
  return file
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface UploadedImage {
  url: string
  filename: string
  alt: string
}

interface ImageUploadProps {
  siteId: string
  onUpload: (image: { url: string; alt: string }) => void
  onDelete?: (url: string) => void
  onAltChange?: (url: string, alt: string) => void
  maxImages?: number
  existingImages?: UploadedImage[]
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function ImageUpload({
  siteId,
  onUpload,
  onDelete,
  onAltChange,
  maxImages = 20,
  existingImages = [],
}: ImageUploadProps) {
  const [images, setImages] = useState<UploadedImage[]>(existingImages)
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // -----------------------------------------------------------------------
  // Upload handler
  // -----------------------------------------------------------------------

  const uploadFile = useCallback(
    async (original: File) => {
      if (images.length >= maxImages) {
        setError(`Maximum ${maxImages} images reached`)
        return
      }

      // Client-side validation
      if (!IMAGE_TYPES.includes(original.type)) {
        setError('That file is not a photo we can use. Try a JPG or PNG.')
        return
      }

      setError(null)
      setIsUploading(true)
      setUploadProgress(0)

      try {
        const file = await shrink(original)
        if (file.size > MAX_UPLOAD_BYTES) throw new Error('That photo is too big. Try a smaller one.')
        const formData = new FormData()
        formData.append('file', file)
        formData.append('siteId', siteId)

        // Use XMLHttpRequest for progress tracking
        const result = await new Promise<{ url: string; filename: string }>(
          (resolve, reject) => {
            const xhr = new XMLHttpRequest()

            xhr.upload.addEventListener('progress', (e) => {
              if (e.lengthComputable) {
                setUploadProgress(Math.round((e.loaded / e.total) * 100))
              }
            })

            xhr.addEventListener('load', () => {
              if (xhr.status >= 200 && xhr.status < 300) {
                resolve(JSON.parse(xhr.responseText))
              } else {
                const errBody = JSON.parse(xhr.responseText)
                reject(new Error(errBody.error || 'Upload failed'))
              }
            })

            xhr.addEventListener('error', () => reject(new Error('Upload failed')))

            xhr.open('POST', '/api/upload')
            xhr.send(formData)
          },
        )

        const newImage: UploadedImage = { url: result.url, filename: result.filename, alt: '' }
        setImages((prev) => [...prev, newImage])
        onUpload({ url: result.url, alt: '' })
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Upload failed')
      } finally {
        setIsUploading(false)
        setUploadProgress(0)
      }
    },
    [images.length, maxImages, onUpload, siteId],
  )

  // -----------------------------------------------------------------------
  // Delete handler
  // -----------------------------------------------------------------------

  const handleDelete = useCallback(
    async (image: UploadedImage) => {
      try {
        const res = await fetch('/api/upload', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ filename: image.filename, siteId }),
        })

        if (!res.ok) {
          const data = await res.json()
          throw new Error(data.error || 'Delete failed')
        }

        setImages((prev) => prev.filter((img) => img.filename !== image.filename))
        onDelete?.(image.url)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Delete failed')
      }
    },
    [siteId, onDelete],
  )

  const handleAltChange = useCallback(
    (image: UploadedImage, alt: string) => {
      setImages((prev) => prev.map((img) => (img.filename === image.filename ? { ...img, alt } : img)))
      onAltChange?.(image.url, alt)
    },
    [onAltChange],
  )

  // -----------------------------------------------------------------------
  // Drag and drop handlers
  // -----------------------------------------------------------------------

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)

      const files = Array.from(e.dataTransfer.files)
      if (files.length > 0) {
        uploadFile(files[0])
      }
    },
    [uploadFile],
  )

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files
      if (files && files.length > 0) {
        uploadFile(files[0])
      }
      // Reset the input so the same file can be selected again
      if (inputRef.current) {
        inputRef.current.value = ''
      }
    },
    [uploadFile],
  )

  // -----------------------------------------------------------------------
  // Render
  // -----------------------------------------------------------------------

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        disabled={isUploading}
        className={`
          w-full rounded-lg border-2 border-dashed p-8
          text-center transition-colors cursor-pointer
          ${isDragging
            ? 'border-brand-500 bg-brand-500/10'
            : 'border-neutral-300 hover:border-neutral-400 bg-white'
          }
          ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={handleFileSelect}
          className="hidden"
        />

        {isUploading ? (
          <div className="space-y-2">
            <p className="text-sm text-neutral-500">Uploading...</p>
            <div className="mx-auto w-48 h-2 bg-neutral-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-brand-500 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <p className="text-xs text-neutral-500">{uploadProgress}%</p>
          </div>
        ) : (
          <div>
            <p className="text-sm text-neutral-700">
              Drag images here or click to browse
            </p>
            <p className="text-xs text-neutral-500 mt-1">
              JPG, PNG, WebP or GIF. Big photos are shrunk for you.
            </p>
          </div>
        )}
      </button>

      {/* Error */}
      {error && (
        <p className="text-sm text-red-700">{error}</p>
      )}

      {/* Image count */}
      <p className="text-xs text-neutral-500">
        {images.length} of {maxImages} images
      </p>

      {/* Thumbnails */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {images.map((image) => (
            <div key={image.filename} className="space-y-1">
              <div className="group relative aspect-square rounded-lg overflow-hidden bg-neutral-100">
                {/* Decorative preview thumbnail in the editor — the real alt text below is
                    what actually ships on the published site, this image is purely visual */}
                <img
                  src={image.url}
                  alt=""
                  role="presentation"
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => handleDelete(image)}
                  className="
                    absolute top-1 right-1 h-6 w-6 rounded-full
                    bg-black/70 text-white text-xs
                    opacity-0 group-hover:opacity-100 transition-opacity
                    flex items-center justify-center
                    hover:bg-red-600
                  "
                  title="Delete image"
                >
                  X
                </button>
              </div>
              <input
                type="text"
                defaultValue={image.alt}
                onBlur={(e) => handleAltChange(image, e.target.value)}
                placeholder="Describe this photo"
                aria-label="Photo description for screen readers"
                className="w-full text-xs px-2 py-1 rounded border border-neutral-200 bg-neutral-100 text-neutral-800 placeholder-gray-500"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
