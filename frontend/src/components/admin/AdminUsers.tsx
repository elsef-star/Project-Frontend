import { ShieldCheck, UserRound } from 'lucide-react'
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
import { formatDate } from '@/lib/format'
import { useGetAllUsersQuery } from '@/store/api/adminApi'
import { useAppSelector } from '@/store/hooks'

export function AdminUsers() {
  const currentUser = useAppSelector((state) => state.auth.user)
  const { data: users, isLoading, isError, refetch } = useGetAllUsersQuery()

  const admins = users?.filter((user) => user.role === 'admin').length ?? 0
  const guests = users?.filter((user) => user.role === 'user').length ?? 0

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-serif text-3xl font-semibold text-navy">User Accounts</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Review registered guests and their access levels.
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
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-xs font-bold text-navy">
                            {user.name.charAt(0).toUpperCase()}
                          </span>
                          <div>
                            <p className="font-semibold text-navy">
                              {user.name}
                              {user.id === currentUser?.id ? (
                                <span className="ml-2 text-[10px] font-medium uppercase tracking-wide text-accent">
                                  You
                                </span>
                              ) : null}
                            </p>
                            <p className="text-xs text-muted-foreground">{user.email}</p>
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
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground">
        Administrator access is provisioned by the server configuration and cannot be
        changed from this dashboard.
      </p>
    </div>
  )
}
