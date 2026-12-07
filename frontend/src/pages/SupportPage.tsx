import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { SupportChatPanel } from '@/components/support/SupportChatPanel'
import { useSeo } from '@/hooks/useSeo'
import { useAppSelector } from '@/store/hooks'
import { AtSign, Clock3, MapPin, Phone } from 'lucide-react'

const CONTACT_DETAILS = [
  { icon: MapPin, label: 'Address', value: 'Caspian Boulevard, Baku, Azerbaijan' },
  { icon: Phone, label: 'Reservations', value: '+994 12 555 01 01' },
  { icon: AtSign, label: 'Email', value: 'reservations@caspianhorizon.az' },
  { icon: Clock3, label: 'Front desk', value: 'Open 24 hours, every day' },
]

export function SupportPage() {
  const user = useAppSelector((s) => s.auth.user)
  useSeo({
    title: 'Support',
    description: 'Chat with Caspian Horizon Hotel support and track your conversations in real time.',
    path: '/support',
  })

  return (
    <div>
      <section className="border-b border-border bg-ivory">
        <div className="container py-12 md:py-16">
          <Badge variant="gold" className="mb-4">Guest support</Badge>
          <h1 className="font-serif text-4xl font-semibold text-navy md:text-5xl">Support & Concierge Chat</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">
            {user ? `Hello ${user.name.split(' ')[0]}, send us a message and our team will reply right here.` : 'Sign in to chat live with our support team, or use the contact details below.'}
          </p>
        </div>
      </section>

      <section className="container py-12 md:py-16">
        <div className="grid gap-8 lg:grid-cols-[0.75fr_1.25fr]">
          <div className="space-y-3">
            {CONTACT_DETAILS.map((item) => {
              const Icon = item.icon
              return (
                <Card key={item.label} className="border-border/70">
                  <CardContent className="flex items-start gap-3 p-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy text-champagne">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">{item.label}</p>
                      <p className="mt-1 text-sm font-semibold text-navy">{item.value}</p>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
          <SupportChatPanel />
        </div>
      </section>
    </div>
  )
}
