import { useState, type FormEvent } from 'react'
import { ArrowRight, Loader2, LockKeyhole, Mail, UserRound } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { AuthShell } from '@/components/auth/AuthShell'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useSeo } from '@/hooks/useSeo'
import { getApiErrorMessage } from '@/lib/errors'
import { useRegisterMutation } from '@/store/api/authApi'
import { useAppDispatch } from '@/store/hooks'
import { setCredentials } from '@/store/slices/authSlice'

export function RegisterPage() {
  useSeo({
    title: 'Create an Account',
    description: 'Join Caspian Horizon to save preferences and manage your Baku stays.',
    path: '/register',
  })

  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [register, { isLoading }] = useRegisterMutation()

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!name.trim() || !email.trim() || !password) {
      toast.error('Please complete all fields.')
      return
    }

    if (password.length < 8) {
      toast.error('Password must be at least 8 characters.')
      return
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match.')
      return
    }

    try {
      const result = await register({
        name: name.trim(),
        email: email.trim(),
        password,
      }).unwrap()

      dispatch(setCredentials({ user: result.user, token: result.token }))
      toast.success('Your account is ready. Welcome to Caspian Horizon.')
      navigate('/', { replace: true })
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'Unable to create your account. Please try again.')
      )
    }
  }

  return (
    <AuthShell
      eyebrow="Begin your journey"
      title="Create your account"
      description="Save your preferences, manage reservations, and enjoy priority access to suite releases."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="register-name" className="flex items-center gap-2">
            <UserRound className="h-4 w-4 text-accent" />
            Full name
          </Label>
          <Input
            id="register-name"
            autoComplete="name"
            placeholder="Your full name"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="register-email" className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-accent" />
            Email address
          </Label>
          <Input
            id="register-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="register-password" className="flex items-center gap-2">
              <LockKeyhole className="h-4 w-4 text-accent" />
              Password
            </Label>
            <Input
              id="register-password"
              type="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="register-confirm" className="flex items-center gap-2">
              <LockKeyhole className="h-4 w-4 text-accent" />
              Confirm
            </Label>
            <Input
              id="register-confirm"
              type="password"
              autoComplete="new-password"
              placeholder="Repeat password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
            />
          </div>
        </div>

        <Button type="submit" variant="gold" size="lg" className="w-full" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Creating account…
            </>
          ) : (
            <>
              Create account
              <ArrowRight className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-accent hover:text-navy">
          Sign in
        </Link>
      </p>
    </AuthShell>
  )
}
