import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Menu,
  UserRound,
} from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { CaspianLogo } from '@/components/common/CaspianLogo'
import { UserAccountMenu } from '@/components/layout/UserAccountMenu'
import { WishlistDrawer } from '@/components/rooms/WishlistDrawer'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useLogout } from '@/hooks/useLogout'
import { CURRENCY_OPTIONS } from '@/lib/currency'
import { cn } from '@/lib/utils'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { selectCurrency, setCurrency } from '@/store/slices/currencySlice'

const publicLinks = [
  { to: '/', label: 'Home' },
  { to: '/rooms', label: 'Rooms' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/about', label: 'About & Location' },
  { to: '/contact', label: 'Contact' },
]

export function Navbar() {
  const { token, user } = useAppSelector((state) => state.auth)
  const currency = useAppSelector(selectCurrency)
  const dispatch = useAppDispatch()
  const logout = useLogout()
  const [mobileOpen, setMobileOpen] = useState(false)

  const links = publicLinks
  const isAdmin = user?.role === 'admin'

  const bookNowButton = (mobile = false, compact = false) => (
    <Button
      asChild
      variant="gold"
      size={mobile || compact ? 'sm' : 'default'}
      className={cn(
        'shrink-0 rounded-full bg-champagne font-bold text-navy shadow-gold ring-1 ring-navy/10 transition hover:bg-[#e8c98a]',
        compact ? 'px-2.5 text-xs xl:px-3.5 xl:text-sm' : 'px-3 text-sm sm:px-4'
      )}
    >
      <Link
        to="/rooms"
        onClick={mobile ? () => setMobileOpen(false) : undefined}
      >
        {mobile || compact ? null : (
          <CalendarDays className="mr-1.5 h-4 w-4" />
        )}
        Book Now
      </Link>
    </Button>
  )

  const handleLogout = () => {
    setMobileOpen(false)
    logout()
  }

  const renderCurrencySwitcher = (compact: boolean) => (
    <div
      role="group"
      aria-label="Display currency"
      className={cn(
        'flex rounded-full border border-border bg-white p-1',
        compact ? 'w-full' : ''
      )}
    >
      {CURRENCY_OPTIONS.map((option) => {
        const active = option.code === currency

        return (
          <button
            key={option.code}
            type="button"
            aria-pressed={active}
            onClick={() => dispatch(setCurrency(option.code))}
            className={cn(
              'relative flex-1 rounded-full text-[10px] font-bold tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
              compact ? 'px-2 py-1.5' : 'px-2.5 py-1.5',
              active ? 'text-navy' : 'text-navy/55 hover:text-navy'
            )}
          >
            {active ? (
              <motion.span
                layoutId="currency-pill"
                className="absolute inset-0 rounded-full bg-champagne"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              />
            ) : null}
            <span className="relative z-10">{option.label}</span>
          </button>
        )
      })}
    </div>
  )

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/50 bg-white/75 backdrop-blur-xl">
      <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6 lg:gap-4 xl:gap-6">
        <Link to="/" className="group shrink-0 transition-transform duration-300 hover:scale-[1.01]" aria-label="Caspian Horizon home">
          <CaspianLogo withWordmark />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden shrink-0 items-center gap-1 lg:flex"
        >
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                cn(
                  'relative whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-semibold transition-colors xl:px-3',
                  isActive
                    ? 'text-navy'
                    : 'text-muted-foreground hover:text-navy'
                )
              }
            >
              {({ isActive }) => (
                <>
                  {link.label}
                  {isActive ? (
                    <span className="absolute inset-x-2.5 -bottom-0.5 h-0.5 rounded-full bg-accent xl:inset-x-3" />
                  ) : null}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className={cn('hidden shrink-0 items-center lg:flex', isAdmin ? 'gap-2' : 'gap-3')}>
          <div className="hidden xl:block">{renderCurrencySwitcher(false)}</div>
          <WishlistDrawer />

          {isAdmin ? (
            <Button
              asChild
              size="sm"
              variant="outline"
              className="shrink-0 rounded-full px-2.5 text-xs xl:px-3"
            >
              <Link to="/admin">
                <LayoutDashboard className="mr-1.5 h-4 w-4" />
                <span className="hidden xl:inline">Admin Dashboard</span>
                <span className="xl:hidden">Admin</span>
              </Link>
            </Button>
          ) : null}

          {token && user ? (
            <UserAccountMenu
              user={user}
              onLogout={handleLogout}
              compact={isAdmin}
            />
          ) : (
            <Button asChild variant="ghost" size="sm">
              <Link to="/login">Sign in</Link>
            </Button>
          )}

          {bookNowButton(false, isAdmin)}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          {bookNowButton(true)}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Open menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
          <SheetContent side="right" className="flex flex-col bg-ivory">
            <SheetHeader>
              <SheetTitle className="text-navy">
                <CaspianLogo withWordmark className="gap-2" />
              </SheetTitle>
            </SheetHeader>

            <nav
              aria-label="Mobile navigation"
              className="mt-8 flex flex-col gap-1"
            >
              {links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'rounded-xl px-4 py-3 text-base font-semibold transition-colors',
                      isActive
                        ? 'bg-navy text-ivory'
                        : 'text-foreground hover:bg-secondary'
                    )
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>

            <div className="mt-auto space-y-3 border-t border-border pt-6">
              {renderCurrencySwitcher(true)}
              <WishlistDrawer variant="menu" />

              {token && user ? (
                <Button asChild variant="outline" className="w-full justify-start">
                  <Link to="/my-bookings" onClick={() => setMobileOpen(false)}>
                    <CalendarDays className="mr-2 h-4 w-4" />
                    My Bookings
                  </Link>
                </Button>
              ) : null}

              {isAdmin ? (
                <Button asChild variant="gold" className="w-full justify-start">
                  <Link to="/admin" onClick={() => setMobileOpen(false)}>
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    Admin Dashboard
                  </Link>
                </Button>
              ) : null}

              {token && user ? (
                <>
                  <div className="flex items-center gap-3 rounded-xl bg-white p-3">
                    <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-secondary text-sm font-bold">
                      {user.avatar ? (
                        <img src={user.avatar} alt="" className="h-full w-full object-cover" />
                      ) : (
                        user.name.charAt(0).toUpperCase()
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{user.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <Button asChild variant="outline" className="w-full justify-start">
                    <Link to="/profile" onClick={() => setMobileOpen(false)}>
                      <UserRound className="mr-2 h-4 w-4" />
                      My Profile &amp; Preferences
                    </Link>
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                    onClick={handleLogout}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign out
                  </Button>
                </>
              ) : (
                <>
                  <Button asChild variant="outline" className="w-full justify-start">
                    <Link to="/login" onClick={() => setMobileOpen(false)}>
                      <UserRound className="mr-2 h-4 w-4" />
                      Sign in
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
