'use client';

import Link from 'next/link';
import Image from 'next/image';

export interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  href?: string;
  className?: string;
  priority?: boolean;
}

const SIZES = {
  sm: { width: 32, height: 32, className: 'h-8 w-8' },
  md: { width: 48, height: 48, className: 'h-12 w-12' },
  lg: { width: 64, height: 64, className: 'h-16 w-16 sm:h-20 sm:w-20' },
  xl: { width: 96, height: 96, className: 'h-16 w-16 sm:h-24 sm:w-24' },
} as const;

export function BrandLogo({ size = 'sm', href, className = '', priority }: BrandLogoProps) {
  const config = SIZES[size];

  const imageElement = (
    <div className={`inline-flex shrink-0 items-center select-none ${className}`}>
      <Image
        src="/brand/logo.webp"
        alt="RKT Tennis"
        width={config.width}
        height={config.height}
        className={`${config.className} object-contain drop-shadow-sm`}
        priority={priority}
      />
      <span className="sr-only">RKT Tennis</span>
    </div>
  );

  if (href) {
    return (
      <Link
        href={href as any}
        className="inline-flex shrink-0 items-center transition-opacity hover:opacity-85 focus:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-volt rounded-lg"
        aria-label="Ir para a página inicial"
      >
        {imageElement}
      </Link>
    );
  }

  return imageElement;
}

