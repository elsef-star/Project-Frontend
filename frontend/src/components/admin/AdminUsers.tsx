import { useState } from 'react'
import {
  Ban,
  CheckCircle2,
  History,
  Loader2,
  Search,
  ShieldCheck,
  Trash2,
  UserRound,
} from 'lucide-react'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { getApiErrorMessage } from '@/lib/errors'
import { formatDateRange } from '@/lib/format'
import { useCurrency } from '@/hooks/useCurrency'
import {
  useDeleteUserMutation,
  useGetAllUsersQuery,
  useGetUserBookingsQuery,
  useToggleUserBlockMutation,
} from '@/store/api/adminApi'
import { useAppSelector } from '@/store/hooks'
import type { Booking, User } from '@/types'

type StatusFilter = 'all' | 'active' | 'blocked'

const FILTERS: Array<{ id: StatusFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'blocked', label: 'Blocked' },
]

function bookingRoomLabel(booking: Booking): string {
  if (typeof booking.room === 'string') {
    return 'Room details unavailable'
  }

  return `${booking.room.roomNumber} Â· ${booking.room.title}`
}

function UserHistoryDialog({ user, onOpenChange }: { user: User; onOpenChange: (open: boolean) => void }) {
  const { formatCurrency } = useCurrency()
  const { data, isLoading, isError, refetch } = useGetUserBookingsQuery(user.id)

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] w-[calc(100%-2rem)] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{user.name}â€™s stay history</DialogTitle>
          <DialogDescription>
            All reservations associated with {user.email}.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="space-y-3 py-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="h-16 animate-pulse rounded-lg bg-muted" />
            ))}
          </div>
        ) : null}

        {isError ? (
          <div className="flex flex-col items-center gap-3 py-10 text-center">
            <p className="text-sm text-muted-foreground">Unable to load stay history.</p>
            <Button variant="outline" onClick={() => refetch()}>
              Try again
            </Button>
          </div>
        ) : null}

        {data ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-border bg-secondary/40 p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                  Bookings
                </p>
                <p className="mt-1 font-serif text-2xl font-semibold text-navy">
                  {data.bookingCount}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-secondary/40 p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                  Total spend
                </p>
                <p className="mt-1 font-serif text-2xl font-semibold text-navy">
                  {formatCurrency(data.totalSpend)}
                </p>
              </div>
            </div>

            {data.bookings.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">
                This guest has no reservations yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Suite</TableHead>
                      <TableHead>Dates</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.bookings.map((booking) => (
                      <TableRow key={booking._id}>
                        <TableCell className="max-w-[14rem] truncate text-sm font-medium text-navy">
                          {bookingRoomLabel(booking)}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                          {formatDateRange(booking.checkIn, booking.checkOut)}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={booking.status} />
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-right text-sm font-semibold text-navy">
                          {formatCurrency(booking.totalPrice)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

export function AdminUsers() {
  const currentUser = useAppSelector((state) => state.auth.user)
  const { data: users, isLoading, isError, refetch } = useGetAllUsersQuery()
  const [toggleBlock, { isLoading: isToggling }] = useToggleUserBlockMutation()
  const [deleteUser, { isLoading: isDeleting }] = useDeleteUserMutation()
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [historyUser, setHistoryUser] = useState<User | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const normalizedQuery = query.trim().toLowerCase()
  const filteredUsers = users?.filter((user) => {
    const matchesQuery =
      !normalizedQuery ||
      user.name.toLowerCase().includes(normalizedQuery) ||
      user.email.toLowerCase().includes(normalizedQuery)
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'blocked' ? Boolean(user.isBlocked) : !user.isBlocked)

    return matchesQuery && matchesStatus
  })

  const admins = users?.filter((user) => user.role === 'admin').length ?? 0
  const guests = users?.filter((user) => user.role === 'user').length ?? 0

  const handleToggleBlock = async (user: User) => {
    setBusyId(user.id)

    try {
      await toggleBlock({ id: user.id, isBlocked: !user.isBlocked }).unwrap()
      toast.success(
        user.isBlocked
          ? `${user.name} can sign in again.`
          : `${user.name} has been suspended.`
      )
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Unable to update this account.'))
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) {
      return
    }

    setBusyId(deleteTarget.id)

    try {
      await deleteUser(deleteTarget.id).unwrap()
      toast.success(`${deleteTarget.name}â€™s account was deleted.`)
      setDeleteTarget(null)
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Unable to delete this account.'))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-serif text-3xl font-semibold text-navy">User Accounts</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Search guests, suspend accounts, and review their stay history.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant="gold" className="gap-1.5">
            <ShieldCheck className="h-3 w-3" />
            {admins} admins
          </Badge>
          <Badge variant="secondary" className="gap-1.5">
            <UserRound className="h-3 w-3" />
            {guests} guests
          </Badge>
        </div>
      </div>

      <Card className="overflow-hidden border-border/70">
        <CardContent className="p-4 sm:p-5">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by name or email"
                className="pl-9"
                aria-label="Search users by name or email"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {FILTERS.map((filter) => (
                <Button
                  key={filter.id}
                  type="button"
                  size="sm"
                  variant={statusFilter === filter.id ? 'gold' : 'outline'}
                  onClick={() => setStatusFilter(filter.id)}
                >
                  {filter.label}
                </Button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-3 py-2">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="h-14 animate-pulse rounded-lg bg-muted" />
              ))}
            </div>
          ) : null}

          {isError ? (
            <div className="flex flex-col items-center gap-3 py-14 text-center">
              <p className="text-sm text-muted-foreground">Unable to load user accounts.</p>
              <Button variant="outline" onClick={() => refetch()}>
                Try again
              </Button>
            </div>
          ) : null}

          {!isLoading && !isError && filteredUsers?.length === 0 ? (
            <p className="py-16 text-center text-sm text-muted-foreground">
              No accounts match your search.
            </p>
          ) : null}

          {!isLoading && !isError && filteredUsers && filteredUsers.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Guest</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user) => {
                    const isCurrentUser = user.id === currentUser?.id
                    const isAdmin = user.role === 'admin'
                    const busy = busyId === user.id

                    return (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold text-navy">
                              {user.name.charAt(0).toUpperCase()}
                            </span>
                            <div className="min-w-0">
                              <p className="font-semibold text-navy">
                                {user.name}
                                {isCurrentUser ? (
                                  <span className="ml-2 text-[10px] font-medium uppercase tracking-wide text-accent">
                                    You
                                  </span>
                                ) : null}
                              </p>
                              <p className="max-w-[16rem] truncate text-xs text-muted-foreground">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <Badge variant={isAdmin ? 'gold' : 'secondary'}>
                            {isAdmin ? 'Administrator' : 'Guest'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={user.isBlocked ? 'destructive' : 'success'}>
                            {user.isBlocked ? 'Blocked' : 'Active'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              disabled={busy}
                              onClick={() => setHistoryUser(user)}
                              aria-label={`View ${user.name}â€™s booking history`}
                              title="View history"
                            >
                              <History className="h-4 w-4" />
                            </Button>
                            {!isAdmin ? (
                              <>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  disabled={busy || isToggling}
                                  onClick={() => handleToggleBlock(user)}
                                  aria-label={
                                    user.isBlocked
                                      ? `Unblock ${user.name}`
                                      : `Block ${user.name}`
                                  }
                                  title={user.isBlocked ? 'Unblock' : 'Block'}
                                >
                                  {busy ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                  ) : user.isBlocked ? (
                                    <CheckCircle2 className="h-4 w-4" />
                                  ) : (
                                    <Ban className="h-4 w-4" />
                                  )}
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  disabled={busy || isDeleting}
                                  onClick={() => setDeleteTarget(user)}
                                  aria-label={`Delete ${user.name}`}
                                  title="Delete user"
                                  className="text-rose-600 hover:text-rose-700"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </>
                            ) : null}
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground">
        Administrator accounts are provisioned from server environment variables and
        cannot be suspended, deleted, or promoted from this dashboard.
      </p>

      {historyUser ? (
        <UserHistoryDialog
          user={historyUser}
          onOpenChange={(open) => {
            if (!open) {
              setHistoryUser(null)
            }
          }}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null)
          }
        }}
        title="Delete this account?"
        description={`This permanently removes ${deleteTarget?.name ?? 'this guestâ€™s'} account and their bookings. This action cannot be undone.`}
        confirmLabel="Delete account"
        loading={isDeleting || Boolean(busyId && deleteTarget && busyId === deleteTarget.id)}
        onConfirm={handleDelete}
      />
    </div>
  )
}








