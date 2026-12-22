import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Eye, EyeOff, LockKeyhole } from 'lucide-react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

export function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase) return
    setBusy(true)
    setError('')
    const { error: loginError } = await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (loginError) {
      setError(loginError.message)
      return
    }
    navigate('/admin', { replace: true })
  }

  return (
    <main className="auth-page">
      <Link to="/" className="back-link"><ArrowLeft size={16} /> Back to portfolio</Link>
      <section className="auth-card">
        <div className="auth-icon"><LockKeyhole size={21} /></div>
        <span className="eyebrow">FaskeyTech / Admin</span>
        <h1>Welcome back.</h1>
        <p>Sign in with the admin account configured in Supabase.</p>
        {!isSupabaseConfigured && (
          <div className="notice notice-error">
            Supabase is not configured. Add your project URL and publishable anon key to <code>.env</code>, then restart the dev server.
          </div>
        )}
        {error && <div className="notice notice-error" role="alert">{error}</div>}
        <form className="auth-form" onSubmit={(event) => void handleSubmit(event)}>
          <label>Email address<input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
          <label>
            Password
            <span className="password-field">
              <input type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
              <button type="button" className="icon-button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </span>
          </label>
          <button className="button button-primary full-width" type="submit" disabled={!isSupabaseConfigured || busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <p className="auth-note">Admin accounts are created in Supabase Auth and explicitly granted access in the database.</p>
      </section>
    </main>
  )
}
