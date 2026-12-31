import { cn } from '@/lib/cn';
import type { PlaceholderVariant, ResponsiveImageAsset } from '@/types/portfolio';
import { PlaceholderMedia } from './PlaceholderMedia';

export interface MediaFrameProps {
  asset: ResponsiveImageAsset | null;
  placeholderLabel: string;
  placeholderMeta?: string;
  placeholderVariant?: PlaceholderVariant;
  aspectRatio?: string;
  priority?: boolean;
  sizes?: string;
  className?: string;
  imgClassName?: string;
}

/**
 * Unified responsive media wrapper.
 * Renders AVIF → WebP → fallback <picture> when an asset is supplied;
 * renders PlaceholderMedia cleanly when asset is null.
 */
export function MediaFrame({
  asset,
  placeholderLabel,
  placeholderMeta,
  placeholderVariant = 'project',
  aspectRatio = '16 / 10',
  priority = false,
  sizes,
  className,
  imgClassName,
}: MediaFrameProps) {
  if (!asset) {
    return (
      <PlaceholderMedia
        label={placeholderLabel}
        meta={placeholderMeta}
        variant={placeholderVariant}
        aspectRatio={aspectRatio}
        className={className}
      />
    );
  }

  return (
    <picture
      className={cn('block w-full overflow-hidden', className)}
      style={{ aspectRatio }}
    >
      {asset.avifSrcSet ? (
        <source type="image/avif" srcSet={asset.avifSrcSet} sizes={sizes} />
      ) : null}
      {asset.webpSrcSet ? (
        <source type="image/webp" srcSet={asset.webpSrcSet} sizes={sizes} />
      ) : null}
      <img
        src={asset.fallbackSrc}
        alt={asset.alt}
        width={asset.width}
        height={asset.height}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        style={{
          aspectRatio,
          objectPosition: asset.objectPosition ?? 'center',
          objectFit: asset.objectFit ?? 'cover',
        }}
        className={cn('h-full w-full object-cover', imgClassName)}
      />
    </picture>
  );
}
