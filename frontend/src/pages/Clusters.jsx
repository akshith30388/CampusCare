import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Layers } from 'lucide-react'
import { api, ago } from '../api'
import { useAuth } from '../auth'
import RequestTable from '../components/RequestTable'
import { Badge, EmptyState, ErrorNote, LoadingState, Section, pretty } from '../components/ui'

const Impact = ({ c }) => (
  <div>
    <div className="text-2xl font-extrabold tabular-nums text-ink">
      {c.affected_count}
      {c.population ? <span className="text-ink-mute text-base font-semibold"> / {c.population}</span> : null}
    </div>
    <div className="text-xs text-ink-mute mt-0.5">
      students affected{c.affected_pct != null ? ` · ${c.affected_pct}% impact` : ''}
    </div>
    {c.affected_pct != null && (
      <div className="h-2 rounded-full bg-paper-line mt-2.5 overflow-hidden">
        <div className="h-full rounded-full bg-route transition-all" style={{ width: `${Math.min(100, c.affected_pct)}%` }} />
      </div>
    )}
  </div>
)

export function Clusters() {
  const [rows, setRows] = useState(null)
  const [all, setAll] = useState(false)
  const [err, setErr] = useState('')

  useEffect(() => {
    api(`/staff/clusters${all ? '?all=true' : ''}`)
      .then(setRows)
      .catch((e) => setErr(e.message))
  }, [all])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Similar Issue Clusters</h1>
          <p className="text-sm text-ink-mute max-w-3xl mt-1">
            Similar non-sensitive requests grouped for impact analysis. Each student's case keeps its own ID, SLA, status, and resolution.
            Sensitive and mental-health cases are never clustered.
          </p>
        </div>
        <label className="inline-flex items-center gap-2 text-sm font-semibold text-ink-soft cursor-pointer">
          <input
            type="checkbox"
            className="rounded border-paper-line text-brand focus:ring-brand"
            checked={all}
            onChange={(e) => setAll(e.target.checked)}
          />
          Include single-case clusters
        </label>
      </div>

      <ErrorNote error={err} />

      {!rows ? (
        <LoadingState />
      ) : rows.length === 0 ? (
        <div className="card">
          <EmptyState icon={Layers} title="No clusters visible" description="No active issue clusters match your department scope." />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {rows.map((c) => (
            <Link
              key={c.id}
              to={`/staff/clusters/${c.id}`}
              className="card p-5 hover:border-brand-light/50 hover:shadow-elevated transition-all block"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-bold text-base text-ink leading-snug">{c.label}</div>
                  <div className="text-xs text-ink-mute mt-0.5">
                    {c.primary_department}
                    {c.batch_label ? ` · ${c.batch_label}` : ''}
                  </div>
                </div>
                <Badge v={c.priority} />
              </div>
              <div className="mt-4">
                <Impact c={c} />
              </div>
              <div className="mt-4 pt-3 border-t border-paper-line flex items-center justify-between text-xs text-ink-mute">
                <span>
                  {c.request_count} requests · {c.open_count} open · {c.scope}
                </span>
                <Badge v={c.status === 'RESOLVED' ? 'RESOLVED' : 'APPROACHING'}>{pretty(c.status)}</Badge>
              </div>
              <div className="text-[11px] text-ink-mute mt-1.5">Last activity {ago(c.updated_at)}</div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export function ClusterDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const [c, setC] = useState(null)
  const [err, setErr] = useState('')
  const load = () =>
    api(`/staff/clusters/${id}`)
      .then(setC)
      .catch((e) => setErr(e.message))
  useEffect(() => {
    load()
  }, [id])

  if (err) return <ErrorNote error={err} />
  if (!c) return <LoadingState label="Loading cluster details…" />

  const setStatus = (s) =>
    api(`/staff/clusters/${id}/status`, { method: 'POST', body: { status: s } })
      .then(load)
      .catch((e) => setErr(e.message))

  return (
    <div className="space-y-6">
      <Link to="/staff/clusters" className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Clusters
      </Link>

      <div className="grid md:grid-cols-4 gap-4">
        <div className="card p-5 md:col-span-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-ink-mute">Cluster</div>
          <h1 className="text-2xl font-extrabold text-ink mt-1">{c.label}</h1>
          <div className="text-sm text-ink-soft mt-0.5">
            {c.category} / {c.subcategory}
            {c.batch_label ? ` · ${c.batch_label}` : ''}
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-3">
            <Badge v={c.priority} />
            <Badge v="APPROACHING">{pretty(c.status)}</Badge>
            <span className="text-xs font-semibold text-ink-mute">{c.scope}</span>
          </div>
        </div>
        <div className="card p-5">
          <Impact c={c} />
        </div>
        <div className="card p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-ink-mute">Primary Department</div>
          <div className="font-extrabold text-ink mt-1">{c.primary_department}</div>
          {user.role !== 'STUDENT' && (
            <select
              className="input mt-3 !py-1.5 text-xs"
              value=""
              onChange={(e) => e.target.value && setStatus(e.target.value)}
            >
              <option value="">Update investigation…</option>
              {['INVESTIGATING', 'ROOT_CAUSE_FOUND', 'FIX_DEPLOYED', 'MONITORING'].map((s) => (
                <option key={s} value={s}>
                  {pretty(s)}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      <div className="rounded-xl bg-route-tint border border-route/25 text-route-dark text-sm px-4 py-3 font-semibold">
        {c.request_count} individual requests: linked for impact analysis, never merged. Each keeps its own student, SLA, status, and resolution.
      </div>

      <Section title="Individual Requests in Cluster" noPad>
        <RequestTable
          rows={c.members}
          extra={{
            header: 'Similarity',
            cell: (m) => (
              <span className="text-xs tabular-nums font-semibold">
                {m.similarity != null ? `${Math.round(m.similarity * 100)}%` : 'Seed'}{' '}
                <span className="text-ink-mute font-normal">{m.method}</span>
              </span>
            ),
          }}
        />
      </Section>
    </div>
  )
}
