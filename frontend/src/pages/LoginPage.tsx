import { useState, type FormEvent } from 'react'
import { ArrowRight, Loader2, LockKeyhole, Mail, UserRound } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { AuthShell } from '@/components/auth/AuthShell'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { getApiErrorMessage } from '@/lib/errors'
import { useLoginMutation } from '@/store/api/authApi'
import { useAppDispatch } from '@/store/hooks'
import { setCredentials } from '@/store/slices/authSlice'

const DEMO_ACCOUNTS = {
  admin: {
    email: 'admin@caspianhotel.com',
    password: 'Admin123!',
  },
  guest: {
    email: 'guest@caspianhotel.com',
    password: 'Guest123!',
  },
}

export function LoginPage() {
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

  const fillDemo = (account: keyof typeof DEMO_ACCOUNTS) => {
    setEmail(DEMO_ACCOUNTS[account].email)
    setPassword(DEMO_ACCOUNTS[account].password)
    toast.info(`Demo ${account} credentials filled. Press Sign in to continue.`)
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

      <div className="mt-6 rounded-2xl border border-border bg-white/70 p-4">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
          Quick demo access
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          <Button type="button" variant="outline" size="sm" onClick={() => fillDemo('admin')}>
            <UserRound className="mr-2 h-4 w-4" />
            Fill Demo Admin
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => fillDemo('guest')}>
            <UserRound className="mr-2 h-4 w-4" />
            Fill Demo Guest
          </Button>
        </div>
        <p className="mt-3 text-[11px] leading-5 text-muted-foreground">
          Admin: admin@caspianhotel.com / Admin123!
          <br />
          Guest: guest@caspianhotel.com / Guest123!
        </p>
      </div>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New to Caspian Horizon?{' '}
        <Link to="/register" className="font-semibold text-accent hover:text-navy">
          Create an account
        </Link>
      </p>
    </AuthShell>
  )
}
