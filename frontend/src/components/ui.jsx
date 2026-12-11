import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Bell,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileSearch,
  Home,
  Inbox,
  Layers,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  MessageSquarePlus,
  Shield,
  Sparkles,
  User,
  Users,
  BarChart3,
  Building2,
  X,
  Briefcase,
} from 'lucide-react'
import { api, ago, remaining } from '../api'
import { useAuth } from '../auth'

const tone = {
  CRITICAL: 'bg-breach text-white ring-1 ring-breach',
  HIGH: 'bg-breach-tint text-breach ring-1 ring-breach/20',
  MEDIUM: 'bg-signal-tint text-signal ring-1 ring-signal/20',
  LOW: 'bg-paper-subtle text-ink-soft ring-1 ring-paper-line',
  NORMAL: 'bg-paper-subtle text-ink-soft ring-1 ring-paper-line',
  CONFIDENTIAL: 'bg-restricted-tint text-restricted ring-1 ring-restricted/20',
  'HIGH-S': 'bg-restricted text-white ring-1 ring-restricted',
  WITHIN: 'bg-route-tint text-route-dark ring-1 ring-route/20',
  APPROACHING: 'bg-signal-tint text-signal ring-1 ring-signal/20',
  BREACHED: 'bg-breach text-white ring-1 ring-breach',
  MET: 'bg-route-tint text-route-dark ring-1 ring-route/20',
  RESOLVED_LATE: 'bg-signal-tint text-signal ring-1 ring-signal/20',
  PAUSED: 'bg-paper-subtle text-ink-soft ring-1 ring-paper-line',
  NONE: 'bg-paper-subtle text-ink-mute ring-1 ring-paper-line',
  AWAITING_HUMAN_REVIEW: 'bg-signal-tint text-signal ring-1 ring-signal/25',
  ESCALATED: 'bg-breach-tint text-breach ring-1 ring-breach/25',
  RESOLVED: 'bg-route-tint text-route-dark ring-1 ring-route/25',
  CLOSED: 'bg-paper-subtle text-ink-mute ring-1 ring-paper-line',
  ASSIGNED: 'bg-brand-tint text-brand ring-1 ring-brand/20',
  IN_PROGRESS: 'bg-brand text-white ring-1 ring-brand',
  WAITING_FOR_STUDENT: 'bg-signal-tint text-signal ring-1 ring-signal/20',
  REOPENED: 'bg-signal-tint text-signal ring-1 ring-signal/25',
  NEW: 'bg-paper-subtle text-ink-soft ring-1 ring-paper-line',
}

export const pretty = (s) =>
  (s || '')
    .replaceAll('_', ' ')
    .toLowerCase()
    .replace(/^\w/, (c) => c.toUpperCase())

export function BrandLogo({ dark = false }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${dark ? 'bg-white/10 text-white' : 'bg-brand text-white'} shadow-sm`}>
        <Sparkles className="h-4 w-4" />
      </span>
      <span className="flex flex-col leading-none">
        <span className={`text-base font-bold tracking-tight ${dark ? 'text-white' : 'text-ink'}`}>CampusCare</span>
        <span className={`text-[10px] font-medium ${dark ? 'text-white/60' : 'text-ink-mute hidden xl:block'}`}>Student Triage & Routing</span>
      </span>
    </span>
  )
}

export function Badge({ v, kind, children, className = '' }) {
  if (!v && !children) return null
  const key = kind === 'sens' && v === 'HIGH' ? 'HIGH-S' : v
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${tone[key] || 'bg-paper-subtle text-ink-soft ring-1 ring-paper-line'} ${className}`}
    >
      {children || (kind === 'sens' && v === 'HIGH' ? 'Restricted' : pretty(v))}
    </span>
  )
}

