import type { SVGProps } from 'react'
import { cn } from '@/lib/utils'

type Props = SVGProps<SVGSVGElement> & { withWordmark?: boolean }

export function CaspianLogo({ className, withWordmark = false, ...props }: Props) {
  return (
    <span className={cn('inline-flex items-center gap-2 sm:gap-3', className)}>
      <svg
        viewBox="0 0 64 64"
        aria-hidden="true"
        className="h-9 w-9 shrink-0 sm:h-11 sm:w-11"
        {...props}
      >
        <defs>
          <linearGradient id="ch-gold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f3dfb0" />
            <stop offset="55%" stopColor="#d7b46a" />
            <stop offset="100%" stopColor="#b88a3a" />
          </linearGradient>
          <linearGradient id="ch-sea" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#d7b46a" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#8fb7c9" stopOpacity="0.85" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="30" fill="#0f2438" />
        <circle cx="32" cy="32" r="29.25" fill="none" stroke="url(#ch-gold)" strokeWidth="1.5" />
        <path
          d="M20 41V25.5c0-7.2 5.2-12.5 12-12.5s12 5.3 12 12.5V41"
          fill="none"
          stroke="url(#ch-gold)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M24 41V26.2c0-4.9 3.4-8.7 8-8.7s8 3.8 8 8.7V41"
          fill="none"
          stroke="url(#ch-gold)"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.9"
        />
        <path d="M32 18v23" stroke="url(#ch-gold)" strokeWidth="1.2" strokeLinecap="round" opacity="0.9" />
        <path d="M17 41h30" stroke="url(#ch-gold)" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="32" cy="30.5" r="3.2" fill="#f4ddb0" />
        <path
          d="M16 45.5c2.4 0 2.4-1.8 4.8-1.8s2.4 1.8 4.8 1.8 2.4-1.8 4.8-1.8 2.4 1.8 4.8 1.8 2.4-1.8 4.8-1.8 2.4 1.8 4.8 1.8 2.4-1.8 4.8-1.8"
          fill="none"
          stroke="url(#ch-sea)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M16 49.5c2.4 0 2.4-1.6 4.8-1.6s2.4 1.6 4.8 1.6 2.4-1.6 4.8-1.6 2.4 1.6 4.8 1.6 2.4-1.6 4.8-1.6 2.4 1.6 4.8 1.6 2.4-1.6 4.8-1.6"
          fill="none"
          stroke="#9fc6d8"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.85"
        />
      </svg>
      {withWordmark ? (
        <span className="min-w-0 leading-none">
          <span className="block truncate font-serif text-sm tracking-[0.08em] text-navy sm:text-base lg:text-lg">
            CASPIAN <span className="text-champagne">HORIZON</span>
          </span>
          <span className="mt-1 hidden text-[9px] font-semibold uppercase tracking-[0.38em] text-muted-foreground sm:block">
            Hotel &amp; Residences
          </span>
        </span>
      ) : null}
    </span>
  )
}
