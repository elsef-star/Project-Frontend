import { useMemo, useState, type FormEvent } from 'react'
import { Loader2, RefreshCcw, Send, MessageCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { getApiErrorMessage } from '@/lib/errors'
import { formatDate } from '@/lib/format'
import { useAppSelector } from '@/store/hooks'
import {
  useCreateSupportThreadMutation,
  useGetMySupportThreadsQuery,
  useSendSupportMessageMutation,
} from '@/store/api/contactApi'
import type { SupportThread } from '@/types'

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

export function SupportChatPanel() {
  const user = useAppSelector((s) => s.auth.user)
  const token = useAppSelector((s) => s.auth.token)
  const isAuthed = Boolean(token && user)

  const { data: threads = [], isLoading, isFetching, refetch } = useGetMySupportThreadsQuery(undefined, {
    skip: !isAuthed,
    pollingInterval: 9000,
    refetchOnFocus: true,
  })
  const [createThread, { isLoading: creating }] = useCreateSupportThreadMutation()
  const [sendMessage, { isLoading: sending }] = useSendSupportMessageMutation()

  const [subject, setSubject] = useState('')
  const [newMessage, setNewMessage] = useState('')
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [activeId, setActiveId] = useState<string | null>(null)

  const sorted = useMemo(() => threads, [threads])
  const active = sorted.find((t) => t.id === activeId) ?? sorted[0] ?? null

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault()
    const msg = newMessage.trim()
    if (msg.length < 1) {
      toast.error('Please enter a message.')
      return
    }
    try {
      const thread = await createThread({
        subject: subject.trim() || 'General enquiry',
        message: msg,
      }).unwrap()
      toast.success('Your message was sent to support.')
      setSubject('')
      setNewMessage('')
      setActiveId(thread.id)
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Unable to start support chat.'))
    }
  }

  const handleSend = async (thread: SupportThread) => {
    const text = (drafts[thread.id] ?? '').trim()
    if (!text) return
    try {
      await sendMessage({ id: thread.id, message: text }).unwrap()
      setDrafts((d) => ({ ...d, [thread.id]: '' }))
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Unable to send message.'))
    }
  }

  if (!isAuthed) {
    return (
      <Card className="border-border/70">
        <CardContent className="p-6 text-center">
          <MessageCircle className="mx-auto h-10 w-10 text-accent" />
          <h3 className="mt-3 font-serif text-2xl font-semibold text-navy">Live support chat</h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            Sign in to start a real-time conversation with our concierge team and see replies instantly.
          </p>
          <Button asChild variant="gold" className="mt-4">
            <Link to="/login" state={{ from: { pathname: '/support' } }}>Sign in to chat</Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card className="border-border/70">
        <CardContent className="p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-navy">My Support Chats</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {threads.length} conversation{threads.length === 1 ? '' : 's'} · replies appear live
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
              <RefreshCcw className={`mr-2 h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>

          <form onSubmit={handleCreate} className="mt-5 space-y-3 rounded-xl border border-border bg-ivory/60 p-4">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">Start a new chat</p>
            <div className="grid gap-3 sm:grid-cols-[1fr]">
              <div className="space-y-1.5">
                <Label htmlFor="support-subject">Subject</Label>
                <Input id="support-subject" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Reservation, transfer, special request..." maxLength={200} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="support-message">Message</Label>
                <Textarea id="support-message" value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="How can our support team help?" rows={3} maxLength={2000} />
              </div>
            </div>
            <Button type="submit" variant="gold" disabled={creating}>
              {creating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
              Send to support
            </Button>
          </form>
        </CardContent>
      </Card>

      {isLoading ? (
        <Card className="border-border/70"><CardContent className="p-6 text-sm text-muted-foreground">Loading conversations...</CardContent></Card>
      ) : null}

      {!isLoading && sorted.length === 0 ? (
        <Card className="border-dashed border-border/70">
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            No support chats yet. Start one above and our team will reply here.
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-4">
        {sorted.map((thread) => {
          const isActive = (active?.id ?? null) === thread.id
          const draft = drafts[thread.id] ?? ''
          return (
            <Card key={thread.id} className={`border-border/70 ${isActive ? 'ring-1 ring-accent/40' : ''}`}>
              <CardContent className="p-0">
                <button
                  type="button"
                  className="flex w-full items-start justify-between gap-3 p-4 text-left hover:bg-secondary/30"
                  onClick={() => setActiveId(thread.id)}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-semibold text-navy">{thread.subject}</p>
                      <Badge variant={statusVariant(thread.status)}>{statusLabel(thread.status)}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {thread.userName} · {thread.messages.length} message{thread.messages.length === 1 ? '' : 's'} · updated {formatDate(thread.lastMessageAt || thread.updatedAt)}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-medium text-accent">{isActive ? 'Open' : 'View'}</span>
                </button>

                {isActive ? (
                  <div className="border-t border-border p-4">
                    <div className="max-h-[24rem] space-y-3 overflow-y-auto rounded-xl bg-ivory/50 p-3">
                      {thread.messages.map((m, i) => {
                        const mine = m.senderRole === 'customer'
                        return (
                          <div key={`${thread.id}-${i}-${m.createdAt}`} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 ${mine ? 'bg-navy text-ivory' : 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200'}`}>
                              <div className="mb-1 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em]">
                                <span className={mine ? 'text-champagne' : 'text-emerald-700'}>
                                  {mine ? 'Customer' : 'Support'}
                                </span>
                                <span className={mine ? 'text-ivory/50' : 'text-emerald-700/60'}>{m.senderName}</span>
                              </div>
                              <p className="whitespace-pre-wrap text-sm leading-6">{m.text}</p>
                              <p className={`mt-1 text-[10px] ${mine ? 'text-ivory/50' : 'text-emerald-700/60'}`}>{formatDate(m.createdAt)}</p>
                            </div>
                          </div>
                        )
                      })}
                    </div>

                    <div className="mt-3 flex gap-2">
                      <Input
                        value={draft}
                        onChange={(e) => setDrafts((d) => ({ ...d, [thread.id]: e.target.value }))}
                        placeholder={thread.status === 'closed' ? 'This chat was closed by support.' : 'Type a message to our support team...'}
                        disabled={thread.status === 'closed' || sending}
                        maxLength={2000}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault()
                            void handleSend(thread)
                          }
                        }}
                      />
                      <Button
                        type="button"
                        variant="gold"
                        onClick={() => handleSend(thread)}
                        disabled={thread.status === 'closed' || sending || !draft.trim()}
                      >
                        {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                        <span className="ml-2 hidden sm:inline">Send</span>
                      </Button>
                    </div>
                    {thread.status === 'closed' ? (
                      <p className="mt-2 text-xs text-muted-foreground">This conversation is closed. Start a new chat if you need more help.</p>
                    ) : null}
                  </div>
                ) : null}
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
