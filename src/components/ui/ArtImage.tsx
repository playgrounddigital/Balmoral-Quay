import { getImageProps } from 'next/image'
import type { CSSProperties } from 'react'
import type { ImageAsset } from '@/content/images'
import { cn } from '@/lib/cn'

type Props = {
  /** desktop / tablet photo (>= 768px) */
  image: ImageAsset
  /** a different photo for phones (< 768px), e.g. a tighter crop */
  mobileImage?: ImageAsset
  /** next/image sizes for the desktop source, e.g. '50vw' */
  sizes: string
  /** sizes for the phone source (default '100vw') */
  mobileSizes?: string
  /** wrapper: give it a size or aspect ratio; the picture fills it with object-cover */
  className?: string
  imgClassName?: string
  priority?: boolean
  quality?: number
}

/**
 * Art-directed photo: a <picture> with a phone <source> and the desktop <img>, both optimised by
 * next/image (getImageProps), so phones download only their crop. Without `mobileImage` it is a
 * plain fill image. Fills its wrapper (absolute, object-cover; object-position from each asset's
 * `position`). Server component.
 *
 *   <ArtImage image={images.map} sizes="(min-width: 768px) 62vw, 100vw" className="aspect-[850/484]" />
 */
export default function ArtImage({ image, mobileImage, sizes, mobileSizes = '100vw', className, imgClassName, priority, quality = 80 }: Props) {
  const common = { fill: true, priority, quality } as const
  const { props: desktop } = getImageProps({ ...common, src: image.src, alt: image.alt, sizes })
  const mobile = mobileImage ? getImageProps({ ...common, src: mobileImage.src, alt: mobileImage.alt, sizes: mobileSizes }).props : null
  const vars = {
    '--op-d': image.position ?? '50% 50%',
    '--op-m': mobileImage?.position ?? image.mobilePosition ?? image.position ?? '50% 50%',
  } as CSSProperties
  return (
    <div className={cn('relative overflow-hidden [--op:var(--op-d)] max-md:[--op:var(--op-m)]', className)} style={vars}>
      <picture>
        {mobile && <source media="(max-width: 767px)" srcSet={mobile.srcSet} sizes={mobile.sizes} />}
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- next/image props via getImageProps (alt included) */}
        <img {...desktop} className={cn('object-cover', imgClassName)} style={{ ...desktop.style, objectPosition: 'var(--op)' }} />
      </picture>
    </div>
  )
}
