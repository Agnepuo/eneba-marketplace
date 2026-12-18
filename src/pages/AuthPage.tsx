import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth.tsx'

function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { user, login, register } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = params.get('next') ?? '/'

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  const isLogin = mode === 'login'

  if (user && !sending) {
    return <Navigate to={next} replace />
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setSending(true)

    try {
      if (isLogin) await login(email, password)
      else await register(name, email, password)
      navigate(next, { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setSending(false)
    }
  }

  const otherLink = `${isLogin ? '/register' : '/login'}${next !== '/' ? `?next=${encodeURIComponent(next)}` : ''}`

  return (
    <main className="page">
      <form className="auth-form panel" onSubmit={(event) => void handleSubmit(event)}>
        <h1>{isLogin ? 'Log in' : 'Create account'}</h1>

        {next.startsWith('/checkout') && (
          <p className="muted">Please log in or create an account to check out.</p>
        )}

        {!isLogin && (
          <label>
            Name
            <input value={name} onChange={(event) => setName(event.target.value)} required autoComplete="name" />
          </label>
        )}

        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            autoComplete="email"
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            minLength={isLogin ? undefined : 6}
            autoComplete={isLogin ? 'current-password' : 'new-password'}
          />
        </label>

        {error && <p className="form-error">{error}</p>}

        <button type="submit" className="button button-large button-full" disabled={sending}>
          {sending ? 'Please wait…' : isLogin ? 'Log in' : 'Create account'}
        </button>

        <p className="muted auth-switch">
          {isLogin ? "Don't have an account? " : 'Already have an account? '}
          <Link to={otherLink}>{isLogin ? 'Sign up' : 'Log in'}</Link>
        </p>
      </form>
    </main>
  )
}

export default AuthPage
