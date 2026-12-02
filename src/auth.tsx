import { useEffect, useState, type FormEvent } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from './supabase'

// undefined while we're still checking storage for a saved login
export function useSession() {
  const [session, setSession] = useState<Session | null>()

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  return session
}

// "jack.lee@..." turns into JL, "admin@..." into A
export function initials(user: User) {
  const name: string = user.user_metadata?.full_name || user.email?.split('@')[0] || '?'
  const words = name.split(/[\s._-]+/).filter(Boolean)
  return words.slice(0, 2).map((w) => w[0].toUpperCase()).join('')
}

// one form for both, the link at the bottom flips between signing in and making an account
export function SignIn() {
  const [mode, setMode] = useState<'in' | 'up'>('in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const signingUp = mode === 'up'

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')
    if (signingUp) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: window.location.origin },
      })
      if (error) setError(error.message)
      // with email confirmation on there's no session yet, they have to click the link first
      else if (!data.session) setNotice('Check your email for a link to finish signing up.')
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setError(error.message)
    }
    setBusy(false)
  }

  function flip() {
    setMode(signingUp ? 'in' : 'up')
    setError('')
    setNotice('')
  }

  return (
    <div className="signin">
      <form className="panel signinbox" onSubmit={submit}>
        <div className="signinhead">
          <img src="/logo.svg" alt="" />
          Deep Soil Monitor
        </div>
        <label className="field">
          Email
          <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="field">
          Password
          <input
            type="password"
            autoComplete={signingUp ? 'new-password' : 'current-password'}
            minLength={signingUp ? 6 : undefined}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {error && <p className="formerror" role="alert">{error}</p>}
        {notice && <p className="formnotice" role="status">{notice}</p>}
        <button className="primary" disabled={busy}>
          {signingUp ? (busy ? 'Creating account…' : 'Create account') : busy ? 'Signing in…' : 'Sign in'}
        </button>
        <button type="button" className="textlink switchmode" onClick={flip}>
          {signingUp ? 'Have an account? Sign in' : 'New here? Create an account'}
        </button>
      </form>
    </div>
  )
}
