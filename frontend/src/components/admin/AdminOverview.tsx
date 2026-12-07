import { motion } from 'framer-motion'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  CalendarCheck,
  Clock3,
  DollarSign,
  DoorOpen,
  Percent,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { AnimatedNumber } from '@/components/common/AnimatedNumber'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { formatDate, formatDateRange } from '@/lib/format'
import { useCurrency } from '@/hooks/useCurrency'
import { EASE_LUXE } from '@/lib/motion'
import { useGetAdminStatsQuery } from '@/store/api/adminApi'
import type { Booking, BookingStatus, RoomType } from '@/types'

function guestName(booking: Booking): string {
  return typeof booking.user === 'string' ? 'Guest' : booking.user.name
}

function roomTitle(booking: Booking): string {
  if (typeof booking.room === 'string') {
    return 'Reserved room'
  }

  return `${booking.room.title} Â· ${booking.room.roomNumber}`
}

const ROOM_COLORS: Record<RoomType, string> = {
  Standard: '#94A3B8',
  Deluxe: '#C5A059',
  Suite: '#0B132B',
  Penthouse: '#7C3AED',
}

const STATUS_META: Record<
  BookingStatus,
  { label: string; color: string }
> = {
  pending: { label: 'Pending', color: '#D97706' },
  confirmed: { label: 'Confirmed', color: '#059669' },
  cancelled: { label: 'Cancelled', color: '#E11D48' },
}

interface Kpi {
  label: string
  value: number
  prefix?: string
  suffix?: string
  decimals?: number
  note: string
  icon: LucideIcon
  tone: string
}

