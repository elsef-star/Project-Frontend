import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Loader2,
  Mail,
  MailOpen,
  RefreshCcw,
  Send,
  XCircle,
} from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { getApiErrorMessage } from '@/lib/errors'
import { formatDate } from '@/lib/format'
import {
  useCloseSupportThreadMutation,
  useGetAdminSupportThreadsQuery,
  useMarkSupportThreadReadMutation,
  useReplyToSupportThreadMutation,
} from '@/store/api/contactApi'
import type { SupportThread } from '@/types'

type Filter = 'all' | 'open' | 'replied' | 'closed'
const FILTERS: Filter[] = ['all', 'open', 'replied', 'closed']

function statusLabel(status: SupportThread['status']) {
  if (status === 'replied') return 'Admin Replied'
  if (status === 'closed') return 'Closed'
  return 'Open'
}
function statusVariant(status: SupportThread['status']) {
  if (status === 'replied') return 'success' as const
  if (status === 'closed') return 'secondary' as const
  return 'warning' as const
}

export function AdminMessages() {
  const [filter, setFilter] = useState<Filter>('all')
  const { data, isLoading, isFetching, refetch } = useGetAdminSupportThreadsQuery(
    filter === 'all' ? undefined : { status: filter },
    { pollingInterval: 8000, refetchOnFocus: true }
  )
  const [replyToThread, { isLoading: replying }] = useReplyToSupportThreadMutation()
  const [markRead, { isLoading: marking }] = useMarkSupportThreadReadMutation()
  const [closeThread, { isLoading: closing }] = useCloseSupportThreadMutation()

  const threads = data?.threads ?? []
  const openCount = data?.openCount ?? 0
  const unreadCount = data?.unreadCount ?? 0
  const [activeId, setActiveId] = useState<string | null>(null)
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const autoMarkedRef = useRef<Set<string>>(new Set())
  const manuallyUnreadRef = useRef<Set<string>>(new Set())
  const active = useMemo(
    () => threads.find((t) => t.id === activeId) ?? threads[0] ?? null,
    [threads, activeId]
  )

  const autoMarkRead = async (thread: SupportThread | null) => {
    if (
      !thread?.adminUnread ||
      autoMarkedRef.current.has(thread.id) ||
      manuallyUnreadRef.current.has(thread.id)
    ) {
      return
    }

    autoMarkedRef.current.add(thread.id)

    try {
      await markRead({ id: thread.id, read: true }).unwrap()
    } catch (error) {
      autoMarkedRef.current.delete(thread.id)
      toast.error(getApiErrorMessage(error, 'Unable to mark this chat as read.'))
    }
  }

  useEffect(() => {
    if (active) {
      void autoMarkRead(active)
    }
    // Only react to the currently opened thread and its unread state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active?.id, active?.adminUnread])

  const handleToggleRead = async (thread: SupportThread) => {
    const read = !thread.adminUnread

    try {
      await markRead({ id: thread.id, read }).unwrap()
      if (read) {
        autoMarkedRef.current.add(thread.id)
        manuallyUnreadRef.current.delete(thread.id)
      } else {
        autoMarkedRef.current.delete(thread.id)
        manuallyUnreadRef.current.add(thread.id)
      }
      toast.success(read ? 'Marked as read.' : 'Marked as unread.')
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Unable to update read status.'))
    }
  }

  const handleReply = async (thread: SupportThread) => {
    const text = (drafts[thread.id] ?? '').trim()
    if (!text) return
    try {
      await replyToThread({ id: thread.id, message: text }).unwrap()
      setDrafts((d) => ({ ...d, [thread.id]: '' }))
      toast.success('Reply sent.')
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Unable to send reply.'))
    }
  }

  const handleClose = async (thread: SupportThread) => {
    try {
      await closeThread({
        id: thread.id,
        status: thread.status === 'closed' ? 'open' : 'closed',
      }).unwrap()
      toast.success(thread.status === 'closed' ? 'Chat reopened.' : 'Chat closed.')
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Unable to update chat status.'))
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-navy">Support inbox</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {threads.length} thread{threads.length === 1 ? '' : 's'} shown · {openCount} open · {unreadCount} unread
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
          <RefreshCcw className={`mr-2 h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Button key={f} type="button" size="sm" variant={filter === f ? 'gold' : 'outline'} onClick={() => setFilter(f)} className="capitalize">
            {f}
            {f === 'all' && unreadCount > 0 ? (
              <Badge variant="destructive" className="ml-2 px-1.5 py-0">{unreadCount}</Badge>
            ) : null}
            {f === 'open' && openCount > 0 ? (
              <Badge variant="secondary" className="ml-2 px-1.5 py-0">{openCount}</Badge>
            ) : null}
          </Button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <Card className="border-border/70">
          <CardContent className="p-2">
            {isLoading ? <p className="p-4 text-sm text-muted-foreground">Loading chats...</p> : null}
            {!isLoading && threads.length === 0 ? <p className="p-4 text-sm text-muted-foreground">No support chats.</p> : null}
            <div className="max-h-[36rem] space-y-1 overflow-y-auto">
              {threads.map((thread) => {
                const selected = (active?.id ?? null) === thread.id
                const last = thread.messages[thread.messages.length - 1]
                return (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => {
                      manuallyUnreadRef.current.delete(thread.id)
                      setActiveId(thread.id)
                      void autoMarkRead(thread)
                    }}
                    className={`w-full rounded-lg p-3 text-left transition-colors ${
                      selected
                        ? 'bg-navy text-ivory'
                        : thread.adminUnread
                          ? 'bg-champagne/15 hover:bg-champagne/25'
                          : 'hover:bg-secondary/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className={`truncate text-sm ${selected ? 'text-ivory' : 'text-navy'} ${thread.adminUnread ? 'font-bold' : 'font-semibold'}`}>
                        {thread.adminUnread ? (
                          <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-destructive align-middle" />
                        ) : null}
                        {thread.userName}
                      </p>
                      <Badge variant={selected ? 'outline' : statusVariant(thread.status)} className={selected ? 'border-white/30 text-ivory' : ''}>
                        {thread.status}
                      </Badge>
                    </div>
                    <p className={`mt-0.5 truncate text-xs ${selected ? 'text-ivory/75' : 'text-muted-foreground'}`}>{thread.subject}</p>
                    <p className={`mt-1 truncate text-xs ${selected ? 'text-ivory/60' : 'text-muted-foreground'}`}>
                      {last ? `${last.senderRole === 'admin' ? 'You' : thread.userName.split(' ')[0]}: ${last.text}` : 'No messages'}
                    </p>
                  </button>
                )
              })}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/70">
          <CardContent className="p-0">
            {!active ? (
              <div className="p-8 text-center text-sm text-muted-foreground">Select a conversation to reply.</div>
            ) : (
              <div className="flex h-full min-h-[30rem] flex-col">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border p-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif text-xl font-semibold text-navy">{active.subject}</h3>
                      <Badge variant={statusVariant(active.status)}>{statusLabel(active.status)}</Badge>
                      {active.adminUnread ? <Badge variant="destructive">Unread</Badge> : null}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{active.userName} · {active.userEmail} · started {formatDate(active.createdAt)}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggleRead(active)}
                      disabled={marking}
                    >
                      {active.adminUnread ? (
                        <MailOpen className="mr-2 h-4 w-4" />
                      ) : (
                        <Mail className="mr-2 h-4 w-4" />
                      )}
                      {active.adminUnread ? 'Mark as Read' : 'Mark as Unread'}
                    </Button>
                    <Button type="button" variant="outline" size="sm" onClick={() => handleClose(active)} disabled={closing}>
                      <XCircle className="mr-2 h-4 w-4" />
                      {active.status === 'closed' ? 'Reopen chat' : 'Close chat'}
                    </Button>
                  </div>
                </div>

                <div className="flex-1 space-y-3 overflow-y-auto bg-ivory/40 p-4">
                  {active.messages.map((m, i) => {
                    const admin = m.senderRole === 'admin'
                    return (
                      <div key={`${active.id}-${i}-${m.createdAt}`} className={`flex ${admin ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 ${admin ? 'bg-navy text-ivory' : 'bg-white text-foreground ring-1 ring-border'}`}>
                          <div className="mb-1 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em]">
                            <span className={admin ? 'text-champagne' : 'text-accent'}>{admin ? 'Support' : 'Customer'}</span>
                            <span className={admin ? 'text-ivory/50' : 'text-muted-foreground'}>{m.senderName}</span>
                          </div>
                          <p className="whitespace-pre-wrap text-sm leading-6">{m.text}</p>
                          <p className={`mt-1 text-[10px] ${admin ? 'text-ivory/50' : 'text-muted-foreground'}`}>{formatDate(m.createdAt)}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>

                <div className="border-t border-border p-4">
                  <div className="flex gap-2">
                    <Input
                      value={drafts[active.id] ?? ''}
                      onChange={(e) => setDrafts((d) => ({ ...d, [active.id]: e.target.value }))}
                      placeholder="Type a reply to the customer..."
                      maxLength={2000}
                      disabled={replying}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault()
                          void handleReply(active)
                        }
                      }}
                    />
                    <Button type="button" variant="gold" onClick={() => handleReply(active)} disabled={replying || !(drafts[active.id] ?? '').trim()}>
                      {replying ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                      <span className="ml-2 hidden sm:inline">Send reply</span>
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
