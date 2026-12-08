import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react'
import {
  Bell,
  CalendarDays,
  Camera,
  Check,
  Crown,
  Heart,
  Loader2,
  LockKeyhole,
  Mail,
  MessageCircle,
  ShieldCheck,
  Trash2,
  UserRound,
} from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { compressAvatar } from '@/lib/avatar'
import { getApiErrorMessage } from '@/lib/errors'
import { formatDate } from '@/lib/format'
import { openWishlist } from '@/lib/wishlist'
import {
  useGetProfileQuery,
  useUpdatePasswordMutation,
  useUpdateProfileMutation,
} from '@/store/api/authApi'
import { useGetMyBookingsQuery } from '@/store/api/bookingsApi'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { updateUser } from '@/store/slices/authSlice'
import type {
  BedType,
  FloorPreference,
  UpdateProfileInput,
  UserPreferences,
} from '@/types'

type TabValue = 'personal' | 'preferences' | 'security'

const BED_OPTIONS: BedType[] = ['Any', 'King', 'Twin', 'Suite']
const FLOOR_OPTIONS: FloorPreference[] = [
  'Any',
  'High Floor',
  'Sea View',
  'Quiet Wing',
  '1st',
  '2nd',
  '3rd',
]
const PILLOW_OPTIONS: UserPreferences['pillowType'][] = [
  'Memory Foam',
  'Feather',
  'Hypoallergenic',
]

const DEFAULT_PREFERENCES: UserPreferences = {
  bedType: 'Any',
  floorPreference: 'Any',
  pillowType: 'Memory Foam',
  dietaryNotes: '',
  emailNotifications: true,
}

function floorLabel(option: FloorPreference): string {
  if (option === 'Any') return 'Any floor'
  if (option === '1st' || option === '2nd' || option === '3rd') {
    return `Floor ${option}`
  }
  return option
}

