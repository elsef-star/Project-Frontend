import type { ReactNode } from 'react'
import { Crown, Quote } from 'lucide-react'
import { SmartImage } from '@/components/common/SmartImage'
import { HOTEL_IMAGES } from '@/lib/images'

interface AuthShellProps {
  eyebrow: string
  title: string
  description: string
  children: ReactNode
}

export function AuthShell({ eyebrow, title, description, children }: AuthShellProps) {
  return (
    <section className="grid min-h-[calc(100vh-5rem)] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-navy lg:block">
        <SmartImage
          src={HOTEL_IMAGES.suite}
          alt="Caspian Horizon suite"
          containerClassName="absolute inset-0 opacity-65"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/40 to-transparent" />
        <div className="relative z-10 flex h-full flex-col justify-between p-12 text-ivory">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-champagne/50 text-champagne">
              <Crown className="h-5 w-5" strokeWidth={1.5} />
            </div>
            <div>
              <p className="font-serif text-lg tracking-[0.12em]">
                CASPIAN <span className="text-champagne">HORIZON</span>
              </p>
              <p className="text-[9px] uppercase tracking-[0.35em] text-ivory/50">
                Hotel &amp; Residences
              </p>
            </div>
          </div>

          <div className="max-w-md">
            <Quote className="mb-4 h-8 w-8 text-champagne/70" />
            <p className="font-serif text-3xl font-medium italic leading-snug">
              “The sea is not a view here. It is the rhythm of the entire stay.”
            </p>
            <p className="mt-5 text-xs uppercase tracking-[0.3em] text-ivory/50">
              The Caspian Horizon Journal
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center px-4 py-12 sm:px-8 lg:px-12">
        <div className="w-full max-w-md animate-fade-up">
          <p className="text-xs font-bold uppercase tracking-[0.32em] text-accent">
            {eyebrow}
          </p>
          <h1 className="mt-3 font-serif text-4xl font-semibold text-navy">
            {title}
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{description}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </section>
  )
}