export function SlaBadge({ sla, status }) {
  const st = sla?.status || status
  const label =
    st === 'WITHIN' ? 'Within SLA' : st === 'APPROACHING' ? 'Approaching SLA' : st === 'BREACHED' ? 'SLA breached' : pretty(st)
  return (
    <span className="inline-flex flex-col items-start">
      <Badge v={st}>
        <Clock className="h-3 w-3" />
        {label}
      </Badge>
      {sla?.seconds_remaining != null && (
        <span className={`text-[11px] mt-1 font-medium tabular-nums ${st === 'BREACHED' ? 'text-breach' : st === 'APPROACHING' ? 'text-signal' : 'text-ink-mute'}`}>
          {remaining(sla.seconds_remaining)}
        </span>
      )}
    </span>
  )
}

export function Confidence({ value, big }) {
  if (value == null) return <span className="text-ink-mute">—</span>
  const p = Math.round(value * 100)
  const c = value >= 0.85 ? 'bg-route' : value >= 0.6 ? 'bg-signal' : 'bg-breach'
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className={`relative ${big ? 'w-32 h-2.5' : 'w-16 h-1.5'} rounded-full bg-paper-line overflow-hidden`}>
        <span className={`absolute inset-y-0 left-0 rounded-full transition-all duration-300 ${c}`} style={{ width: `${p}%` }} />
      </span>
      <span className={`${big ? 'text-xl font-bold' : 'text-xs font-semibold'} tabular-nums text-ink`}>{p}%</span>
    </span>
  )
}

/** Visible routing path from student submission to assigned owner. */
export function RouteTrace({ steps }) {
  return (
    <ol className="flex flex-wrap items-stretch gap-y-3">
      {steps.map((s, i) => (
        <li key={i} className="flex items-center">
          <div
            className={`rounded-xl border px-3.5 py-2.5 min-w-[9.5rem] transition-colors ${
              s.state === 'active'
                ? 'border-route/40 bg-route-tint'
                : s.state === 'warn'
                ? 'border-signal/40 bg-signal-tint'
                : s.state === 'restricted'
                ? 'border-restricted/40 bg-restricted-tint'
                : s.state === 'pending'
                ? 'border-dashed border-paper-line bg-paper/60'
                : 'border-paper-line bg-white'
            }`}
          >
            <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-mute">{s.label}</div>
            <div className="text-sm font-bold text-ink leading-snug mt-0.5">{s.value}</div>
            {s.sub && <div className="text-xs text-ink-soft mt-0.5">{s.sub}</div>}
          </div>
          {i < steps.length - 1 && (
            <div className="flex items-center px-2 text-route" aria-hidden>
              <ArrowRight className="h-4 w-4" />
            </div>
          )}
        </li>
      ))}
    </ol>
  )
}

