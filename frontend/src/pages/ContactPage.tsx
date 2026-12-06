import { useState, type FormEvent } from 'react'
import {
  AtSign,
  Clock3,
  Loader2,
  MapPin,
  Phone,
  Send,
} from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useSeo } from '@/hooks/useSeo'
import { getApiErrorMessage } from '@/lib/errors'
import { useSubmitContactMessageMutation } from '@/store/api/contactApi'

const CONTACT_DETAILS = [
  {
    icon: MapPin,
    label: 'Address',
    value: 'Caspian Boulevard, Baku, Azerbaijan',
  },
  {
    icon: Phone,
    label: 'Reservations',
    value: '+994 12 555 01 01',
  },
  {
    icon: AtSign,
    label: 'Email',
    value: 'reservations@caspianhorizon.az',
  },
  {
    icon: Clock3,
    label: 'Front desk',
    value: 'Open 24 hours, every day',
  },
]

export function ContactPage() {
  useSeo({
    title: 'Contact',
    description:
      'Contact the Caspian Horizon Hotel concierge in Baku for reservations, airport transfers, and group stays.',
    path: '/contact',
  })

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [submitMessage, { isLoading: sending }] = useSubmitContactMessageMutation()

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (
      name.trim().length < 2 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      message.trim().length < 10
    ) {
      toast.error('Please enter your name, a valid email, and a message of at least 10 characters.')
      return
    }

    try {
      await submitMessage({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      }).unwrap()
      toast.success('Thank you — your message has reached our concierge.')
      setName('')
      setEmail('')
      setSubject('')
      setMessage('')
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Unable to send your message. Please try again.'))
    }
  }

  return (
    <div>
      <section className="border-b border-border bg-ivory">
        <div className="container py-12 md:py-16">
          <Badge variant="gold" className="mb-4">
            Concierge
          </Badge>
          <h1 className="font-serif text-4xl font-semibold text-navy md:text-5xl">
            Contact us
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">
            Whether you are planning a stay, an event, or simply want to know
            which suite catches the best sunrise, our team is here to help.
          </p>
        </div>
      </section>

      <section className="container py-12 md:py-16">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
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
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                        {item.label}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-navy">
                        {item.value}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          <Card className="border-border/70">
            <CardContent className="p-5 sm:p-7">
              <h2 className="font-serif text-2xl font-semibold text-navy">
                Send a note
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                We usually respond within a few hours.
              </p>
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="contact-name">Your name</Label>
                    <Input
                      id="contact-name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Full name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contact-email">Email address</Label>
                    <Input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@example.com"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-subject">Subject <span className="font-normal text-muted-foreground">(optional)</span></Label>
                  <Input
                    id="contact-subject"
                    value={subject}
                    onChange={(event) => setSubject(event.target.value)}
                    placeholder="How can we help?"
                    maxLength={200}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-message">Message</Label>
                  <Textarea
                    id="contact-message"
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    placeholder="How can we help?"
                    rows={6}
                    maxLength={2000}
                  />
                </div>
                <Button type="submit" variant="gold" disabled={sending}>
                  {sending ? 'Sending…' : 'Send message'}
                  {sending ? (
                    <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="ml-2 h-4 w-4" />
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  )
}
