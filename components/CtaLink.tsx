'use client';

import Link from 'next/link';
import { trackCtaVertical } from '@/lib/site';

/**
 * Link de CTA que dispara el evento cta_vertical {vertical} en GTM/GA4/Pixel.
 * Con `external` abre en otra pestaña (ej. WhatsApp) sin perder la medición.
 */
export default function CtaLink({
  href,
  vertical,
  label,
  className = 'btn btn-primary',
  external = false,
  children,
}: {
  href: string;
  vertical: string;
  label: string;
  className?: string;
  external?: boolean;
  children: React.ReactNode;
}) {
  if (external) {
    return (
      <a
        href={href}
        className={className}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackCtaVertical(vertical, label)}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className} onClick={() => trackCtaVertical(vertical, label)}>
      {children}
    </Link>
  );
}
