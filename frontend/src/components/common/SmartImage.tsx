import { useState, type ImgHTMLAttributes } from 'react'
import { INLINE_IMAGE_FALLBACK, ROOM_FALLBACK_IMAGE } from '@/lib/images'
import { cn } from '@/lib/utils'

interface SmartImageProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'onError' | 'onLoad'> {
  src?: string | null
  alt: string
  fallbackSrc?: string
  containerClassName?: string
  imageClassName?: string
}

export function SmartImage({
  src,
  alt,
  fallbackSrc = ROOM_FALLBACK_IMAGE,
  className,
  containerClassName,
  imageClassName,
  loading = 'lazy',
  ...props
}: SmartImageProps) {
  const resolvedSrc = src || fallbackSrc
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null)
  const [failedSources, setFailedSources] = useState<string[]>([])
  const candidates = Array.from(
    new Set([resolvedSrc, fallbackSrc, ROOM_FALLBACK_IMAGE, INLINE_IMAGE_FALLBACK])
  )
  const currentSrc =
    candidates.find((candidate) => !failedSources.includes(candidate)) ??
    INLINE_IMAGE_FALLBACK
  const loaded = loadedSrc === currentSrc

  return (
    <span
      className={cn(
        'relative block overflow-hidden bg-secondary/60',
        containerClassName
      )}
    >
      {!loaded ? (
        <span
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-gradient-to-br from-secondary via-white/70 to-secondary"
        />
      ) : null}
      <img
        {...props}
        src={currentSrc}
        alt={alt}
        loading={loading}
        decoding="async"
        onLoad={() => setLoadedSrc(currentSrc)}
        onError={() => {
          setFailedSources((current) =>
            current.includes(currentSrc) ? current : [...current, currentSrc]
          )
          setLoadedSrc(null)
        }}
        className={cn(
          'block h-full w-full object-cover transition-opacity duration-500',
          loaded ? 'opacity-100' : 'opacity-0',
          imageClassName,
          className
        )}
      />
    </span>
  )
}
