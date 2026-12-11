import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Lock, ShieldCheck, Sparkles } from 'lucide-react'
import { homeFor, useAuth } from '../auth'
import { BrandLogo, ErrorNote } from '../components/ui'

// Usernames only. Passwords are never embedded in frontend code (see README for the demo password).
const DEMO = [
  ['student01', 'Student'],
  ['triage.priya', 'Triage agent'],
  ['fin.anita', 'Finance staff'],
  ['fin.lead', 'Finance lead'],
  ['mh.rao', 'Counsellor'],
  ['dean.academic', 'Dean'],
  ['admin', 'Admin'],
]

export default function Login({ register }) {
  const { login, register: doRegister } = useAuth()
  const nav = useNavigate()
  const [f, setF] = useState({ username: '', password: '', full_name: '', email: '', program: 'CSE', batch_year: 2027 })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setErr('')
    setBusy(true)
    try {
      const u = register
        ? await doRegister({ ...f, batch_year: Number(f.batch_year) })
        : await login(f.username, f.password)
      nav(homeFor(u.role))
    } catch (x) {
      setErr(x.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-[1.15fr_1fr] bg-paper">
      <div className="relative overflow-hidden bg-gradient-to-br from-brand-dark via-brand to-[#0F4C81] text-white px-8 lg:px-16 py-12 flex flex-col justify-between">
        <div className="relative z-10">
          <BrandLogo dark />
        </div>

        <div className="relative z-10 max-w-xl my-12">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-white/90 mb-5">
            <Sparkles className="h-3.5 w-3.5 text-teal-300" />
            AI-Powered Student Support & Routing
          </div>
          <h1 className="text-4xl lg:text-5xl font-extrabold leading-[1.08] tracking-tight">
            The right support.
            <br />
            <span className="text-blue-200">Without the runaround.</span>
          </h1>
          <p className="mt-5 text-blue-100/85 text-base lg:text-lg leading-relaxed">
            Describe what's happening in your own words. CampusCare identifies the right university department,
            protects sensitive requests, detects campus-wide issues, and escalates anything that stalls.
          </p>

          <div className="mt-8 grid sm:grid-cols-3 gap-3">
            {[
              { icon: Sparkles, title: 'Natural Intake', desc: 'No department guesswork' },
              { icon: ShieldCheck, title: 'Private by Design', desc: 'Anonymous & restricted modes' },
              { icon: CheckCircle2, title: 'SLA Accountable', desc: 'Automatic escalation paths' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-xl bg-white/10 border border-white/10 p-3.5 backdrop-blur-sm">
                <Icon className="h-4 w-4 text-teal-300 mb-2" />
                <div className="text-sm font-semibold">{title}</div>
                <div className="text-xs text-blue-100/75 mt-0.5">{desc}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-blue-100/60">
          <Lock className="h-3.5 w-3.5" />
          <span>Role-based access control · Confidential & anonymous case protection</span>
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md card p-7 sm:p-8 shadow-elevated">
          <form onSubmit={submit} className="space-y-4">
            <div>
              <h2 className="text-2xl font-extrabold text-ink">
                {register ? 'Create a student account' : 'Sign in to CampusCare'}
              </h2>
              <p className="text-sm text-ink-mute mt-1">
                {register ? 'Register to submit and track your support requests.' : 'Access your student portal or staff workspace.'}
              </p>
            </div>

            <ErrorNote error={err} />

            {register && (
              <>
                <div>
                  <label className="label" htmlFor="fn">Full name</label>
                  <input id="fn" className="input" value={f.full_name} onChange={set('full_name')} placeholder="Aarav Sharma" required />
                </div>
                <div>
                  <label className="label" htmlFor="em">University email</label>
                  <input id="em" type="email" className="input" value={f.email} onChange={set('email')} placeholder="aarav@university.edu" required />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label" htmlFor="pg">Program</label>
                    <input id="pg" className="input" value={f.program} onChange={set('program')} />
                  </div>
                  <div>
                    <label className="label" htmlFor="by">Batch year</label>
                    <input id="by" type="number" className="input" value={f.batch_year} onChange={set('batch_year')} />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="label" htmlFor="un">Username</label>
              <input id="un" className="input" value={f.username} onChange={set('username')} autoComplete="username" placeholder="e.g. student01" required />
            </div>
            <div>
              <label className="label" htmlFor="pw">Password</label>
              <input
                id="pw"
                type="password"
                className="input"
                value={f.password}
                onChange={set('password')}
                autoComplete={register ? 'new-password' : 'current-password'}
                placeholder="••••••••"
                required
                minLength={register ? 8 : 1}
              />
            </div>

            <button className="btn-primary w-full py-2.5" disabled={busy}>
              <span>{busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}</span>
              {!busy && <ArrowRight className="h-4 w-4" />}
            </button>

            <div className="text-sm text-ink-soft text-center pt-1">
              {register ? (
                <>
                  Already have an account?{' '}
                  <Link className="text-brand font-semibold hover:underline" to="/login">
                    Sign in
                  </Link>
                </>
              ) : (
                <>
                  New student?{' '}
                  <Link className="text-brand font-semibold hover:underline" to="/register">
                    Create an account
                  </Link>
                </>
              )}
            </div>

            {!register && (
              <div className="pt-4 border-t border-paper-line">
                <div className="text-xs font-semibold uppercase tracking-wider text-ink-mute mb-2.5">
                  Quick-fill demo accounts (password in README)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {DEMO.map(([u, l]) => (
                    <button
                      type="button"
                      key={u}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                        f.username === u
                          ? 'border-brand bg-brand-tint text-brand'
                          : 'border-paper-line bg-white text-ink-soft hover:border-brand-light hover:text-ink'
                      }`}
                      onClick={() => setF({ ...f, username: u })}
                    >
                      <span className="font-semibold">{l}</span>{' '}
                      <span className="text-ink-mute font-mono">{u}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  )
}
