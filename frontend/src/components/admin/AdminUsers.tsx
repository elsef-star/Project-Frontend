import { useState } from 'react'
import {
  Loader2,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { getApiErrorMessage } from '@/lib/errors'
import { formatDate } from '@/lib/format'
import { useGetAllUsersQuery, useUpdateUserRoleMutation } from '@/store/api/adminApi'
import { useAppSelector } from '@/store/hooks'
import type { User, UserRole } from '@/types'

export function AdminUsers() {
  const currentUser = useAppSelector((state) => state.auth.user)
  const { data: users, isLoading, isError, refetch } = useGetAllUsersQuery()
  const [updateRole] = useUpdateUserRoleMutation()
  const [busyId, setBusyId] = useState<string | null>(null)

  const changeRole = async (user: User, role: UserRole) => {
    setBusyId(user.id)

    try {
      await updateRole({ id: user.id, role }).unwrap()
      toast.success(
        role === 'admin'
          ? `${user.name} is now an administrator.`
          : `${user.name} is now a standard guest.`
      )
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Unable to change this user role.'))
    } finally {
      setBusyId(null)
    }
  }

  const admins = users?.filter((user) => user.role === 'admin').length ?? 0
  const guests = users?.filter((user) => user.role === 'user').length ?? 0

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-serif text-3xl font-semibold text-navy">
            Manage Users
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Promote trusted staff or return accounts to guest access.
          </p>
        </div>
        <div className="flex gap-2">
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
        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-3 p-6">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="h-14 animate-pulse rounded-lg bg-muted" />
              ))}
            </div>
          ) : null}

          {isError ? (
            <div className="flex flex-col items-center gap-3 py-14 text-center">
              <p className="text-sm text-muted-foreground">
                Unable to load user accounts.
              </p>
              <Button variant="outline" onClick={() => refetch()}>
                Try again
              </Button>
            </div>
          ) : null}

          {!isLoading && !isError && users && users.length === 0 ? (
            <p className="py-16 text-center text-sm text-muted-foreground">
              No user accounts found.
            </p>
          ) : null}

          {!isLoading && !isError && users && users.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Guest</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => {
                    const isCurrentUser = user.id === currentUser?.id
                    const busy = busyId === user.id

                    return (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-xs font-bold text-navy">
                              {user.name.charAt(0).toUpperCase()}
                            </span>
                            <div>
                              <p className="font-semibold text-navy">
                                {user.name}
                                {isCurrentUser ? (
                                  <span className="ml-2 text-[10px] font-medium uppercase tracking-wide text-accent">
                                    You
                                  </span>
                                ) : null}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {formatDate(user.createdAt)}
                        </TableCell>
                        <TableCell>
                          <Badge variant={user.role === 'admin' ? 'gold' : 'secondary'}>
                            {user.role === 'admin' ? 'Administrator' : 'Guest'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex justify-end">
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={busy || isCurrentUser}
                              onClick={() =>
                                changeRole(
                                  user,
                                  user.role === 'admin' ? 'user' : 'admin'
                                )
                              }
                            >
                              {busy ? (
                                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                              ) : user.role === 'admin' ? (
                                <UserRound className="mr-1.5 h-3.5 w-3.5" />
                              ) : (
                                <ShieldCheck className="mr-1.5 h-3.5 w-3.5" />
                              )}
                              {user.role === 'admin' ? 'Set as guest' : 'Make admin'}
                            </Button>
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
        Your own account role cannot be changed while signed in. Administrators have
        access to bookings, rooms, users, and analytics.
      </p>
    </div>
  )
}
