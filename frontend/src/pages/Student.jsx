import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  EyeOff,
  FileSearch,
  HelpCircle,
  Lock,
  Mail,
  MessageSquare,
  Send,
  Shield,
  ShieldAlert,
  Sparkles,
  User,
} from 'lucide-react'
import { api, ago, fmt } from '../api'
import { useAuth } from '../auth'
import {
  Badge,
  Confidence,
  EmptyState,
  ErrorNote,
  LoadingState,
  RouteTrace,
  Section,
  SlaBadge,
  Stat,
  pretty,
} from '../components/ui'

const EXAMPLE_PROMPTS = [
  {
    label: "I'm facing a fee payment issue.",
    title: 'Fee payment portal issue',
    description:
      "I'm facing a fee payment issue and unable to complete my registration payment before the deadline.",
    hint: 'Fees or scholarship',
  },
  {
    label: 'I need academic assistance.',
    title: 'Academic assistance request',
    description:
      'I need academic assistance regarding my course registration and upcoming assessment schedule.',
    hint: 'Classes, exams or registration',
  },
  {
    label: 'I want to speak with a counsellor.',
    title: 'Request to speak with a counsellor',
    description:
      'I have been feeling overwhelmed lately and would like to speak confidentially with a student counsellor.',
    hint: 'Wellbeing or someone to talk to',
  },
  {
    label: "I'm having trouble accessing the university portal.",
    title: 'University portal access trouble',
    description:
      "I'm having trouble accessing the university portal and my account credentials are not letting me log in.",
    hint: 'Portal, Wi-Fi or accounts',
  },
]

const HINTS = [
  '',
  'Fees or scholarship',
  'Classes, exams or registration',
  'Portal, Wi-Fi or accounts',
  'Hostel',
  'Health',
  'Wellbeing or someone to talk to',
  'Placements',
  'Accessibility',
  'Safety',
]

const HINT_MAP = {
  'Fees or scholarship': 'Finance / Scholarship',
  'Classes, exams or registration': 'Academics',
  'Portal, Wi-Fi or accounts': 'IT Services',
  Hostel: 'Hostel',
  Health: 'Medical',
  'Wellbeing or someone to talk to': 'Mental Health / Counselling',
  Placements: 'Placement',
  Accessibility: 'Disability Support',
  Safety: 'Campus Safety',
}