export function Stat({ label, value, tone: t, to, icon: Icon, hint }) {
  const inner = (
    <div
      className={`card px-4 py-4 h-full transition-all duration-150 ${
        to ? 'hover:border-brand-light/40 hover:shadow-elevated cursor-pointer' : ''
      } ${t === 'warn' ? 'border-signal/40 bg-signal-tint/30' : t === 'bad' ? 'border-breach/40 bg-breach-tint/30' : ''}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="text-xs font-semibold uppercase tracking-wider text-ink-mute">{label}</div>
        {Icon && (
          <span
            className={`p-1.5 rounded-lg ${
              t === 'warn' ? 'bg-signal-tint text-signal' : t === 'bad' ? 'bg-breach-tint text-breach' : 'bg-brand-tint text-brand'
            }`}
          >
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>
      <div className="text-2xl font-extrabold tabular-nums text-ink mt-2">{value ?? '—'}</div>
      {hint && <div className="text-xs text-ink-mute mt-1">{hint}</div>}
    </div>
  )
  return to ? (
    <Link to={to} className="block">
      {inner}
    </Link>
  ) : (
    inner
  )
}

export function Section({ title, subtitle, right, children, className = '', noPad = false }) {
  return (
    <section className={`card overflow-hidden ${className}`}>
      {(title || right) && (
        <header className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-paper-line bg-white">
          <div>
            <h2 className="text-sm font-bold text-ink">{title}</h2>
            {subtitle && <p className="text-xs text-ink-mute mt-0.5">{subtitle}</p>}
          </div>
          {right}
        </header>
      )}
      <div className={noPad ? '' : 'p-5'}>{children}</div>
    </section>
  )
}

export function Field({ label, children }) {
  return (
    <div className="py-2 grid grid-cols-[9.5rem_1fr] gap-3 text-sm border-b border-paper-line/60 last:border-b-0">
      <div className="text-ink-mute font-medium">{label}</div>
      <div className="min-w-0 text-ink font-medium">{children ?? '—'}</div>
    </div>
  )
}

export function ErrorNote({ error }) {
  if (!error) return null
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-breach/25 bg-breach-tint text-breach text-sm px-4 py-3">
      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
      <span>{error}</span>
    </div>
  )
}

export function EmptyState({ icon: Icon = FileSearch, title = 'Nothing here yet', description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-10 px-4">
      <div className="h-11 w-11 rounded-full bg-paper-subtle text-ink-mute flex items-center justify-center mb-3">
        <Icon className="h-5 w-5" />
      </div>
      <div className="text-sm font-semibold text-ink">{title}</div>
      {description && <p className="text-xs text-ink-mute mt-1 max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function LoadingState({ label = 'Loading…' }) {
  return (
    <div className="flex items-center justify-center py-12 text-sm text-ink-mute gap-2.5">
      <span className="h-4 w-4 rounded-full border-2 border-brand/30 border-t-brand animate-spin" />
      <span>{label}</span>
    </div>
  )
}

function Notifications() {
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState([])
  const ref = useRef(null)
  const load = () => api('/notifications').then(setItems).catch(() => {})
  useEffect(() => {
    load()
    const t = setInterval(load, 30000)
    return () => clearInterval(t)
  }, [])
  useEffect(() => {
    const onDoc = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  const unread = items.filter((n) => !n.read).length
  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-label="Notifications"
        className="relative inline-flex items-center justify-center h-9 w-9 rounded-lg border border-paper-line bg-white text-ink-soft hover:text-ink hover:bg-paper transition-colors"
        onClick={() => {
          setOpen(!open)
          if (!open && unread) api('/notifications/read-all', { method: 'POST' }).then(load)
        }}
      >
        <Bell className="h-4 w-4" />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 h-4 min-w-[1rem] px-1 rounded-full bg-breach text-white text-[10px] font-bold flex items-center justify-center">
            {unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-auto card shadow-elevated z-30">
          <div className="px-4 py-2.5 border-b border-paper-line flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-ink-mute">Notifications</span>
            <span className="text-[11px] text-ink-mute">{items.length} recent</span>
          </div>
          {items.length === 0 ? (
            <div className="p-5 text-center text-sm text-ink-mute">You are all caught up.</div>
          ) : (
            items.map((n) => (
              <div key={n.id} className="px-4 py-3 border-b border-paper-line/70 last:border-b-0 text-sm hover:bg-paper/60">
                <div className={n.kind === 'EMERGENCY' || n.kind === 'ESCALATION' ? 'text-breach font-semibold' : 'text-ink'}>
                  {n.message}
                </div>
                <div className="text-[11px] text-ink-mute mt-1">{ago(n.created_at)}</div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}

function getNavForRole(role) {
  if (role === 'STUDENT') {
    return [
      { to: '/student/dashboard', label: 'Home', icon: Home },
      { to: '/student/new-request', label: 'Get Support', icon: MessageSquarePlus },
      { to: '/student/requests', label: 'My Requests', icon: ListChecks },
      { to: '/student/track', label: 'Track Request', icon: FileSearch },
      { to: '/student/profile', label: 'Profile', icon: User },
    ]
  }
  if (role === 'ADMIN') {
    return [
      { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/admin/departments', label: 'Departments', icon: Building2 },
      { to: '/admin/staff', label: 'Staff', icon: Users },
      { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
      { to: '/staff/dashboard', label: 'Case Management', icon: Briefcase },
    ]
  }
  if (role === 'DEAN') {
    return [
      { to: '/dean/dashboard', label: 'Oversight', icon: LayoutDashboard },
      { to: '/staff/escalations', label: 'Escalations', icon: AlertTriangle },
      { to: '/staff/clusters', label: 'Clusters', icon: Layers },
    ]
  }
  if (role === 'TRIAGE_AGENT') {
    return [
      { to: '/staff/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/staff/incoming', label: 'Incoming Requests', icon: Inbox },
      { to: '/staff/triage', label: 'Human Review', icon: Shield },
      { to: '/staff/clusters', label: 'Clusters', icon: Layers },
      { to: '/staff/escalations', label: 'Escalations', icon: AlertTriangle },
    ]
  }
  // DEPARTMENT_STAFF
  return [
    { to: '/staff/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/staff/incoming', label: 'Incoming Requests', icon: Inbox },
    { to: '/staff/assigned', label: 'Assigned Cases', icon: Briefcase },
    { to: '/staff/clusters', label: 'Clusters', icon: Layers },
    { to: '/staff/escalations', label: 'Escalations', icon: AlertTriangle },
  ]
}

export function Layout({ children }) {
  const { user, logout } = useAuth()
  const nav = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const r = user?.role
  const links = getNavForRole(r)

  return (
    <div className="min-h-screen flex flex-col bg-paper">
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-paper-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0 flex-1">
            <Link to="/" className="shrink-0">
              <BrandLogo />
            </Link>
            <nav className="hidden lg:flex items-center gap-0.5 min-w-0">
              {links.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                      isActive
                        ? 'bg-brand-tint text-brand font-semibold'
                        : 'text-ink-soft hover:text-ink hover:bg-paper'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Notifications />
            <div className="hidden sm:flex items-center gap-2.5 pl-2 border-l border-paper-line">
              <div className="h-8 w-8 rounded-full bg-brand-tint text-brand font-bold text-xs flex items-center justify-center shrink-0">
                {(user?.full_name || 'U')
                  .split(' ')
                  .map((w) => w[0])
                  .slice(0, 2)
                  .join('')}
              </div>
              <div className="text-left leading-tight whitespace-nowrap">
                <div className="text-sm font-semibold text-ink">{user?.full_name}</div>
                <div className="text-[11px] text-ink-mute">
                  {pretty(r)}
                  {user?.department ? ` · ${user.department}` : ''}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                logout()
                nav('/login')
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-ink-mute hover:text-breach hover:bg-breach-tint transition-colors whitespace-nowrap shrink-0"
              title="Sign out"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" />
              <span>Sign out</span>
            </button>
            <button
              type="button"
              aria-label="Toggle navigation"
              className="lg:hidden inline-flex items-center justify-center h-9 w-9 rounded-lg border border-paper-line text-ink-soft"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-paper-line bg-white px-4 py-3 space-y-1">
            {links.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium ${
                    isActive ? 'bg-brand-tint text-brand font-semibold' : 'text-ink-soft hover:bg-paper'
                  }`
                }
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4" />
                  {label}
                </span>
                <ChevronRight className="h-4 w-4 opacity-50" />
              </NavLink>
            ))}
            <div className="pt-2 mt-2 border-t border-paper-line flex items-center justify-between px-3 py-2">
              <div className="text-xs text-ink-mute">
                Signed in as <span className="font-semibold text-ink">{user?.full_name}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  logout()
                  nav('/login')
                }}
                className="text-xs font-semibold text-breach"
              >
                Sign out
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-7">{children}</main>
    </div>
  )
}

export { CheckCircle2 }
