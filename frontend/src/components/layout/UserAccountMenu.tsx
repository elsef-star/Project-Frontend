import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  Crown,
  Heart,
  LayoutDashboard,
  LogOut,
  Settings,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { openWishlist } from '@/lib/wishlist'
import { useAppSelector } from '@/store/hooks'
import { selectWishlistIds } from '@/store/slices/wishlistSlice'
import type { User } from '@/types'

interface UserAccountMenuProps {
  user: User
  onLogout: () => void
  compact?: boolean
}

interface MenuLinkProps {
  to: string
  icon: typeof UserRound
  label: string
  shortcut: string
  onClick: () => void
}

function MenuLink({ to, icon: Icon, label, shortcut, onClick }: MenuLinkProps) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-navy/80 transition-colors hover:bg-white hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary/70 text-accent transition-colors group-hover:bg-champagne/20">
        <Icon className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
      <span className="rounded-md border border-border px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
        {shortcut}
      </span>
    </Link>
  )
}

export function UserAccountMenu({ user, onLogout, compact = false }: UserAccountMenuProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const wishlistIds = useAppSelector(selectWishlistIds)
  const [avatarFailed, setAvatarFailed] = useState(false)
  const initials = user.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')

  const avatarContent =
    user.avatar && !avatarFailed ? (
      <img
        src={user.avatar}
        alt={user.name}
        className="w-full h-full object-cover rounded-full"
        onError={() => setAvatarFailed(true)}
      />
    ) : (
      initials || user.name.charAt(0).toUpperCase()
    )

  useEffect(() => {
    setAvatarFailed(false)
  }, [user.avatar])

  useEffect(() => {
    if (!open) {
      return
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const close = () => setOpen(false)

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Open account menu for ${user.name}`}
        className="flex items-center gap-2 rounded-full border border-border bg-white px-2 py-1.5 text-left transition-all hover:border-accent/50 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-navy text-[11px] font-bold text-champagne">
          {avatarContent}
        </span>
        <span className={cn('min-w-0', compact ? 'hidden' : 'hidden sm:block')}>
          <span className="block max-w-[8.5rem] truncate text-sm font-semibold leading-tight text-navy lg:max-w-[9rem]">
            {user.name}
          </span>
          <span className="mt-0.5 flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.14em] text-accent">
            <Crown className="h-2.5 w-2.5" />
            {user.role === 'admin' ? 'Administrator' : 'Caspian Privé'}
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-300 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            role="menu"
            aria-label="Account menu"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="absolute right-0 top-[calc(100%+0.75rem)] z-50 w-[19rem] overflow-hidden rounded-2xl border border-white/60 bg-ivory/95 shadow-luxury-lg backdrop-blur-xl"
          >
            <div className="border-b border-border bg-navy p-4 text-ivory">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-champagne/40 bg-white/10 text-sm font-bold text-champagne">
                  {avatarContent}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-serif text-lg font-semibold leading-tight">
                    {user.name}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-ivory/65">
                    {user.email}
                  </p>
                </div>
                <span className="shrink-0 rounded-full border border-champagne/40 bg-champagne/15 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-champagne">
                  {user.role === 'admin' ? 'Admin' : 'Guest'}
                </span>
              </div>
              <div className="mt-4 rounded-xl border border-champagne/25 bg-white/5 px-3 py-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-champagne">
                    <Crown className="h-3.5 w-3.5" />
                    Caspian Privé • Gold Tier
                  </span>
                  <span className="text-[9px] font-semibold text-ivory/50">
                    2,480 pts
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/15">
                  <div className="h-full w-[78%] rounded-full bg-gradient-to-r from-[#8a6a2f] to-champagne" />
                </div>
                <Link
                  to="/profile"
                  onClick={close}
                  className="mt-3 flex items-center justify-center gap-1.5 rounded-lg border border-champagne/30 bg-white/10 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-champagne transition-colors hover:bg-white/20"
                >
                  View guest profile
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
            </div>

            <div className="space-y-0.5 p-2">
              <MenuLink
                to="/profile"
                icon={UserRound}
                label="Guest Profile & Loyalty"
                shortcut="P"
                onClick={close}
              />
              <MenuLink
                to="/my-bookings"
                icon={CalendarDays}
                label="My Bookings"
                shortcut="B"
                onClick={close}
              />
              <MenuLink
                to="/support"
                icon={Settings}
                label="Support Chat"
                shortcut="H"
                onClick={close}
              />
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  close()
                  openWishlist()
                }}
                className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-navy/80 transition-colors hover:bg-white hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary/70 text-accent transition-colors group-hover:bg-champagne/20">
                  <Heart className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1 truncate text-left">
                  Saved Suites (Wishlist)
                </span>
                {wishlistIds.length > 0 ? (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-champagne px-1 text-[10px] font-bold text-navy">
                    {wishlistIds.length}
                  </span>
                ) : (
                  <span className="rounded-md border border-border px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
                    W
                  </span>
                )}
              </button>

              {user.role === 'admin' ? (
                <MenuLink
                  to="/admin"
                  icon={LayoutDashboard}
                  label="Admin Dashboard"
                  shortcut="A"
                  onClick={close}
                />
              ) : null}

              <MenuLink
                to="/profile?tab=security"
                icon={Settings}
                label="Account Settings"
                shortcut="S"
                onClick={close}
              />
            </div>

            <div className="border-t border-border p-2">
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  close()
                  onLogout()
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50">
                  <LogOut className="h-4 w-4" />
                </span>
                <span className="flex-1 text-left">Sign Out</span>
                <ShieldCheck className="h-3.5 w-3.5 text-rose-300" />
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
