import { useEffect } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { Outlet, useLocation } from 'react-router-dom'
import { BookingVoucherListener } from '@/components/booking/BookingVoucherListener'
import { ConciergeWidget } from '@/components/common/ConciergeWidget'
import { ScrollProgress } from '@/components/common/ScrollProgress'
import { CookieConsent } from '@/components/common/CookieConsent'
import { GroupEnquiryDialog } from '@/components/common/GroupEnquiryDialog'
import { Toaster } from '@/components/ui/sonner'
import { setActiveCurrency } from '@/lib/currency'
import { useAppSelector } from '@/store/hooks'
import { selectCurrency } from '@/store/slices/currencySlice'
import { Footer } from './Footer'
import { Navbar } from './Navbar'

export function Layout() {
  const location = useLocation()
  const currency = useAppSelector(selectCurrency)

  useEffect(() => {
    setActiveCurrency(currency)
  }, [currency])

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen max-w-full flex-col overflow-x-clip">
        <ScrollProgress />
        <Navbar />
        <main className="flex-1">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
        <Footer />
        <Toaster />
        <ConciergeWidget />
        <CookieConsent />
        <GroupEnquiryDialog />
        <BookingVoucherListener />
      </div>
    </MotionConfig>
  )
}