export function ProfilePage() {
  const user = useAppSelector((state) => state.auth.user)
  const dispatch = useAppDispatch()
  const [searchParams] = useSearchParams()
  const { data: freshProfile } = useGetProfileQuery(undefined, {
    refetchOnMountOrArgChange: true,
  })
  const { data: bookings = [] } = useGetMyBookingsQuery()
  const [updateProfile, { isLoading: savingProfile }] = useUpdateProfileMutation()
  const [updatePassword, { isLoading: changingPassword }] =
    useUpdatePasswordMutation()

  const requestedTab = searchParams.get('tab')
  const [tab, setTab] = useState<TabValue>(
    requestedTab === 'security' || requestedTab === 'preferences'
      ? requestedTab
      : 'personal'
  )

  const guest = freshProfile ?? user
  const displayAvatar = user?.avatar ?? guest?.avatar ?? ''
  const [name, setName] = useState(guest?.name ?? '')
  const [phone, setPhone] = useState(guest?.phone ?? '')
  const [nationality, setNationality] = useState(guest?.nationality ?? '')
  const [preferences, setPreferences] = useState<UserPreferences>(
    guest?.preferences ?? DEFAULT_PREFERENCES
  )
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [avatarFailed, setAvatarFailed] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setAvatarFailed(false)
  }, [displayAvatar])

  useEffect(() => {
    const requested = searchParams.get('tab')

    if (
      requested === 'security' ||
      requested === 'preferences' ||
      requested === 'personal'
    ) {
      setTab(requested)
    }
  }, [searchParams])

  useEffect(() => {
    if (!guest) {
      return
    }

    setName(guest.name)
    setPhone(guest.phone ?? '')
    setNationality(guest.nationality ?? '')
    setPreferences(guest.preferences ?? DEFAULT_PREFERENCES)
  }, [
    guest?.id,
    guest?.name,
    guest?.phone,
    guest?.nationality,
    guest?.preferences,
  ])

  const completedStays = useMemo(
    () =>
      bookings.filter(
        (booking) =>
          booking.status === 'confirmed' &&
          new Date(booking.checkOut).getTime() < Date.now()
      ).length,
    [bookings]
  )

  const tier =
    completedStays >= 5
      ? 'Gold Horizon'
      : completedStays >= 2
        ? 'Silver Horizon'
        : 'Horizon Member'
  const tierTarget = completedStays >= 2 ? 5 : 2
  const tierProgress =
    completedStays >= 5
      ? 100
      : Math.min(100, Math.round((completedStays / tierTarget) * 100))
  const tierHint =
    completedStays >= 5
      ? 'Your highest tier is unlocked.'
      : completedStays >= 2
        ? `${5 - completedStays} more stay${5 - completedStays === 1 ? '' : 's'} until Gold Horizon.`
        : `${2 - completedStays} more stay${2 - completedStays === 1 ? '' : 's'} until Silver Horizon.`

  if (!guest) {
    return null
  }

  const initials = guest.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')

  const save = async (payload: UpdateProfileInput, message: string) => {
    try {
      const updated = await updateProfile(payload).unwrap()
      dispatch(updateUser(updated))
      toast.success(message)
      return true
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'We could not save your changes.'))
      return false
    }
  }

  const handlePersonalSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (name.trim().length < 2) {
      toast.error('Please enter a valid full name.')
      return
    }

    await save(
      {
        name: name.trim(),
        phone: phone.trim(),
        nationality: nationality.trim(),
      },
      'Your personal details have been updated.'
    )
  }

  const handlePreferencesSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    await save({ preferences }, 'Your stay preferences have been saved.')
  }

  const handleAvatarChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''

    if (!file) {
      return
    }

    setUploadingAvatar(true)

    const previousUser = user ?? guest
    const previousAvatar = previousUser?.avatar ?? ''

    try {
      const avatar = await compressAvatar(file)
      dispatch(updateUser({ ...previousUser, avatar }))
      const updated = await updateProfile({ avatar }).unwrap()
      dispatch(updateUser(updated))
      toast.success('Your profile photo has been updated.')
    } catch (error) {
      dispatch(updateUser({ ...previousUser, avatar: previousAvatar }))
      toast.error(getApiErrorMessage(error, 'We could not update your photo.'))
    } finally {
      setUploadingAvatar(false)
    }
  }

  const handleRemoveAvatar = async () => {
    const previousUser = user ?? guest
    const previousAvatar = previousUser?.avatar ?? ''

    dispatch(updateUser({ ...previousUser, avatar: '' }))
    const success = await save({ avatar: '' }, 'Your profile photo has been removed.')

    if (success) {
      fileInputRef.current?.focus()
    } else {
      dispatch(updateUser({ ...previousUser, avatar: previousAvatar }))
    }
  }

  const handleSecuritySubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!currentPassword) {
      toast.error('Please enter your current password.')
      return
    }

    if (newPassword.length < 8) {
      toast.error('Your new password must be at least 8 characters.')
      return
    }

    if (newPassword !== confirmPassword) {
      toast.error('Your new passwords do not match.')
      return
    }

    try {
      await updatePassword({ currentPassword, newPassword }).unwrap()
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      toast.success('Your password has been changed.')
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'We could not change your password.'))
    }
  }

  return (
    <div>
      <section className="relative isolate overflow-hidden border-b border-border bg-navy py-14 text-ivory md:py-16">
        <div className="absolute inset-0 arch-grid opacity-25" />
        <div className="container relative z-10">
          <Badge
            variant="outline"
            className="border-white/25 bg-white/10 text-[10px] uppercase tracking-[0.28em] text-ivory"
          >
            Guest account
          </Badge>
          <h1 className="mt-4 font-serif text-4xl font-semibold md:text-5xl">
            Profile &amp; Account Settings
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-ivory/70 md:text-base">
            Manage your details, shape every stay around your preferences, and
            keep your account secure.
          </p>
        </div>
      </section>

      <section className="container py-10 md:py-14">
        <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
          <div className="space-y-6">
            <Card className="overflow-hidden border-border/70 bg-white shadow-luxury">
              <CardContent className="flex flex-col items-center p-6 text-center">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingAvatar}
                  aria-label="Upload a profile photo"
                  className="group relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-champagne/50 bg-navy text-2xl font-bold text-champagne shadow-gold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-70"
                >
                  {displayAvatar && !avatarFailed ? (
                    <img
                      src={displayAvatar}
                      alt={user?.name ?? guest.name}
                      className="h-full w-full rounded-full object-cover"
                      onError={() => setAvatarFailed(true)}
                    />
                  ) : (
                    <span>{initials || guest.name.charAt(0).toUpperCase()}</span>
                  )}
                  <span className="absolute inset-0 flex items-center justify-center bg-navy/60 text-ivory opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
                    {uploadingAvatar ? (
                      <Loader2 className="h-6 w-6 animate-spin" />
                    ) : (
                      <Camera className="h-6 w-6" />
                    )}
                  </span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleAvatarChange}
                  className="hidden"
                  aria-label="Profile photo file"
                />
                <h2 className="mt-4 font-serif text-2xl font-semibold text-navy">
                  {guest.name}
                </h2>
                <p className="mt-1 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                  <Mail className="h-3.5 w-3.5 text-accent" />
                  {guest.email}
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                  <Badge variant="gold">
                    {guest.role === 'admin' ? 'Administrator' : 'Caspian Horizon'}
                  </Badge>
                  {displayAvatar ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleRemoveAvatar}
                      disabled={uploadingAvatar || savingProfile}
                      className="h-7 px-2 text-xs text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                    >
                      <Trash2 className="mr-1 h-3.5 w-3.5" />
                      Remove photo
                    </Button>
                  ) : null}
                </div>
                <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <CalendarDays className="h-3.5 w-3.5 text-accent" />
                  Member since {formatDate(guest.createdAt)}
                </p>
              </CardContent>
            </Card>

            <Card className="overflow-hidden border-border/70 bg-white shadow-luxury">
              <CardContent className="p-5">
                <div className="flex items-center gap-2">
                  <Crown className="h-4 w-4 text-accent" />
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.22em] text-muted-foreground">
                    Guest loyalty
                  </h3>
                </div>
                <p className="mt-3 font-serif text-2xl font-semibold text-navy">
                  {tier}
                </p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  {tierHint}
                </p>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#8a6a2f] to-champagne transition-all"
                    style={{ width: `${tierProgress}%` }}
                  />
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                  <span className="text-xs font-semibold text-muted-foreground">
                    Completed stays
                  </span>
                  <span className="font-serif text-xl font-semibold text-navy">
                    {completedStays}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card className="overflow-hidden border-border/70 bg-white shadow-luxury">
              <CardContent className="p-3">
                <p className="px-2 pb-2 pt-1 text-[10px] font-bold uppercase tracking-[0.22em] text-muted-foreground">
                  Quick links
                </p>
                <div className="space-y-1">
                  <Link
                    to="/my-bookings"
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-navy/80 transition-colors hover:bg-secondary hover:text-navy"
                  >
                    <CalendarDays className="h-4 w-4 text-accent" />
                    My Bookings
                  </Link>
                  <button
                    type="button"
                    onClick={openWishlist}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-navy/80 transition-colors hover:bg-secondary hover:text-navy"
                  >
                    <Heart className="h-4 w-4 text-accent" />
                    Saved Wishlist
                  </button>
                  <Link
                    to="/support"
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-navy/80 transition-colors hover:bg-secondary hover:text-navy"
                  >
                    <MessageCircle className="h-4 w-4 text-accent" />
                    Support Chats
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="overflow-hidden border-border/70 bg-white shadow-luxury">
            <CardContent className="p-5 sm:p-7">
              <Tabs value={tab} onValueChange={(value) => setTab(value as TabValue)}>
                <TabsList className="grid w-full grid-cols-1 sm:inline-flex sm:grid-cols-3">
                  <TabsTrigger value="personal" className="gap-2">
                    <UserRound className="h-4 w-4" />
                    Personal Details
                  </TabsTrigger>
                  <TabsTrigger value="preferences" className="gap-2">
                    <Bell className="h-4 w-4" />
                    Stay Preferences
                  </TabsTrigger>
                  <TabsTrigger value="security" className="gap-2">
                    <LockKeyhole className="h-4 w-4" />
                    Security &amp; Password
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="personal">
                  <form onSubmit={handlePersonalSubmit} className="max-w-2xl space-y-5">
                    <div className="space-y-2">
                      <Label htmlFor="profile-name">Full name</Label>
                      <Input
                        id="profile-name"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        autoComplete="name"
                      />
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="profile-email">Email address</Label>
                        <Input
                          id="profile-email"
                          value={guest.email}
                          readOnly
                          disabled
                          className="bg-secondary/50 text-muted-foreground"
                        />
                        <p className="text-[11px] text-muted-foreground">
                          Your email address is used for confirmations.
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="profile-phone">Phone number</Label>
                        <Input
                          id="profile-phone"
                          type="tel"
                          value={phone}
                          onChange={(event) => setPhone(event.target.value)}
                          placeholder="+994 12 555 01 20"
                          autoComplete="tel"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="profile-nationality">Nationality</Label>
                      <Input
                        id="profile-nationality"
                        value={nationality}
                        onChange={(event) => setNationality(event.target.value)}
                        placeholder="e.g. Azerbaijani"
                        maxLength={80}
                      />
                    </div>
                    <Button type="submit" variant="gold" disabled={savingProfile}>
                      <Check className="mr-2 h-4 w-4" />
                      Save personal details
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="preferences">
                  <form onSubmit={handlePreferencesSubmit} className="max-w-2xl space-y-5">
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Preferred bed type</Label>
                        <Select
                          value={preferences.bedType}
                          onValueChange={(value) =>
                            setPreferences((current) => ({
                              ...current,
                              bedType: value as BedType,
                            }))
                          }
                        >
                          <SelectTrigger aria-label="Preferred bed type">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {BED_OPTIONS.map((option) => (
                              <SelectItem key={option} value={option}>
                                {option === 'Any' ? 'No preference' : option}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Preferred floor</Label>
                        <Select
                          value={preferences.floorPreference}
                          onValueChange={(value) =>
                            setPreferences((current) => ({
                              ...current,
                              floorPreference: value as FloorPreference,
                            }))
                          }
                        >
                          <SelectTrigger aria-label="Preferred floor">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {FLOOR_OPTIONS.map((option) => (
                              <SelectItem key={option} value={option}>
                                {floorLabel(option)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Pillow preference</Label>
                      <Select
                        value={preferences.pillowType}
                        onValueChange={(value) =>
                          setPreferences((current) => ({
                            ...current,
                            pillowType: value as UserPreferences['pillowType'],
                          }))
                        }
                      >
                        <SelectTrigger aria-label="Pillow preference">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {PILLOW_OPTIONS.map((option) => (
                            <SelectItem key={option} value={option}>
                              {option}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="profile-requests">
                        Special requests &amp; dietary notes
                      </Label>
                      <Textarea
                        id="profile-requests"
                        rows={4}
                        maxLength={500}
                        value={preferences.dietaryNotes}
                        onChange={(event) =>
                          setPreferences((current) => ({
                            ...current,
                            dietaryNotes: event.target.value,
                          }))
                        }
                        placeholder="Allergies, dietary requirements, celebration notes…"
                      />
                      <p className="text-[11px] text-muted-foreground">
                        Shared with your concierge before arrival.
                      </p>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={preferences.emailNotifications}
                      onClick={() =>
                        setPreferences((current) => ({
                          ...current,
                          emailNotifications: !current.emailNotifications,
                        }))
                      }
                      className="flex w-full max-w-md items-center justify-between gap-4 rounded-xl border border-border bg-white p-4 text-left transition hover:border-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <span className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-champagne/15 text-accent">
                          <Bell className="h-4 w-4" />
                        </span>
                        <span>
                          <span className="block text-sm font-semibold text-navy">
                            Email booking alerts
                          </span>
                          <span className="block text-xs text-muted-foreground">
                            Confirmations and stay reminders
                          </span>
                        </span>
                      </span>
                      <span
                        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                          preferences.emailNotifications
                            ? 'bg-emerald-600'
                            : 'bg-border'
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-all ${
                            preferences.emailNotifications
                              ? 'left-[1.4rem]'
                              : 'left-0.5'
                          }`}
                        />
                      </span>
                    </button>

                    <Button type="submit" variant="gold" disabled={savingProfile}>
                      <Check className="mr-2 h-4 w-4" />
                      Save stay preferences
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="security">
                  <form onSubmit={handleSecuritySubmit} className="max-w-xl space-y-5">
                    <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800">
                      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" />
                      <div>
                        <p className="text-sm font-bold">Keep your account secure</p>
                        <p className="mt-1 text-xs leading-5">
                          Use at least 8 characters. Your password is stored as a
                          secure hash and is never shown to our team.
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="current-password">Current password</Label>
                      <Input
                        id="current-password"
                        type="password"
                        value={currentPassword}
                        onChange={(event) => setCurrentPassword(event.target.value)}
                        autoComplete="current-password"
                      />
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="new-password">New password</Label>
                        <Input
                          id="new-password"
                          type="password"
                          value={newPassword}
                          onChange={(event) => setNewPassword(event.target.value)}
                          autoComplete="new-password"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="confirm-password">Confirm new password</Label>
                        <Input
                          id="confirm-password"
                          type="password"
                          value={confirmPassword}
                          onChange={(event) => setConfirmPassword(event.target.value)}
                          autoComplete="new-password"
                        />
                      </div>
                    </div>
                    <Button type="submit" variant="gold" disabled={changingPassword}>
                      {changingPassword ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <LockKeyhole className="mr-2 h-4 w-4" />
                      )}
                      Change password
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  )
}
