import { useState } from 'react'
import {
  CalendarCheck,
  DoorOpen,
  LayoutDashboard,
  Mail,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { AdminBookings } from '@/components/admin/AdminBookings'
import { AdminMessages } from '@/components/admin/AdminMessages'
import { AdminOverview } from '@/components/admin/AdminOverview'
import { AdminRooms } from '@/components/admin/AdminRooms'
import { AdminUsers } from '@/components/admin/AdminUsers'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { useGetAdminSupportThreadsQuery } from '@/store/api/contactApi'
import { useAppSelector } from '@/store/hooks'

type AdminSection = 'overview' | 'bookings' | 'rooms' | 'users' | 'messages'

const NAV_ITEMS: Array<{
  id: AdminSection
  label: string
  icon: typeof LayoutDashboard
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'bookings', label: 'Bookings', icon: CalendarCheck },
  { id: 'rooms', label: 'Rooms', icon: DoorOpen },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'messages', label: 'Messages', icon: Mail },
]

export function AdminDashboardPage() {
  const user = useAppSelector((state) => state.auth.user)
  const [section, setSection] = useState<AdminSection>('overview')
  const { data: supportData } = useGetAdminSupportThreadsQuery()
  const unreadCount = supportData?.unreadCount ?? 0

  return (
    <div className="min-h-screen bg-ivory">
      <div className="container py-8 md:py-10">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Badge variant="gold" className="mb-3 gap-1.5">
              <ShieldCheck className="h-3 w-3" />
              Administration
            </Badge>
            <h1 className="font-serif text-4xl font-semibold text-navy md:text-5xl">
              Hotel Control Room
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Welcome back, {user?.name ?? 'Administrator'}. Manage every detail
              of the Caspian Horizon operation.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-white px-4 py-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
              Signed in as
            </p>
            <p className="mt-0.5 text-sm font-semibold text-navy">
              {user?.email ?? '—'}
            </p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[230px_1fr]">
          <aside>
            <Card className="border-border/70 lg:sticky lg:top-24">
              <CardContent className="p-2">
                <nav className="grid grid-cols-2 gap-1 sm:grid-cols-4 lg:grid-cols-1">
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon
                    const active = section === item.id

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSection(item.id)}
                        className={`flex items-center justify-start gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                          active
                            ? 'bg-navy text-ivory shadow-sm'
                            : 'text-muted-foreground hover:bg-secondary hover:text-navy'
                        }`}
                        aria-current={active ? 'page' : undefined}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            active ? 'text-champagne' : 'text-accent'
                          }`}
                        />
                        {item.label}
                        {item.id === 'messages' && unreadCount > 0 ? (
                          <span className="ml-auto rounded-full bg-destructive px-1.5 py-0.5 text-[10px] font-bold leading-none text-destructive-foreground">
                            {unreadCount}
                          </span>
                        ) : null}
                      </button>
                    )
                  })}
                </nav>
                <div className="mt-2 hidden rounded-xl bg-ivory p-3 lg:block">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                    House note
                  </p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    Confirm pending stays promptly to keep availability accurate
                    across the site.
                  </p>
                </div>
              </CardContent>
            </Card>
          </aside>

          <div className="min-w-0">
            {section === 'overview' ? <AdminOverview /> : null}
            {section === 'bookings' ? <AdminBookings /> : null}
            {section === 'rooms' ? <AdminRooms /> : null}
            {section === 'users' ? <AdminUsers /> : null}
            {section === 'messages' ? <AdminMessages /> : null}
          </div>
        </div>
      </div>
    </div>
  )
}
