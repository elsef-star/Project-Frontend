import { Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useSeo } from '@/hooks/useSeo'

export function NotFoundPage() {
  useSeo({
    title: 'Page Not Found',
    description: 'The page you requested could not be found on Caspian Horizon Hotel.',
  })

  return (
    <section className="container flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary text-accent">
        <Compass className="h-8 w-8" />
      </span>
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.3em] text-accent">
        404 — Off the map
      </p>
      <h1 className="mt-3 font-serif text-4xl font-semibold text-navy md:text-5xl">
        This page has drifted
      </h1>
      <p className="mt-3 max-w-md text-sm leading-7 text-muted-foreground">
        The address you followed does not exist. Let us guide you back to the
        Caspian Horizon.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button asChild variant="gold">
          <Link to="/">Return home</Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/rooms">Browse rooms</Link>
        </Button>
      </div>
    </section>
  )
}
