import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  Clock,
  Flame,
  Inbox,
  Layers,
  Shield,
  ShieldAlert,
} from 'lucide-react'
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { api } from '../api'
import { useAuth } from '../auth'
import RequestTable from '../components/RequestTable'
import { ErrorNote, LoadingState, Section, Stat } from '../components/ui'

const PRIO_COLORS = { LOW: '#94A3B8', MEDIUM: '#D97706', HIGH: '#EA580C', CRITICAL: '#DC2626' }

export function Analytics({ a }) {
  if (!a) return null
  return (
    <div className="grid lg:grid-cols-3 gap-5">
      <Section title="Department Workload" subtitle="Requests routed by primary department" className="lg:col-span-2">
        <div className="h-64">
          <ResponsiveContainer>
            <BarChart data={a.by_department} layout="vertical" margin={{ left: 12, right: 20 }}>
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
              <YAxis type="category" dataKey="name" width={165} tick={{ fontSize: 11, fill: '#334155' }} />
              <Tooltip
                contentStyle={{ borderRadius: '0.75rem', border: '1px solid #E2E8F0', fontSize: '12px' }}
              />
              <Bar dataKey="count" fill="#1E3A8A" radius={[0, 6, 6, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Section>

      <Section title="Routing & SLA Quality" subtitle={`Engine: ${a.engine}`}>
        <dl className="grid grid-cols-2 gap-3.5 text-sm">
          {[
            ['AI auto-routed', `${a.auto_route_rate}%`],
            ['Human fallback', `${a.human_fallback_rate}%`],
            ['Avg. route time', a.avg_routing_minutes != null ? `${a.avg_routing_minutes} min` : '—'],
            ['SLA breaches', a.sla_breach_count],
            ['Reassignments', a.reassignment_count],
            ['Multi-dept cases', a.multi_department_cases],
            ['Sensitive (count)', a.sensitive_cases_total],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl bg-paper p-2.5 border border-paper-line/70">
              <dt className="text-ink-mute text-[11px] font-semibold uppercase tracking-wider">{k}</dt>
              <dd className="text-lg font-extrabold tabular-nums text-ink mt-0.5">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="h-24 mt-4">
          <ResponsiveContainer>
            <BarChart data={a.by_priority}>
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748B' }} />
              <Tooltip contentStyle={{ borderRadius: '0.75rem', border: '1px solid #E2E8F0', fontSize: '12px' }} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]} isAnimationActive={false}>
                {a.by_priority.map((p) => (
                  <Cell key={p.name} fill={PRIO_COLORS[p.name]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Section>

      {a.top_clusters.length > 0 && (
        <Section title="Recurring Issue Clusters" subtitle="Active non-sensitive clusters with highest student impact" className="lg:col-span-2">
          <ul className="divide-y divide-paper-line">
            {a.top_clusters.map((c) => (
              <li key={c.id}>
                <Link
                  to={`/staff/clusters/${c.id}`}
                  className="flex items-center gap-3 hover:bg-paper rounded-xl -mx-2 px-3 py-2.5 transition-colors"
                >
                  <span className="font-semibold text-ink flex-1">{c.label}</span>
                  <span className="text-xs font-medium text-ink-soft bg-paper-subtle px-2 py-0.5 rounded-md">
                    {c.primary_department}
                  </span>
                  <span className="text-sm tabular-nums font-bold text-ink">
                    {c.affected_count}
                    {c.population ? ` / ${c.population}` : ''} students
                  </span>
                  {c.affected_pct != null && (
                    <span className="text-xs font-semibold text-route w-12 text-right">{c.affected_pct}%</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {a.routing_mismatches.length > 0 && (
        <Section title="Routing Rule Mismatches" subtitle="Cases bounced across departments">
          <ul className="text-sm space-y-2.5">
            {a.routing_mismatches.map((r) => (
              <li key={r.id} className="rounded-xl bg-signal-tint/60 border border-signal/25 p-3">
                <Link className="text-brand font-mono font-bold hover:underline" to={`/staff/requests/${r.id}`}>
                  {r.request_number}
                </Link>
                <div className="text-xs text-ink-soft mt-0.5">
                  Bounced across departments ({r.reassignment_count} reassignments)
                </div>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  )
}

export default function StaffDashboard({ mode = 'dashboard' }) {
  const { user } = useAuth()
  const [d, setD] = useState(null)
  const [rows, setRows] = useState(null)
  const [depts, setDepts] = useState([])
  const [err, setErr] = useState('')
  const [f, setF] = useState({
    department: '',
    priority: '',
    status: '',
    sensitivity: '',
    scope: '',
    sla: '',
    conf: '',
    mine: mode === 'assigned',
  })

  useEffect(() => {
    setF((prev) => ({ ...prev, mine: mode === 'assigned' }))
  }, [mode])

  useEffect(() => {
    api('/staff/dashboard').then(setD).catch((e) => setErr(e.message))
    api('/departments').then(setDepts).catch(() => {})
  }, [])

  useEffect(() => {
    const p = new URLSearchParams()
    Object.entries(f).forEach(([k, v]) => {
      if (v && k !== 'conf') p.set(k, v)
    })
    if (f.conf === 'high') p.set('min_conf', 0.85)
    if (f.conf === 'medium') {
      p.set('min_conf', 0.6)
      p.set('max_conf', 0.85)
    }
    if (f.conf === 'low') p.set('max_conf', 0.6)
    api(`/staff/requests?${p}`)
      .then(setRows)
      .catch((e) => setErr(e.message))
  }, [f])

  const c = d?.cards || {}
  const sel = (k, opts, label) => (
    <select
      className="input !w-auto !py-1.5 text-xs"
      value={f[k]}
      onChange={(e) => setF({ ...f, [k]: e.target.value })}
      aria-label={label}
    >
      <option value="">{label}: All</option>
      {opts.map((o) =>
        Array.isArray(o) ? (
          <option key={o[0]} value={o[0]}>
            {o[1]}
          </option>
        ) : (
          <option key={o} value={o}>
            {o.replaceAll('_', ' ')}
          </option>
        )
      )}
    </select>
  )

  const heading =
    mode === 'assigned'
      ? 'Assigned Cases'
      : mode === 'incoming'
      ? 'Incoming Requests'
      : user.role === 'DEPARTMENT_STAFF'
      ? `${user.department} Desk`
      : 'Staff Routing Overview'

  const subheading =
    mode === 'assigned'
      ? 'Requests currently assigned directly to you.'
      : mode === 'incoming'
      ? 'Filter and triage incoming student support requests.'
      : 'Monitor open requests, SLA countdowns, department workload, and escalation alerts.'

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">{heading}</h1>
          <p className="text-ink-mute text-sm mt-0.5">{subheading}</p>
        </div>
        {user.role !== 'DEPARTMENT_STAFF' && (
          <Link to="/staff/triage" className="btn-primary">
            <Shield className="h-4 w-4" />
            Human Review Queue ({c.human_review ?? 0})
          </Link>
        )}
      </div>

      <ErrorNote error={err} />

      {mode === 'dashboard' && (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          <Stat label="Open Requests" value={c.total_open} icon={Inbox} />
          <Stat
            label="Human Review"
            value={c.human_review}
            icon={Shield}
            tone={c.human_review ? 'warn' : ''}
            to={user.role !== 'DEPARTMENT_STAFF' ? '/staff/triage' : undefined}
          />
          <Stat label="High Priority" value={c.high_priority} icon={Flame} />
          <Stat label="SLA At Risk" value={c.sla_at_risk} icon={Clock} tone={c.sla_at_risk ? 'warn' : ''} />
          <Stat label="SLA Breached" value={c.sla_breached} icon={ShieldAlert} tone={c.sla_breached ? 'bad' : ''} />
          <Stat label="Active Clusters" value={c.active_clusters} icon={Layers} to="/staff/clusters" />
          <Stat
            label="Escalated"
            value={c.escalated}
            icon={AlertTriangle}
            tone={c.escalated ? 'bad' : ''}
            to="/staff/escalations"
          />
        </div>
      )}

      <Section
        title="Case Queue"
        subtitle="Click any row to inspect AI classification, routing trace, and SLA controls"
        right={<span className="text-xs font-semibold text-ink-mute">{rows ? `${rows.length} shown` : 'Loading…'}</span>}
        noPad
      >
        <div className="flex flex-wrap items-center gap-2 px-5 py-3.5 border-b border-paper-line bg-paper/40">
          {user.role !== 'DEPARTMENT_STAFF' && sel('department', depts.map((x) => x.name), 'Department')}
          {sel('priority', ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'], 'Priority')}
          {sel(
            'status',
            ['AWAITING_HUMAN_REVIEW', 'ASSIGNED', 'IN_PROGRESS', 'WAITING_FOR_STUDENT', 'ESCALATED', 'RESOLVED', 'REOPENED', 'CLOSED'],
            'Status'
          )}
          {sel('sensitivity', ['NORMAL', 'CONFIDENTIAL', 'HIGH'], 'Sensitivity')}
          {sel('scope', ['INDIVIDUAL', 'CLASS', 'BATCH', 'DEPARTMENT', 'CAMPUS'], 'Scope')}
          {sel('conf', [['high', '≥ 85%'], ['medium', '60–84%'], ['low', '< 60%']], 'AI Confidence')}
          {sel('sla', [['WITHIN', 'Within SLA'], ['APPROACHING', 'Approaching'], ['BREACHED', 'Breached']], 'SLA')}
          {user.role === 'DEPARTMENT_STAFF' && (
            <label className="flex items-center gap-2 text-xs font-semibold text-ink-soft px-2 cursor-pointer">
              <input
                type="checkbox"
                className="rounded border-paper-line text-brand focus:ring-brand"
                checked={f.mine}
                onChange={(e) => setF({ ...f, mine: e.target.checked })}
              />
              Assigned to me
            </label>
          )}
        </div>
        {!rows ? <LoadingState /> : <RequestTable rows={rows} />}
      </Section>

      {mode === 'dashboard' && <Analytics a={d?.analytics} />}
    </div>
  )
}
