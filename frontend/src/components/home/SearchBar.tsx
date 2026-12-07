import { useState, type FormEvent } from 'react'
import { BedDouble, CalendarDays, Search, Users } from 'lucide-react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  getDefaultStay,
  isValidStay,
  normalizeStay,
  toDateInputValue,
} from '@/lib/format'
import { Label } from '@/components/ui/label'
import { EASE_LUXE } from '@/lib/motion'
import { openDatePicker } from '@/lib/dateInput'
import type { RoomType } from '@/types'

const ROOM_TYPES: Array<RoomType | 'All'> = [
  'All',
  'Standard',
  'Deluxe',
  'Suite',
  'Penthouse',
]

export function SearchBar() {
  const navigate = useNavigate()
  const defaults = getDefaultStay()
  const [checkIn, setCheckIn] = useState(defaults.checkIn)
  const [checkOut, setCheckOut] = useState(defaults.checkOut)
  const [guests, setGuests] = useState(2)
  const [roomType, setRoomType] = useState<RoomType | 'All'>('All')
  const today = toDateInputValue(new Date())

  const updateCheckIn = (value: string) => {
    const next = normalizeStay(value, checkOut)
    setCheckIn(next.checkIn)
    setCheckOut(next.checkOut)
  }

  const updateCheckOut = (value: string) => {
    const next = normalizeStay(checkIn, value)
    setCheckIn(next.checkIn)
    setCheckOut(next.checkOut)
  }

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!isValidStay(checkIn, checkOut)) {
      toast.error('Check-out must be after check-in.')
      return
    }

    const params = new URLSearchParams({
      checkIn,
      checkOut,
      guests: String(guests),
    })

    if (roomType !== 'All') {
      params.set('type', roomType)
    }

    navigate(`/rooms?${params.toString()}`)
  }

  return (
    <motion.form
      id="booking-bar"
      onSubmit={handleSearch}
      aria-label="Check room availability"
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.45, ease: EASE_LUXE }}
      className="glass grid scroll-mt-24 gap-3 rounded-2xl p-4 shadow-luxury-lg sm:p-5 lg:grid-cols-[1fr_1fr_0.7fr_0.85fr_auto]"
    >
      <div className="space-y-2">
        <Label htmlFor="home-check-in" className="flex items-center gap-2 text-navy">
          <CalendarDays className="h-4 w-4 text-accent" />
          Check-in
        </Label>
        <input
          id="home-check-in"
          type="date"
          min={today}
          value={checkIn}
          onChange={(event) => updateCheckIn(event.target.value)}
          className="h-11 w-full rounded-md border border-input bg-white/90 px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          onClick={openDatePicker}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="home-check-out" className="flex items-center gap-2 text-navy">
          <CalendarDays className="h-4 w-4 text-accent" />
          Check-out
        </Label>
        <input
          id="home-check-out"
          type="date"
          min={checkIn || today}
          value={checkOut}
          onChange={(event) => updateCheckOut(event.target.value)}
          className="h-11 w-full rounded-md border border-input bg-white/90 px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          onClick={openDatePicker}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="home-guests" className="flex items-center gap-2 text-navy">
          <Users className="h-4 w-4 text-accent" />
          Guests
        </Label>
        <input
          id="home-guests"
          type="number"
          min={1}
          max={8}
          value={guests}
          onChange={(event) => setGuests(Number(event.target.value))}
          className="h-11 w-full rounded-md border border-input bg-white/90 px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="space-y-2">
        <Label className="flex items-center gap-2 text-navy">
          <BedDouble className="h-4 w-4 text-accent" />
          Room type
        </Label>
        <Select
          value={roomType}
          onValueChange={(value) => setRoomType(value as RoomType | 'All')}
        >
          <SelectTrigger className="h-11 border-input bg-white/90">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ROOM_TYPES.map((type) => (
              <SelectItem key={type} value={type}>
                {type === 'All' ? 'All suites' : type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-end">
        <Button type="submit" variant="gold" size="lg" className="w-full lg:w-auto">
          <Search className="mr-2 h-4 w-4" />
          Check availability
        </Button>
      </div>
    </motion.form>
  )
}




