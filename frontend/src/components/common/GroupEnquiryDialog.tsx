import { useEffect, useState, type FormEvent } from 'react'
import { CheckCircle2, Loader2, Send } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { openDatePicker } from '@/lib/dateInput'
import { OPEN_GROUP_ENQUIRY_EVENT } from '@/lib/enquiry'
import { getDefaultStay, normalizeStay, toDateInputValue } from '@/lib/format'

type EnquiryType = 'Conference' | 'Wedding' | 'Long Stay 14+ nights'

interface EnquiryForm {
  name: string
  email: string
  phone: string
  checkIn: string
  checkOut: string
  guests: string
  eventType: EnquiryType
  notes: string
}

const defaults = getDefaultStay()

const EMPTY_FORM: EnquiryForm = {
  name: '',
  email: '',
  phone: '',
  checkIn: defaults.checkIn,
  checkOut: defaults.checkOut,
  guests: '20',
  eventType: 'Conference',
  notes: '',
}

export function GroupEnquiryDialog() {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<EnquiryForm>(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [reference, setReference] = useState<string | null>(null)
  const today = toDateInputValue(new Date())

  useEffect(() => {
    const handleOpen = () => {
      setReference(null)
      setForm({ ...EMPTY_FORM })
      setOpen(true)
    }

    window.addEventListener(OPEN_GROUP_ENQUIRY_EVENT, handleOpen)

    return () => {
      window.removeEventListener(OPEN_GROUP_ENQUIRY_EVENT, handleOpen)
    }
  }, [])

  const updateField = <K extends keyof EnquiryForm>(
    key: K,
    value: EnquiryForm[K]
  ) => {
    setForm((current) => {
      if (key === 'checkIn' || key === 'checkOut') {
        const next = normalizeStay(
          key === 'checkIn' ? value : current.checkIn,
          key === 'checkOut' ? value : current.checkOut
        )
        return { ...current, checkIn: next.checkIn, checkOut: next.checkOut }
      }

      return { ...current, [key]: value }
    })
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!form.name.trim() || !form.email.trim() || !form.phone.trim()) {
      toast.error('Please add your name, email, and phone number.')
      return
    }

    if (!form.checkIn || !form.checkOut || form.checkOut <= form.checkIn) {
      toast.error('Please select a check-out date after your arrival date.')
      return
    }

    const guests = Number(form.guests)

    if (!Number.isInteger(guests) || guests < 1) {
      toast.error('Please enter a valid guest count.')
      return
    }

    setSubmitting(true)

    await new Promise((resolve) => window.setTimeout(resolve, 650))

    const nextReference = `GRP-${Date.now().toString().slice(-6)}`
    setReference(nextReference)
    setSubmitting(false)
    toast.success('Group enquiry received. Our events team will be in touch.')
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        {reference ? (
          <div className="py-4 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-7 w-7" />
            </span>
            <DialogTitle className="mt-5 text-3xl">
              Your enquiry is with our events team.
            </DialogTitle>
            <DialogDescription className="mx-auto mt-3 max-w-md">
              Reference {reference}. A dedicated events manager will reply within
              one business hour with availability, group rates, and a tailored
              proposal.
            </DialogDescription>
            <div className="mx-auto mt-5 max-w-sm rounded-xl border border-border bg-ivory p-4 text-left text-xs leading-6 text-muted-foreground">
              <p>
                <span className="font-semibold text-navy">Event:</span>{' '}
                {form.eventType}
              </p>
              <p>
                <span className="font-semibold text-navy">Dates:</span>{' '}
                {form.checkIn} to {form.checkOut}
              </p>
              <p>
                <span className="font-semibold text-navy">Guests:</span>{' '}
                {form.guests}
              </p>
            </div>
            <Button
              type="button"
              variant="gold"
              className="mt-6"
              onClick={() => setOpen(false)}
            >
              Close
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Groups, events &amp; extended stays</DialogTitle>
              <DialogDescription>
                Tell us what you are planning. Our events team will confirm
                availability and prepare a tailored proposal.
              </DialogDescription>
            </DialogHeader>

            <form
              onSubmit={handleSubmit}
              aria-label="Groups, events, and extended stay enquiry"
              className="space-y-4"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="enquiry-name">Contact name *</Label>
                  <Input
                    id="enquiry-name"
                    value={form.name}
                    onChange={(event) => updateField('name', event.target.value)}
                    placeholder="Your full name"
                    autoComplete="name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="enquiry-email">Email *</Label>
                  <Input
                    id="enquiry-email"
                    type="email"
                    value={form.email}
                    onChange={(event) => updateField('email', event.target.value)}
                    placeholder="you@company.com"
                    autoComplete="email"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="enquiry-phone">Phone / WhatsApp *</Label>
                  <Input
                    id="enquiry-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(event) => updateField('phone', event.target.value)}
                    placeholder="+994 ..."
                    autoComplete="tel"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Event type</Label>
                  <Select
                    value={form.eventType}
                    onValueChange={(value) =>
                      updateField('eventType', value as EnquiryType)
                    }
                  >
                    <SelectTrigger aria-label="Event type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Conference">Conference</SelectItem>
                      <SelectItem value="Wedding">Wedding</SelectItem>
                      <SelectItem value="Long Stay 14+ nights">
                        Long Stay 14+ nights
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="enquiry-check-in">Arrival date</Label>
                  <Input
                    id="enquiry-check-in"
                    type="date"
                    min={today}
                    value={form.checkIn}
                    onChange={(event) =>
                      updateField('checkIn', event.target.value)
                    }
                    onClick={openDatePicker}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="enquiry-check-out">Departure date</Label>
                  <Input
                    id="enquiry-check-out"
                    type="date"
                    min={form.checkIn || today}
                    value={form.checkOut}
                    onChange={(event) =>
                      updateField('checkOut', event.target.value)
                    }
                    onClick={openDatePicker}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="enquiry-guests">Estimated guests</Label>
                  <Input
                    id="enquiry-guests"
                    type="number"
                    min={1}
                    value={form.guests}
                    onChange={(event) =>
                      updateField('guests', event.target.value)
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="enquiry-notes">Tell us about your plans</Label>
                <Textarea
                  id="enquiry-notes"
                  rows={3}
                  value={form.notes}
                  onChange={(event) => updateField('notes', event.target.value)}
                  placeholder="Meeting space, dining, room block, accessibility requirementsâ€¦"
                />
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpen(false)}
                  disabled={submitting}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="gold" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Sending enquiryâ€¦
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-4 w-4" />
                      Request a proposal
                    </>
                  )}
                </Button>
              </DialogFooter>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}





