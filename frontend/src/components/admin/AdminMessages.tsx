import { useState } from 'react'
import {
  Check,
  Eye,
  Loader2,
  Mail,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import { formatDate } from '@/lib/format'
import {
  useDeleteMessageMutation,
  useGetAdminMessagesQuery,
  useMarkMessageReadMutation,
} from '@/store/api/contactApi'
import type { ContactMessage } from '@/types'

type MessageFilter = 'all' | 'unread'

const FILTERS: Array<{ id: MessageFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
]

function replyHref(message: ContactMessage): string {
  const subject = encodeURIComponent(`Re: ${message.subject}`)
  const body = encodeURIComponent(
    `\n\n--- Original message ---\nFrom: ${message.name} <${message.email}>\n${message.message}`
  )
  return `mailto:${message.email}?subject=${subject}&body=${body}`
}

export function AdminMessages() {
  const { data, isLoading, isError, refetch } = useGetAdminMessagesQuery()
  const [markMessageRead] = useMarkMessageReadMutation()
  const [deleteMessage, { isLoading: isDeleting }] = useDeleteMessageMutation()

  const [filter, setFilter] = useState<MessageFilter>('all')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const messages = data?.messages ?? []
  const unreadCount = data?.unreadCount ?? 0
  const normalizedQuery = query.trim().toLowerCase()
  const visibleMessages = messages.filter((message) => {
    if (filter === 'unread' && message.isRead) {
      return false
    }

    if (!normalizedQuery) {
      return true
    }

    return [message.name, message.email, message.subject, message.message].some(
      (value) => value.toLowerCase().includes(normalizedQuery)
    )
  })
  const selected = messages.find((message) => message.id === selectedId) ?? null

  const handleToggleRead = async (message: ContactMessage) => {
    setBusyId(message.id)

    try {
      await markMessageRead({ id: message.id, isRead: !message.isRead }).unwrap()
      toast.success(
        message.isRead ? 'Message marked as unread.' : 'Message marked as read.'
      )
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Unable to update this message.'))
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) {
      return
    }

    try {
      await deleteMessage(deleteTarget.id).unwrap()
      toast.success('Message deleted.')
      if (selectedId === deleteTarget.id) {
        setSelectedId(null)
      }
      setDeleteTarget(null)
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Unable to delete this message.'))
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-navy">
            Contact messages
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {messages.length} total · {unreadCount} unread
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search messages"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <Button
            key={item.id}
            type="button"
            size="sm"
            variant={filter === item.id ? 'gold' : 'outline'}
            onClick={() => setFilter(item.id)}
          >
            {item.label}
            {item.id === 'unread' && unreadCount > 0 ? (
              <Badge variant="destructive" className="ml-2 px-1.5 py-0">
                {unreadCount}
              </Badge>
            ) : null}
          </Button>
        ))}
      </div>

      <Card className="border-border/70">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-3 p-5">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="h-14 animate-pulse rounded-lg bg-muted" />
              ))}
            </div>
          ) : null}

          {isError ? (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <p className="text-sm text-muted-foreground">
                Unable to load contact messages.
              </p>
              <Button variant="outline" onClick={() => refetch()}>
                Try again
              </Button>
            </div>
          ) : null}

          {!isLoading && !isError && visibleMessages.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              {query.trim() || filter === 'unread'
                ? 'No messages match your filters.'
                : 'No contact messages yet.'}
            </p>
          ) : null}

          {!isLoading && !isError && visibleMessages.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>From</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Received</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleMessages.map((message) => (
                    <TableRow
                      key={message.id}
                      className={message.isRead ? undefined : 'bg-amber-50/40'}
                    >
                      <TableCell>
                        <p className="text-sm font-medium text-navy">{message.name}</p>
                        <p className="text-xs text-muted-foreground">{message.email}</p>
                      </TableCell>
                      <TableCell className="max-w-[16rem] truncate text-sm">
                        {message.subject}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatDate(message.createdAt)}
                      </TableCell>
                      <TableCell>
                        {message.isRead ? (
                          <Badge variant="secondary">Read</Badge>
                        ) : (
                          <Badge variant="warning">Unread</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Read message"
                            title="Read message"
                            onClick={() => setSelectedId(message.id)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button asChild variant="ghost" size="icon-sm">
                            <a
                              href={replyHref(message)}
                              aria-label="Reply by email"
                              title="Reply by email"
                            >
                              <Mail className="h-4 w-4" />
                            </a>
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={message.isRead ? 'Mark as unread' : 'Mark as read'}
                            title={message.isRead ? 'Mark as unread' : 'Mark as read'}
                            disabled={busyId === message.id}
                            onClick={() => handleToggleRead(message)}
                          >
                            {busyId === message.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : message.isRead ? (
                              <RotateCcw className="h-4 w-4" />
                            ) : (
                              <Check className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Delete message"
                            title="Delete message"
                            onClick={() => setDeleteTarget(message)}
                          >
                            <Trash2 className="h-4 w-4 text-rose-600" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Dialog open={Boolean(selected)} onOpenChange={(open) => { if (!open) setSelectedId(null) }}>
        <DialogContent className="max-w-xl">
          {selected ? (
            <>
              <DialogHeader>
                <DialogTitle>{selected.subject}</DialogTitle>
                <DialogDescription>
                  Received {formatDate(selected.createdAt)} ·{' '}
                  {selected.isRead ? 'Read' : 'Unread'}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-3">
                <div className="rounded-xl border border-border bg-secondary/40 p-4 text-sm">
                  <p className="text-navy">{selected.name}</p>
                  <p className="text-muted-foreground">{selected.email}</p>
                </div>
                <div className="whitespace-pre-wrap rounded-xl border border-border bg-white p-4 text-sm leading-7 text-foreground">
                  {selected.message}
                </div>
              </div>
              <DialogFooter className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={busyId === selected.id}
                  onClick={() => handleToggleRead(selected)}
                >
                  {busyId === selected.id ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  {selected.isRead ? 'Mark unread' : 'Mark read'}
                </Button>
                <Button asChild variant="gold" size="sm">
                  <a href={replyHref(selected)}>
                    <Mail className="mr-2 h-4 w-4" />
                    Reply by email
                  </a>
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    setSelectedId(null)
                    setDeleteTarget(selected)
                  }}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => { if (!open && !isDeleting) setDeleteTarget(null) }}
        title="Delete this message?"
        description={
          deleteTarget
            ? `The message from ${deleteTarget.name} will be permanently removed. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete message"
        loading={isDeleting}
        onConfirm={handleDelete}
      />
    </div>
  )
}
