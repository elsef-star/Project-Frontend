import { useEffect, useState, type FormEvent } from 'react'
import {
  Bell,
  CalendarDays,
  Check,
  Crown,
  LockKeyhole,
  Mail,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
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
import { getApiErrorMessage } from '@/lib/errors'
import { formatDate } from '@/lib/format'
import { useUpdateProfileMutation } from '@/store/api/authApi'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { updateUser } from '@/store/slices/authSlice'
import type { UpdateProfileInput, UserPreferences } from '@/types'

type TabValue = 'personal' | 'preferences' | 'security'

const FLOOR_OPTIONS: UserPreferences['floorPreference'][] = [
  'Any',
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
  floorPreference: 'Any',
  pillowType: 'Memory Foam',
  dietaryNotes: '',
  emailNotifications: true,
}

export function ProfilePage() {
  const user = useAppSelector((state) => state.auth.user)
  const dispatch = useAppDispatch()
  const [searchParams] = useSearchParams()
  const [updateProfile, { isLoading }] = useUpdateProfileMutation()

  const requestedTab = searchParams.get('tab')
  const [tab, setTab] = useState<TabValue>(
    requestedTab === 'security' || requestedTab === 'preferences'
      ? requestedTab
      : 'personal'
  )

  const [name, setName] = useState(user?.name ?? '')
  const [phone, setPhone] = useState(user?.phone ?? '')
  const [preferences, setPreferences] = useState<UserPreferences>(
    user?.preferences ?? DEFAULT_PREFERENCES
  )
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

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
    if (!user) {
      return
    }

    setName(user.name)
    setPhone(user.phone ?? '')
    setPreferences(user.preferences ?? DEFAULT_PREFERENCES)
  }, [user])

  if (!user) {
    return null
  }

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
      { name: name.trim(), phone: phone.trim() },
      'Your personal details have been updated.'
    )
  }

  const handlePreferencesSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    await save(
      { preferences },
      'Your stay preferences have been saved.'
    )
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

    const success = await save(
      { currentPassword, newPassword },
      'Your password has been changed.'
    )

    if (success) {
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    }
  }

  const initials = user.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')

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
        <Card className="overflow-hidden border-border/70 bg-white shadow-luxury">
          <CardContent className="p-0">
            <div className="flex flex-wrap items-center gap-4 border-b border-border bg-ivory/70 p-6">
              <span className="flex h-14 w-14 items-center justify-center rounded-full border border-champagne/40 bg-navy text-base font-bold text-champagne">
                {initials}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-serif text-2xl font-semibold text-navy">
                    {user.name}
                  </h2>
                  <Badge variant="gold">
                    {user.role === 'admin' ? 'Administrator' : 'Caspian Privé'}
                  </Badge>
                </div>
                <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-accent" />
                    {user.email}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CalendarDays className="h-3.5 w-3.5 text-accent" />
                    Member since {formatDate(user.createdAt)}
                  </span>
                </p>
              </div>
              <span className="flex items-center gap-1.5 rounded-full border border-champagne/40 bg-champagne/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#8a6a2f]">
                <Crown className="h-3.5 w-3.5" />
                Gold Tier
              </span>
            </div>

            <div className="p-5 sm:p-7">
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
                          value={user.email}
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
                    <Button type="submit" variant="gold" disabled={isLoading}>
                      <Check className="mr-2 h-4 w-4" />
                      Save personal details
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="preferences">
                  <form onSubmit={handlePreferencesSubmit} className="max-w-2xl space-y-5">
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Preferred floor</Label>
                        <Select
                          value={preferences.floorPreference}
                          onValueChange={(value) =>
                            setPreferences((current) => ({
                              ...current,
                              floorPreference: value as UserPreferences['floorPreference'],
                            }))
                          }
                        >
                          <SelectTrigger aria-label="Preferred floor">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {FLOOR_OPTIONS.map((option) => (
                              <SelectItem key={option} value={option}>
                                {option === 'Any' ? 'Any floor' : `Floor ${option}`}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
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
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="profile-dietary">
                        Dietary &amp; special notes
                      </Label>
                      <Textarea
                        id="profile-dietary"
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
                            preferences.emailNotifications ? 'left-[1.4rem]' : 'left-0.5'
                          }`}
                        />
                      </span>
                    </button>

                    <Button type="submit" variant="gold" disabled={isLoading}>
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
                    <Button type="submit" variant="gold" disabled={isLoading}>
                      <LockKeyhole className="mr-2 h-4 w-4" />
                      Change password
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
