import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { AdminRoute } from '@/components/common/AdminRoute'
import { ProtectedRoute } from '@/components/common/ProtectedRoute'
import { Layout } from '@/components/layout/Layout'
import { AboutPage } from '@/pages/AboutPage'
import { AdminDashboardPage } from '@/pages/AdminDashboardPage'
import { ContactPage } from '@/pages/ContactPage'
import { FloorMapPage } from '@/pages/FloorMapPage'
import { GalleryPage } from '@/pages/GalleryPage'
import { HomePage } from '@/pages/HomePage'
import { LoginPage } from '@/pages/LoginPage'
import { MyBookingsPage } from '@/pages/MyBookingsPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { ProfilePage } from '@/pages/user/ProfilePage'
import { PrivacyPage } from '@/pages/PrivacyPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { RoomDetailsPage } from '@/pages/RoomDetailsPage'
import { RoomsPage } from '@/pages/RoomsPage'
import { SupportPage } from '@/pages/SupportPage'

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}

function App() {
  return (
    <div className="max-w-full overflow-x-clip">
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="rooms" element={<RoomsPage />} />
          <Route path="rooms/:id" element={<RoomDetailsPage />} />
          <Route path="floor-map" element={<FloorMapPage />} />
          <Route path="gallery" element={<GalleryPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="support" element={<SupportPage />} />
          <Route path="privacy" element={<PrivacyPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route
            path="my-bookings"
            element={
              <ProtectedRoute>
                <MyBookingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="admin"
            element={
              <AdminRoute>
                <AdminDashboardPage />
              </AdminRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </div>
  )
}

export default App