export function AdminOverview() {
  const { formatCurrency } = useCurrency()
    const { data: stats, isLoading, isError, refetch } = useGetAdminStatsQuery()

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-36 w-full rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    )
  }

  if (isError || !stats) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
          <p className="text-muted-foreground">
            We could not load the analytics dashboard.
          </p>
          <Button onClick={() => refetch()}>Try again</Button>
        </CardContent>
      </Card>
    )
  }

  const kpis: Kpi[] = [
    {
      label: 'Total Revenue',
      value: stats.totalRevenue,
      prefix: '$',
      note: 'Confirmed bookings',
      icon: DollarSign,
      tone: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Total Bookings',
      value: stats.totalBookings,
      note: `${stats.pendingBookings} pending review`,
      icon: CalendarCheck,
      tone: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Active Rooms',
      value: stats.activeRooms,
      note: 'Available to book',
      icon: DoorOpen,
      tone: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'Occupancy Rate',
      value: stats.occupancyRate,
      suffix: '%',
      decimals: 1,
      note: 'Current confirmed stays',
      icon: Percent,
      tone: 'bg-violet-50 text-violet-600',
    },
  ]

  const revenueData = stats.revenueByType.map((entry) => ({
    name: entry.type,
    revenue: entry.revenue,
    bookings: entry.bookings,
  }))

  const occupiedRooms = Math.round(
    (stats.activeRooms * stats.occupancyRate) / 100
  )
  const availableRooms = Math.max(stats.activeRooms - occupiedRooms, 0)
  const occupancyData = [
    { name: 'Occupied', value: occupiedRooms, color: '#C5A059' },
    { name: 'Available', value: availableRooms, color: '#E5E7EB' },
  ]
  const statusTotal = stats.statusBreakdown.reduce(
    (sum, entry) => sum + entry.count,
    0
  )

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-semibold text-navy">
          Overview &amp; Analytics
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          A live pulse of revenue, occupancy, and the latest arrivals.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi, index) => {
          const Icon = kpi.icon

          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                delay: index * 0.07,
                ease: EASE_LUXE,
              }}
            >
              <Card className="h-full border-border/70 transition-shadow duration-300 hover:shadow-luxury">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
                        {kpi.label}
                      </p>
                      <p className="mt-3 font-serif text-3xl font-semibold text-navy">
                        <AnimatedNumber
                          value={kpi.value}
                          prefix={kpi.prefix}
                          suffix={kpi.suffix}
                          decimals={kpi.decimals}
                        />
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {kpi.note}
                      </p>
                    </div>
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-full ${kpi.tone}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.55fr_0.85fr]">
        <Card className="border-border/70">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="text-xl">Revenue by room type</CardTitle>
              <CardDescription>
                Confirmed revenue across the collection.
              </CardDescription>
            </div>
            <Badge variant="secondary" className="gap-1.5">
              <DollarSign className="h-3 w-3" />
              Confirmed
            </Badge>
          </CardHeader>
          <CardContent>
            {revenueData.length > 0 ? (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={revenueData}
                    margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#E5E7EB"
                    />
                    <XAxis
                      dataKey="name"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 11, fill: '#6B7280' }}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 11, fill: '#6B7280' }}
                      tickFormatter={(value) => `$${Math.round(Number(value) / 1000)}k`}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(197, 160, 89, 0.08)' }}
                      contentStyle={{
                        borderRadius: 12,
                        border: '1px solid #E5E7EB',
                        fontSize: 12,
                      }}
                      formatter={(value) => [formatCurrency(Number(value)), 'Revenue']}
                    />
                    <Bar dataKey="revenue" radius={[6, 6, 0, 0]}>
                      {revenueData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={ROOM_COLORS[entry.name] ?? '#C5A059'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">
                Revenue analytics will appear after your first confirmed booking.
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/70">
          <CardHeader>
            <CardTitle className="text-xl">Occupancy status</CardTitle>
            <CardDescription>
              Occupied rooms against all active rooms right now.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative h-[210px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={occupancyData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={64}
                    outerRadius={92}
                    paddingAngle={2}
                    strokeWidth={0}
                  >
                    {occupancyData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: '1px solid #E5E7EB',
                      fontSize: 12,
                    }}
                    formatter={(value) => [`${value} rooms`, '']}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <p className="font-serif text-4xl font-semibold text-navy">
                  {stats.occupancyRate}%
                </p>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                  Occupied
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-lg bg-secondary/60 p-2.5 text-center">
                <p className="font-serif text-xl font-semibold text-navy">
                  {occupiedRooms}
                </p>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Occupied
                </p>
              </div>
              <div className="rounded-lg bg-secondary/60 p-2.5 text-center">
                <p className="font-serif text-xl font-semibold text-navy">
                  {availableRooms}
                </p>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Available
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              {(['pending', 'confirmed', 'cancelled'] as BookingStatus[]).map(
                (status) => {
                  const entry = stats.statusBreakdown.find(
                    (item) => item.status === status
                  )
                  const count = entry?.count ?? 0
                  const percent =
                    statusTotal > 0 ? Math.round((count / statusTotal) * 100) : 0

                  return (
                    <div key={status}>
                      <div className="mb-1 flex items-center justify-between text-[11px] font-semibold">
                        <span className="text-muted-foreground">
                          {STATUS_META[status].label}
                        </span>
                        <span className="text-navy">{count}</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{
                            width: `${percent}%`,
                            backgroundColor: STATUS_META[status].color,
                          }}
                        />
                      </div>
                    </div>
                  )
                }
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_0.8fr]">
        <Card className="border-border/70">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="text-xl">Recent bookings</CardTitle>
              <CardDescription>The five most recent reservations.</CardDescription>
            </div>
            <Badge variant="secondary" className="gap-1.5">
              <Clock3 className="h-3 w-3" />
              Latest
            </Badge>
          </CardHeader>
          <CardContent className="space-y-3">
            {stats.recentBookings.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No bookings yet. Your first reservation will appear here.
              </p>
            ) : null}

            {stats.recentBookings.map((booking) => (
              <div
                key={booking._id}
                className="flex flex-col gap-3 rounded-xl border border-border/70 bg-white p-4 transition-colors hover:border-accent/40 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-xs font-bold text-navy">
                    {guestName(booking).charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-navy">
                      {guestName(booking)}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {roomTitle(booking)}
                    </p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {formatDateRange(booking.checkIn, booking.checkOut)} Â·{' '}
                      {booking.guests} {booking.guests === 1 ? 'guest' : 'guests'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                  <StatusBadge status={booking.status} />
                  <p className="text-sm font-semibold text-navy">
                    {formatCurrency(booking.totalPrice)}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="border-border/70 bg-navy text-ivory">
            <CardContent className="flex items-center gap-4 p-5">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-champagne">
                <Users className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-ivory/55">
                  Registered guests
                </p>
                <p className="mt-1 font-serif text-3xl font-semibold text-ivory">
                  <AnimatedNumber value={stats.totalUsers} />
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/70">
            <CardContent className="p-5">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
                Pending review
              </p>
              <p className="mt-1 font-serif text-3xl font-semibold text-navy">
                <AnimatedNumber value={stats.pendingBookings} />
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Reservations awaiting confirmation
              </p>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-secondary">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{
                    width:
                      stats.totalBookings > 0
                        ? `${Math.min(
                            100,
                            (stats.pendingBookings / stats.totalBookings) * 100
                          )}%`
                        : '0%',
                  }}
                  transition={{ duration: 0.8, ease: EASE_LUXE }}
                  className="h-full rounded-full bg-amber-500"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/70">
            <CardContent className="p-5">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
                Collection mix
              </p>
              <div className="mt-3 space-y-2">
                {stats.revenueByType.map((entry) => (
                  <div
                    key={entry.type}
                    className="flex items-center justify-between text-xs"
                  >
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: ROOM_COLORS[entry.type] }}
                      />
                      {entry.type}
                    </span>
                    <span className="font-semibold text-navy">
                      {entry.bookings}
                    </span>
                  </div>
                ))}
                {stats.revenueByType.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    No confirmed stays yet.
                  </p>
                ) : null}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <p className="text-right text-xs text-muted-foreground">
        Dashboard refreshed {formatDate(new Date())}
      </p>
    </div>
  )
}




