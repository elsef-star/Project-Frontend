import { useState, type FormEvent } from 'react'
import { ArrowRight, Loader2, LockKeyhole, Mail } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { AuthShell } from '@/components/auth/AuthShell'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useSeo } from '@/hooks/useSeo'
import { getApiErrorMessage } from '@/lib/errors'
import { useLoginMutation } from '@/store/api/authApi'
import { useAppDispatch } from '@/store/hooks'
import { setCredentials } from '@/store/slices/authSlice'

export function LoginPage() {
  useSeo({
    title: 'Sign In',
    description: 'Sign in to your Caspian Horizon account to manage reservations and stays.',
    path: '/login',
  })

  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [login, { isLoading }] = useLoginMutation()

  const from = (location.state as { from?: string } | null)?.from

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!email.trim() || !password) {
      toast.error('Please enter your email and password.')
      return
    }

    try {
      const result = await login({
        email: email.trim(),
        password,
      }).unwrap()

      dispatch(setCredentials({ user: result.user, token: result.token }))
      toast.success(`Welcome back, ${result.user.name.split(' ')[0]}.`)

      const destination =
        from && from !== '/login'
          ? from
          : result.user.role === 'admin'
            ? '/admin'
            : '/'

      navigate(destination, { replace: true })
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Unable to sign in. Please try again.'))
    }
  }

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in to your stay"
      description="Access your reservations, manage upcoming visits, and reserve your next Caspian escape."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="login-email" className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-accent" />
            Email address
          </Label>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="login-password" className="flex items-center gap-2">
            <LockKeyhole className="h-4 w-4 text-accent" />
            Password
          </Label>
          <Input
            id="login-password"
            type="password"
            autoComplete="current-password"
            placeholder="Your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>

        <Button type="submit" variant="gold" size="lg" className="w-full" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Signing in…
            </>
          ) : (
            <>
              Sign in
              <ArrowRight className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New to Caspian Horizon?{' '}
        <Link to="/register" className="font-semibold text-accent hover:text-navy">
          Create an account
        </Link>
      </p>
    </AuthShell>
  )
}
