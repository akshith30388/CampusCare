import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, Flame, Layers, ShieldAlert } from 'lucide-react'
import { api } from '../api'
import { useAuth } from '../auth'
import { ErrorNote, LoadingState, Section, Stat } from '../components/ui'
import { EscalationTable } from './Escalations'
import RequestTable from '../components/RequestTable'
import { Analytics } from './StaffDashboard'

export default function DeanDashboard() {
  const { user } = useAuth()
  const [d, setD] = useState(null)
  const [esc, setEsc] = useState(null)
  const [clusters, setClusters] = useState([])
  const [rows, setRows] = useState(null)
  const [err, setErr] = useState('')

  const load = () => {
    api('/staff/dashboard').then(setD).catch((e) => setErr(e.message))
    api('/staff/escalations').then(setEsc).catch((e) => setErr(e.message))
    api('/staff/clusters').then(setClusters).catch(() => {})
    api('/staff/requests').then(setRows).catch(() => {})
  }
  useEffect(load, [])

  const c = d?.cards || {}
  const mine = esc?.filter((e) => e.is_mine) || []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">Escalation Oversight</h1>
        <p className="text-sm text-ink-mute mt-0.5">
          {user.title || 'Dean'} · Viewing cases escalated into your hierarchy.
        </p>
      </div>

      <ErrorNote error={err} />

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Stat label="Waiting on Your Decision" value={mine.length} icon={AlertTriangle} tone={mine.length ? 'bad' : ''} />
        <Stat label="Escalated in Scope" value={esc?.length} icon={ShieldAlert} />
        <Stat label="SLA Breached" value={c.sla_breached} icon={ShieldAlert} tone={c.sla_breached ? 'bad' : ''} />
        <Stat label="High Priority Open" value={c.high_priority} icon={Flame} />
        <Stat
          label="High-Impact Clusters"
          value={clusters.filter((x) => x.priority === 'HIGH' || x.priority === 'CRITICAL').length}
          icon={Layers}
          to="/staff/clusters"
        />
      </div>

      <Section title="Escalations Requiring Attention" noPad>
        <EscalationTable rows={esc} onChange={load} />
      </Section>

      {clusters.length > 0 && (
        <Section title="High-Impact Issue Clusters (Non-Sensitive)">
          <ul className="divide-y divide-paper-line">
            {clusters.slice(0, 6).map((x) => (
              <li key={x.id}>
                <Link
                  to={`/staff/clusters/${x.id}`}
                  className="flex items-center gap-3 py-2.5 hover:bg-paper -mx-2 px-3 rounded-xl transition-colors"
                >
                  <span className="font-semibold text-ink flex-1">{x.label}</span>
                  <span className="text-xs font-medium text-ink-soft bg-paper-subtle px-2 py-0.5 rounded-md">
                    {x.primary_department}
                  </span>
                  <span className="font-bold tabular-nums text-ink">
                    {x.affected_count}
                    {x.population ? ` / ${x.population}` : ''}
                  </span>
                  {x.affected_pct != null && (
                    <span className="text-xs font-semibold text-route w-10 text-right">{x.affected_pct}%</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="Cases in Your Hierarchy" noPad>
        {!rows ? <LoadingState /> : <RequestTable rows={rows} empty="Nothing escalated to your level." />}
      </Section>

      <Analytics a={d?.analytics} />
    </div>
  )
}