function RequestList({ items, emptyTitle = 'No requests yet', emptyDesc = 'Submit a support request and track its progress here.' }) {
  if (!items.length) {
    return (
      <EmptyState
        icon={MessageSquare}
        title={emptyTitle}
        description={emptyDesc}
        action={
          <Link to="/student/new-request" className="btn-primary">
            Get Support
          </Link>
        }
      />
    )
  }
  return (
    <ul className="divide-y divide-paper-line">
      {items.map((r) => (
        <li key={r.id}>
          <Link
            to={`/student/requests/${r.id}`}
            className="flex flex-wrap items-center gap-3 py-3.5 px-3 -mx-3 rounded-xl hover:bg-paper transition-colors"
          >
            <span className="text-xs font-mono font-semibold text-ink-mute bg-paper-subtle px-2 py-1 rounded-md">
              {r.request_number}
            </span>
            <div className="flex-1 min-w-[13rem]">
              <div className="font-semibold text-ink">{r.title}</div>
              <div className="text-xs text-ink-mute mt-0.5">
                {r.human_review ? 'Being verified by support specialist' : r.primary_department || 'Routing in progress'}
                {' · '}Updated {ago(r.updated_at)}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge v={r.priority} />
              <Badge v={r.status} />
            </div>
            <ArrowRight className="h-4 w-4 text-ink-mute hidden sm:block" />
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function StudentDashboard() {
  const { user } = useAuth()
  const nav = useNavigate()
  const [items, setItems] = useState(null)
  const [err, setErr] = useState('')
  const [quickText, setQuickText] = useState('')

  useEffect(() => {
    api('/requests/my')
      .then(setItems)
      .catch((e) => setErr(e.message))
  }, [])

  const list = items || []
  const active = list.filter((r) => !['RESOLVED', 'CLOSED'].includes(r.status))
  const resolved = list.filter((r) => ['RESOLVED', 'CLOSED'].includes(r.status))

  const startSupport = (e) => {
    e.preventDefault()
    if (!quickText.trim()) {
      nav('/student/new-request')
      return
    }
    nav('/student/new-request', { state: { initialPrompt: quickText.trim() } })
  }

  return (
    <div className="space-y-6">
      {/* Hero / Welcoming Intake */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-dark via-brand to-[#1D4ED8] text-white p-6 sm:p-8 shadow-elevated">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-blue-100 mb-3">
            <Sparkles className="h-3.5 w-3.5 text-teal-300" />
            Hi {user.full_name.split(' ')[0]} · CampusCare Student Portal
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            Don't know where to get help? Start here.
          </h1>
          <p className="text-blue-100/90 mt-2 text-sm sm:text-base max-w-2xl">
            Tell us what's happening. We'll help you find the right support.
          </p>

          <form onSubmit={startSupport} className="mt-5 flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={quickText}
              onChange={(e) => setQuickText(e.target.value)}
              placeholder="Describe your issue in your own words (e.g., fee portal error, Wi-Fi outage, need a counsellor)..."
              className="flex-1 rounded-xl bg-white text-ink placeholder:text-ink-mute px-4 py-3 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-300"
            />
            <button type="submit" className="btn bg-route hover:bg-route-dark text-white px-6 py-3 rounded-xl font-semibold shadow-sm shrink-0">
              <span>Get Support</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-blue-200/80 mb-2">
              Try an example prompt
            </div>
            <div className="flex flex-wrap gap-2">
              {EXAMPLE_PROMPTS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => nav('/student/new-request', { state: { preset: p } })}
                  className="rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 px-3 py-1.5 text-xs font-medium text-white transition-colors text-left"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <ErrorNote error={err} />

      {/* Stats + Quick Track */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat label="Total requests" value={items ? list.length : '—'} icon={MessageSquare} to="/student/requests" />
        <Stat label="Active cases" value={items ? active.length : '—'} icon={Clock} tone={active.length ? 'warn' : ''} />
        <Stat label="Resolved" value={items ? resolved.length : '—'} icon={CheckCircle2} />
        <Link
          to="/student/track"
          className="card px-4 py-4 h-full flex flex-col justify-between hover:border-brand-light/40 hover:shadow-elevated transition-all"
        >
          <div className="flex items-start justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-mute">Quick Tracking</span>
            <span className="p-1.5 rounded-lg bg-route-tint text-route">
              <FileSearch className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-sm font-bold text-ink">Track a Request ID</span>
            <ArrowRight className="h-4 w-4 text-brand" />
          </div>
        </Link>
      </div>

      {/* Recent Support Requests */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Section
          title="Recent Active Requests"
          subtitle="Cases currently being handled by university teams"
          right={
            <Link to="/student/requests" className="text-xs font-semibold text-brand hover:underline">
              View all
            </Link>
          }
        >
          {!items ? <LoadingState /> : <RequestList items={active.slice(0, 5)} emptyTitle="No active requests" emptyDesc="You have no open support cases right now." />}
        </Section>

        <Section
          title="Recently Resolved"
          subtitle="Completed requests and resolution confirmations"
        >
          {!items ? <LoadingState /> : <RequestList items={resolved.slice(0, 5)} emptyTitle="No resolved requests yet" emptyDesc="Resolved cases will appear here for your confirmation." />}
        </Section>
      </div>
    </div>
  )
}

export function MyRequests() {
  const [items, setItems] = useState(null)
  const [filter, setFilter] = useState('ALL')
  const [err, setErr] = useState('')

  useEffect(() => {
    api('/requests/my')
      .then(setItems)
      .catch((e) => setErr(e.message))
  }, [])

  const shown = (items || []).filter((r) => {
    if (filter === 'ACTIVE') return !['RESOLVED', 'CLOSED'].includes(r.status)
    if (filter === 'RESOLVED') return ['RESOLVED', 'CLOSED'].includes(r.status)
    return true
  })

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">My Support Requests</h1>
          <p className="text-sm text-ink-mute mt-0.5">All requests you have submitted, with live status and department routing.</p>
        </div>
        <Link to="/student/new-request" className="btn-primary">
          Get Support
        </Link>
      </div>

      <ErrorNote error={err} />

      <Section
        title={`Requests (${shown.length})`}
        right={
          <div className="flex items-center gap-1 bg-paper-subtle p-1 rounded-lg">
            {[
              ['ALL', 'All'],
              ['ACTIVE', 'Active'],
              ['RESOLVED', 'Resolved'],
            ].map(([k, l]) => (
              <button
                key={k}
                type="button"
                onClick={() => setFilter(k)}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                  filter === k ? 'bg-white text-ink shadow-sm' : 'text-ink-mute hover:text-ink'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        }
      >
        {!items ? <LoadingState /> : <RequestList items={shown} />}
      </Section>
    </div>
  )
}

export function TrackRequest() {
  const [items, setItems] = useState(null)
  const [query, setQuery] = useState('')
  const [err, setErr] = useState('')
  const nav = useNavigate()

  useEffect(() => {
    api('/requests/my')
      .then(setItems)
      .catch((e) => setErr(e.message))
  }, [])

  const handleLookup = (e) => {
    e.preventDefault()
    setErr('')
    const q = query.trim().toLowerCase()
    if (!q) return
    const match = (items || []).find(
      (r) => r.request_number.toLowerCase() === q || String(r.id) === q || r.title.toLowerCase().includes(q)
    )
    if (match) {
      nav(`/student/requests/${match.id}`)
    } else {
      setErr('No matching request found in your account. Check the Request ID (e.g. CC-2026-0001) or select from the list below.')
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">Track a Request</h1>
        <p className="text-sm text-ink-mute mt-1">Enter your Request ID to view its live status, timeline, and department updates.</p>
      </div>

      <div className="card p-6">
        <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3">
          <input
            className="input flex-1"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter Request ID (e.g. CC-2026-0001) or keyword..."
          />
          <button type="submit" className="btn-primary shrink-0">
            <FileSearch className="h-4 w-4" />
            Track Request
          </button>
        </form>
        <div className="mt-3">
          <ErrorNote error={err} />
        </div>
      </div>

      <Section title="Your Recent Requests">
        {!items ? <LoadingState /> : <RequestList items={items} />}
      </Section>
    </div>
  )
}

function TriageResult({ r, onReset }) {
  const nav = useNavigate()

  if (r.is_crisis) {
    return (
      <div className="card border-2 border-breach bg-breach-tint/60 p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-xl bg-breach text-white flex items-center justify-center shrink-0">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-breach">You're not alone. Immediate support is on the way.</h2>
            <p className="mt-1.5 text-sm text-ink leading-relaxed">{r.summary}</p>
          </div>
        </div>
        <div className="rounded-xl bg-white border border-breach/20 p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-ink-mute">Request ID</div>
            <div className="font-mono font-bold text-ink">{r.request_number}</div>
          </div>
          <Badge v={r.priority} />
        </div>
        <div className="flex flex-wrap gap-3">
          <button className="btn-primary" onClick={() => nav(`/student/requests/${r.id}`)}>
            View Request & Crisis Resources
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="card overflow-hidden border-route/30 shadow-elevated">
      <div className="bg-gradient-to-r from-brand-dark via-brand to-route px-6 py-4 text-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-white/15 flex items-center justify-center">
            <Sparkles className="h-4 w-4 text-teal-200" />
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-blue-100">AI Triage & Routing Result</div>
            <div className="text-sm font-bold">Request {r.request_number} submitted</div>
          </div>
        </div>
        <Badge v={r.status} className="bg-white/15 text-white ring-white/25" />
      </div>

      <div className="p-6 space-y-6">
        {r.human_review ? (
          <div className="rounded-xl border border-signal/30 bg-signal-tint p-4 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-signal shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-ink text-sm">Human review required</div>
              <p className="text-sm text-ink-soft mt-0.5">
                Your request has been queued for a triage specialist to verify the best department before assignment.
              </p>
            </div>
          </div>
        ) : (
          <RouteTrace
            steps={[
              { label: 'Submitted', value: r.request_number, sub: 'Student request' },
              { label: 'Category', value: r.category || 'General', sub: r.subcategory || 'Classified' },
              {
                label: 'Primary Department',
                value: r.primary_department || 'Pending',
                state: r.privacy_mode !== 'NORMAL' ? 'restricted' : 'active',
              },
              ...(r.supporting_departments?.length
                ? [{ label: 'Supporting', value: r.supporting_departments.join(', ') }]
                : []),
            ]}
          />
        )}

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl bg-paper p-3.5 border border-paper-line">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-mute">Detected Issue</div>
            <div className="text-sm font-bold text-ink mt-1">{r.title}</div>
            <div className="text-xs text-ink-soft mt-0.5">
              {r.category}
              {r.subcategory ? ` · ${r.subcategory}` : ''}
            </div>
          </div>
          <div className="rounded-xl bg-paper p-3.5 border border-paper-line">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-mute">Primary Department</div>
            <div className="text-sm font-bold text-ink mt-1">
              {r.human_review ? 'Pending verification' : r.primary_department || '—'}
            </div>
            {r.supporting_departments?.length > 0 && (
              <div className="text-xs text-ink-soft mt-0.5">+ {r.supporting_departments.join(', ')}</div>
            )}
          </div>
          <div className="rounded-xl bg-paper p-3.5 border border-paper-line">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-mute">Priority Level</div>
            <div className="mt-1.5">
              <Badge v={r.priority} />
            </div>
          </div>
          <div className="rounded-xl bg-paper p-3.5 border border-paper-line">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-mute">AI Confidence</div>
            <div className="mt-1.5">
              <Confidence value={r.ai_confidence} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-paper-line bg-paper/60 p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-ink-mute mb-1">Routing Explanation</div>
          <p className="text-sm text-ink leading-relaxed">{r.summary}</p>
          {r.sla?.due_at && (
            <div className="mt-3 pt-3 border-t border-paper-line flex flex-wrap items-center gap-3 text-xs text-ink-soft">
              <span className="font-semibold text-ink">Target response:</span>
              <SlaBadge sla={r.sla} />
            </div>
          )}
        </div>

        {r.anonymous && (
          <div className="rounded-xl border border-restricted/30 bg-restricted-tint px-4 py-3 text-sm text-restricted flex items-center gap-2.5 font-medium">
            <EyeOff className="h-4 w-4 shrink-0" />
            <span>Anonymous mode enabled: staff handling this case see your Request ID only, never your identity.</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button className="btn-primary" onClick={() => nav(`/student/requests/${r.id}`)}>
            Track This Request
            <ArrowRight className="h-4 w-4" />
          </button>
          <button className="btn-ghost" onClick={onReset}>
            Submit Another Request
          </button>
        </div>
      </div>
    </div>
  )
}

export function NewRequest() {
  const location = useLocation()
  const preset = location.state?.preset
  const initialPrompt = location.state?.initialPrompt

  const [step, setStep] = useState(preset || initialPrompt ? 'followup' : 'describe')
  const [draft, setDraft] = useState(preset?.description || initialPrompt || '')
  const [title, setTitle] = useState(preset?.title || (initialPrompt ? initialPrompt.split(/[.!?\n]/)[0].trim().slice(0, 70) : ''))
  const [description, setDescription] = useState(preset?.description || initialPrompt || '')
  const [hint, setHint] = useState(preset?.hint || '')
  const [privacyMode, setPrivacyMode] = useState('NORMAL')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState(null)
  const chatEndRef = useRef(null)

  useEffect(() => {
    const p = location.state?.preset
    const q = location.state?.initialPrompt
    if (p) {
      setResult(null)
      setDraft(p.description)
      setTitle(p.title)
      setDescription(p.description)
      setHint(p.hint || '')
      setStep('followup')
    } else if (q) {
      setResult(null)
      setDraft(q)
      const firstSentence = q.split(/[.!?\n]/)[0].trim()
      setTitle(firstSentence.length >= 4 ? firstSentence.slice(0, 70) : 'Student support request')
      setDescription(q)
      setStep('followup')
    }
  }, [location.state])

  useEffect(() => {
    if (busy) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }, [busy])

  const handleFirstMessage = (e) => {
    e.preventDefault()
    if (draft.trim().length < 10) {
      setErr('Please share a little more detail (at least 10 characters) so we can route your request accurately.')
      return
    }
    setErr('')
    const text = draft.trim()
    setDescription(text)
    if (!title) {
      const firstSentence = text.split(/[.!?\n]/)[0].trim()
      setTitle(firstSentence.length >= 4 ? firstSentence.slice(0, 70) : 'Student support request')
    }
    setStep('followup')
  }

  const handleSubmitToBackend = async (e) => {
    e.preventDefault()
    setErr('')
    setBusy(true)
    try {
      const res = await api('/requests', {
        method: 'POST',
        body: {
          title: title.trim() || description.slice(0, 60),
          description: description.trim(),
          privacy_mode: privacyMode,
          category_hint: HINT_MAP[hint] || null,
        },
      })
      setResult(res)
    } catch (x) {
      setErr(x.message)
    } finally {
      setBusy(false)
    }
  }

  const resetAll = () => {
    setResult(null)
    setStep('describe')
    setDraft('')
    setTitle('')
    setDescription('')
    setHint('')
    setPrivacyMode('NORMAL')
    setErr('')
  }

  if (result) {
    return (
      <div className="max-w-4xl mx-auto space-y-4">
        <TriageResult r={result} onReset={resetAll} />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">AI Support Assistant</h1>
        <p className="text-sm text-ink-mute mt-1">
          Explain your issue naturally. You don't need to know which university office handles it.
        </p>
      </div>

      <div className="card overflow-hidden shadow-elevated">
        {/* Chat header */}
        <div className="px-5 py-3.5 border-b border-paper-line bg-paper/70 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="h-8 w-8 rounded-lg bg-brand text-white flex items-center justify-center">
              <Bot className="h-4 w-4" />
            </span>
            <div>
              <div className="text-sm font-bold text-ink">CampusCare Triage Assistant</div>
              <div className="text-[11px] text-route font-medium flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-route" />
                Connected to automated triage & routing engine
              </div>
            </div>
          </div>
          {step === 'followup' && (
            <button type="button" onClick={resetAll} className="text-xs font-semibold text-ink-mute hover:text-ink">
              Start over
            </button>
          )}
        </div>

        {/* Conversation stream */}
        <div className="p-5 sm:p-6 space-y-5 bg-paper/30">
          {/* AI Greeting */}
          <div className="flex items-start gap-3 max-w-2xl">
            <div className="h-8 w-8 rounded-full bg-brand-tint text-brand flex items-center justify-center shrink-0 mt-0.5">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="rounded-2xl rounded-tl-sm bg-white border border-paper-line px-4 py-3 text-sm text-ink shadow-sm space-y-2">
              <p className="font-medium">
                Hi! Tell me what's going on in your own words. Include any upcoming deadline or whether classmates/batchmates are affected too.
              </p>
              {step === 'describe' && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {EXAMPLE_PROMPTS.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => {
                        setDraft(p.description)
                        setTitle(p.title)
                        setDescription(p.description)
                        setHint(p.hint)
                        setStep('followup')
                      }}
                      className="rounded-lg border border-paper-line bg-paper hover:border-brand-light hover:bg-brand-tint/40 px-2.5 py-1 text-xs font-medium text-ink-soft transition-colors"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Student's initial message (once entered) */}
          {step === 'followup' && (
            <>
              <div className="flex items-start justify-end gap-3">
                <div className="rounded-2xl rounded-tr-sm bg-brand text-white px-4 py-3 text-sm shadow-sm max-w-xl whitespace-pre-wrap">
                  {description}
                </div>
                <div className="h-8 w-8 rounded-full bg-brand text-white flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold">
                  <User className="h-4 w-4" />
                </div>
              </div>

              {/* AI Follow-up confirmation */}
              <div className="flex items-start gap-3 max-w-2xl">
                <div className="h-8 w-8 rounded-full bg-brand-tint text-brand flex items-center justify-center shrink-0 mt-0.5">
                  <Sparkles className="h-4 w-4" />
                </div>
                <form
                  onSubmit={handleSubmitToBackend}
                  className="flex-1 rounded-2xl rounded-tl-sm bg-white border border-paper-line p-4 sm:p-5 text-sm shadow-sm space-y-4"
                >
                  <p className="text-ink font-medium">
                    Got it. Before I run AI triage and route this to the right team, please confirm a quick summary and your privacy preference:
                  </p>

                  <ErrorNote error={err} />

                  <div>
                    <label className="label" htmlFor="req-title">Short title</label>
                    <input
                      id="req-title"
                      className="input"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                      minLength={4}
                      placeholder="e.g. Fee payment keeps failing"
                    />
                  </div>

                  <div>
                    <label className="label" htmlFor="req-desc">Details (edit if you want to add context or deadlines)</label>
                    <textarea
                      id="req-desc"
                      className="input min-h-[96px]"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      required
                      minLength={10}
                    />
                  </div>

                  <div>
                    <label className="label" htmlFor="req-hint">Topic hint (optional)</label>
                    <select id="req-hint" className="input" value={hint} onChange={(e) => setHint(e.target.value)}>
                      {HINTS.map((h) => (
                        <option key={h} value={h}>
                          {h || "Not sure — let AI decide"}
                        </option>
                      ))}
                    </select>
                  </div>

                  <fieldset>
                    <legend className="label">Privacy level</legend>
                    <div className="grid sm:grid-cols-3 gap-2.5">
                      {[
                        ['NORMAL', 'Normal', 'Routed to the right team as usual.'],
                        ['CONFIDENTIAL', 'Confidential', 'Never clustered; need-to-know staff only.'],
                        ['ANONYMOUS', 'Anonymous', 'Staff see a Request ID only, not your name.'],
                      ].map(([v, l, d]) => (
                        <label
                          key={v}
                          className={`cursor-pointer rounded-xl border p-3 transition-colors ${
                            privacyMode === v
                              ? v === 'NORMAL'
                                ? 'border-brand bg-brand-tint/60'
                                : 'border-restricted bg-restricted-tint'
                              : 'border-paper-line hover:bg-paper'
                          }`}
                        >
                          <input
                            type="radio"
                            className="sr-only"
                            name="privacy"
                            value={v}
                            checked={privacyMode === v}
                            onChange={() => setPrivacyMode(v)}
                          />
                          <div className="font-bold text-xs text-ink flex items-center justify-between">
                            <span>{l}</span>
                            {privacyMode === v && <Check className="h-3.5 w-3.5 text-brand" />}
                          </div>
                          <div className="text-[11px] text-ink-soft mt-1 leading-snug">{d}</div>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs text-ink-mute">You'll see the routing decision immediately.</span>
                    <button type="submit" className="btn-primary" disabled={busy}>
                      {busy ? (
                        <>
                          <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                          Analyzing & Routing…
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4" />
                          Analyze & Submit Request
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </>
          )}

          {busy && (
            <div className="flex items-center gap-3 text-xs text-ink-mute pl-11">
              <span className="inline-flex gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-brand animate-bounce" />
                <span className="h-1.5 w-1.5 rounded-full bg-brand animate-bounce [animation-delay:120ms]" />
                <span className="h-1.5 w-1.5 rounded-full bg-brand animate-bounce [animation-delay:240ms]" />
              </span>
              <span>Classifying issue, checking sensitivity, and finding the right department…</span>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Chat composer (only on step 1) */}
        {step === 'describe' && (
          <form onSubmit={handleFirstMessage} className="p-4 border-t border-paper-line bg-white space-y-2">
            <ErrorNote error={err} />
            <div className="flex gap-2.5 items-end">
              <textarea
                rows={2}
                className="input flex-1 resize-none"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    handleFirstMessage(e)
                  }
                }}
                placeholder="Describe what's happening (e.g. Our CSE 2027 batch can't pay semester fees and the deadline is tomorrow)..."
              />
              <button type="submit" className="btn-primary h-10 px-4 shrink-0">
                <Send className="h-4 w-4" />
                <span>Continue</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export function StudentRequestDetail() {
  const { id } = useParams()
  const [r, setR] = useState(null)
  const [msg, setMsg] = useState('')
  const [reopenReason, setReopenReason] = useState('')
  const [showReopen, setShowReopen] = useState(false)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const load = () =>
    api(`/requests/${id}`)
      .then(setR)
      .catch((e) => setErr(e.message))

  useEffect(() => {
    load()
  }, [id])

  const act = async (path, body) => {
    setErr('')
    setBusy(true)
    try {
      const updated = await api(`/requests/${id}/${path}`, { method: 'POST', body })
      setR(updated)
      setMsg('')
      setReopenReason('')
      setShowReopen(false)
    } catch (x) {
      setErr(x.message)
    } finally {
      setBusy(false)
    }
  }

  if (!r) return err ? <ErrorNote error={err} /> : <LoadingState label="Loading request details…" />

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/student/requests" className="text-xs font-semibold text-brand hover:underline">
            ← Back to My Requests
          </Link>
          <div className="flex items-center gap-2.5 mt-2">
            <span className="font-mono text-xs font-semibold text-ink-mute bg-paper-subtle px-2.5 py-1 rounded-md">
              {r.request_number}
            </span>
            <Badge v={r.status} />
            <Badge v={r.priority} />
          </div>
          <h1 className="text-2xl font-extrabold text-ink mt-2">{r.title}</h1>
        </div>
      </div>

      <ErrorNote error={err} />

      <div className="grid lg:grid-cols-[1fr_23rem] gap-6">
        <div className="space-y-6">
          <Section title="Issue Description">
            <p className="whitespace-pre-wrap text-sm text-ink-soft leading-relaxed">{r.description}</p>
            {r.is_crisis && (
              <div className="mt-4 rounded-xl border border-breach/30 bg-breach-tint text-breach p-4 text-sm font-semibold">
                {r.summary}
              </div>
            )}
          </Section>

          <Section title="Progress Timeline" subtitle="Live tracking from submission to resolution">
            <ol className="relative border-l-2 border-paper-line ml-3 space-y-5 py-1">
              {r.timeline.map((s) => (
                <li key={s.step} className="pl-6 relative">
                  <span
                    className={`absolute -left-[9px] top-0.5 h-4 w-4 rounded-full border-2 flex items-center justify-center ${
                      s.done
                        ? 'bg-route border-route text-white'
                        : s.current
                        ? 'bg-signal border-signal text-white'
                        : 'bg-white border-paper-line'
                    }`}
                  />
                  <div className={`text-sm font-semibold ${s.done || s.current ? 'text-ink' : 'text-ink-mute'}`}>
                    {s.step}
                  </div>
                  {s.at ? (
                    <div className="text-xs text-ink-mute mt-0.5">{fmt(s.at)}</div>
                  ) : (
                    <div className="text-xs text-ink-mute mt-0.5">{s.current ? 'In progress' : 'Pending'}</div>
                  )}
                </li>
              ))}
            </ol>
            {r.status === 'ESCALATED' && (
              <div className="mt-4 rounded-xl border border-breach/25 bg-breach-tint px-4 py-3 text-xs font-semibold text-breach flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>Escalation update: This case has been escalated for higher-level review.</span>
              </div>
            )}
          </Section>

          <Section title="Messages with Support Team">
            <div className="space-y-3 mb-4">
              {r.messages.length === 0 ? (
                <div className="text-sm text-ink-mute">No messages yet. Add a follow-up note below if needed.</div>
              ) : (
                r.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`rounded-xl p-3.5 text-sm ${
                      m.from_staff
                        ? 'bg-route-tint border border-route/20 mr-6'
                        : 'bg-paper border border-paper-line ml-6'
                    }`}
                  >
                    <div className="text-xs font-semibold text-ink-mute flex items-center justify-between">
                      <span>{m.author}</span>
                      <span>{ago(m.created_at)}</span>
                    </div>
                    <div className="mt-1.5 whitespace-pre-wrap text-ink">{m.body}</div>
                  </div>
                ))
              )}
            </div>
            {!['CLOSED'].includes(r.status) && (
              <div className="flex gap-2">
                <input
                  className="input"
                  value={msg}
                  onChange={(e) => setMsg(e.target.value)}
                  placeholder="Write a follow-up message..."
                />
                <button
                  className="btn-primary shrink-0"
                  disabled={!msg.trim() || busy}
                  onClick={() => act('message', { body: msg })}
                >
                  <Send className="h-4 w-4" />
                  Send
                </button>
              </div>
            )}
          </Section>
        </div>

        <aside className="space-y-5">
          <Section title="Case Details">
            <div className="space-y-3.5 text-sm">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-ink-mute">Assigned Department</div>
                <div className="font-bold text-ink mt-1 flex items-center gap-1.5">
                  <Building2 className="h-4 w-4 text-brand" />
                  {r.human_review ? 'Being verified by a specialist' : r.primary_department || 'Pending'}
                </div>
                {r.supporting_departments?.length > 0 && (
                  <div className="text-xs text-ink-soft mt-0.5">Supporting: {r.supporting_departments.join(', ')}</div>
                )}
              </div>

              {r.assigned_to && (
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-ink-mute">Handled By</div>
                  <div className="font-semibold text-ink mt-0.5">{r.assigned_to}</div>
                </div>
              )}

              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-ink-mute">Target Response (SLA)</div>
                <div className="mt-1">
                  <SlaBadge sla={r.sla} />
                </div>
                {r.sla?.due_at && (
                  <div className="text-xs text-ink-mute mt-1">Target due: {fmt(r.sla.due_at)}</div>
                )}
              </div>

              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-ink-mute">Privacy Mode</div>
                <div className="font-medium text-ink mt-0.5">{pretty(r.privacy_mode)}</div>
              </div>

              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-ink-mute">Submitted</div>
                <div className="text-ink-soft mt-0.5">{fmt(r.created_at)}</div>
              </div>

              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-ink-mute">Last Updated</div>
                <div className="text-ink-soft mt-0.5">{fmt(r.updated_at)}</div>
              </div>
            </div>
          </Section>

          {r.status === 'RESOLVED' && (
            <Section title="Was this resolved?" className="border-route/40">
              {r.resolution_note && (
                <p className="text-sm text-ink-soft bg-route-tint rounded-lg p-3 mb-4">{r.resolution_note}</p>
              )}
              {!showReopen ? (
                <div className="flex flex-col gap-2">
                  <button className="btn-accent w-full" disabled={busy} onClick={() => act('confirm')}>
                    <CheckCircle2 className="h-4 w-4" />
                    Yes, close this request
                  </button>
                  <button className="btn-ghost w-full" disabled={busy} onClick={() => setShowReopen(true)}>
                    No, reopen request
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <textarea
                    rows={3}
                    className="input"
                    placeholder="What is still not working?"
                    value={reopenReason}
                    onChange={(e) => setReopenReason(e.target.value)}
                  />
                  <div className="flex gap-2">
                    <button
                      className="btn-primary flex-1"
                      disabled={reopenReason.trim().length < 3 || busy}
                      onClick={() => act('reopen', { body: reopenReason })}
                    >
                      Reopen
                    </button>
                    <button className="btn-ghost" onClick={() => setShowReopen(false)}>
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </Section>
          )}
        </aside>
      </div>
    </div>
  )
}

export function StudentProfile() {
  const { user, logout } = useAuth()
  const nav = useNavigate()
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">Student Profile</h1>
        <p className="text-sm text-ink-mute mt-1">Your CampusCare account details and privacy information.</p>
      </div>

      <Section title="Account Information">
        <div className="flex items-center gap-4 pb-5 mb-4 border-b border-paper-line">
          <div className="h-14 w-14 rounded-2xl bg-brand-tint text-brand font-extrabold text-lg flex items-center justify-center">
            {user?.full_name
              ?.split(' ')
              .map((w) => w[0])
              .slice(0, 2)
              .join('')}
          </div>
          <div>
            <div className="text-lg font-bold text-ink">{user?.full_name}</div>
            <div className="text-sm text-ink-mute font-mono">@{user?.username}</div>
          </div>
        </div>

        <div className="space-y-3 text-sm">
          <div className="flex items-center justify-between py-2 border-b border-paper-line/60">
            <span className="text-ink-mute flex items-center gap-2">
              <Mail className="h-4 w-4" /> Email
            </span>
            <span className="font-medium text-ink">{user?.email || '—'}</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-paper-line/60">
            <span className="text-ink-mute flex items-center gap-2">
              <Shield className="h-4 w-4" /> Role
            </span>
            <Badge v="ASSIGNED">{pretty(user?.role)}</Badge>
          </div>
          {user?.batch && (
            <div className="flex items-center justify-between py-2 border-b border-paper-line/60">
              <span className="text-ink-mute flex items-center gap-2">
                <HelpCircle className="h-4 w-4" /> Program / Batch
              </span>
              <span className="font-medium text-ink">{user.batch}</span>
            </div>
          )}
        </div>

        <div className="mt-6 pt-4 border-t border-paper-line flex items-center justify-between">
          <span className="text-xs text-ink-mute flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5" /> Session token stored in tab memory only
          </span>
          <button
            className="btn-ghost text-breach hover:bg-breach-tint"
            onClick={() => {
              logout()
              nav('/login')
            }}
          >
            Sign out
          </button>
        </div>
      </Section>
    </div>
  )
}
