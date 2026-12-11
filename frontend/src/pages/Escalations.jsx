import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle } from 'lucide-react'
import { api, ago } from '../api'
import { Badge, EmptyState, ErrorNote, LoadingState, Section, pretty } from '../components/ui'

export function EscalationTable({ rows, onChange }) {
  const [closing, setClosing] = useState(null)
  const [note, setNote] = useState('')
  const [err, setErr] = useState('')

  if (!rows) return <LoadingState />
  if (!rows.length) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="No escalations in scope"
        description="There are no open escalations requiring attention right now."
      />
    )
  }

  const close = async (id) => {
    setErr('')
    try {
      await api(`/staff/escalations/${id}/close`, { method: 'POST', body: { decision_note: note } })
      setClosing(null)
      setNote('')
      onChange?.()
    } catch (e) {
      setErr(e.message)
    }
  }

  return (
    <div className="overflow-x-auto">
      <div className="px-4 pt-2">
        <ErrorNote error={err} />
      </div>
      <table className="min-w-full">
        <thead className="border-b border-paper-line">
          <tr>
            {['Request', 'Department', 'Level', 'SLA', 'Reason', 'Escalated', 'Next Authority', ''].map((h) => (
              <th key={h} className="th">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-paper-line">
          {rows.map((e) => (
            <tr key={e.id} className="align-top hover:bg-paper/60 transition-colors">
              <td className="td">
                <Link to={`/staff/requests/${e.request_id}`} className="font-mono text-xs text-brand font-bold hover:underline">
                  {e.request_number}
                </Link>
                <div className="font-semibold text-sm text-ink max-w-[14rem] truncate mt-0.5">{e.title}</div>
                <div className="mt-1">
                  <Badge v={e.priority} />
                </div>
              </td>
              <td className="td text-sm text-ink-soft">{e.department}</td>
              <td className="td">
                <div className="font-bold text-breach">Level {e.level}</div>
                <div className="text-xs text-ink-mute">
                  {e.level_label}
                  {e.target ? `: ${e.target}` : ''}
                </div>
              </td>
              <td className="td">
                <Badge v={e.sla_status}>{e.sla_status === 'BREACHED' ? 'Breached' : pretty(e.sla_status)}</Badge>
              </td>
              <td className="td text-sm max-w-[16rem]">
                <div className="text-xs font-semibold text-ink-mute">{pretty(e.trigger)}</div>
                <div className="text-ink-soft mt-0.5">{e.reason}</div>
              </td>
              <td className="td text-xs text-ink-mute whitespace-nowrap">{ago(e.escalated_at)}</td>
              <td className="td text-xs text-ink-soft">{e.next_authority}</td>
              <td className="td">
                {e.is_mine &&
                  !e.closed &&
                  (closing === e.id ? (
                    <div className="w-56 space-y-2">
                      <textarea
                        className="input !text-xs"
                        rows={2}
                        placeholder="Decision note..."
                        value={note}
                        onChange={(x) => setNote(x.target.value)}
                      />
                      <div className="flex gap-1.5">
                        <button className="btn-primary !py-1 !px-2.5 !text-xs" disabled={note.length < 3} onClick={() => close(e.id)}>
                          Close
                        </button>
                        <button className="btn-ghost !py-1 !px-2.5 !text-xs" onClick={() => setClosing(null)}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button className="btn-ghost !py-1.5 !px-3 !text-xs" onClick={() => setClosing(e.id)}>
                      Decide
                    </button>
                  ))}
                {e.closed && <span className="text-xs text-route-dark font-medium">Closed: {e.decision_note}</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function Escalations() {
  const [rows, setRows] = useState(null)
  const [closed, setClosed] = useState(false)
  const [err, setErr] = useState('')

  const load = () =>
    api(`/staff/escalations${closed ? '?include_closed=true' : ''}`)
      .then(setRows)
      .catch((e) => setErr(e.message))

  useEffect(() => {
    load()
  }, [closed])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Escalation Alerts & Hierarchy</h1>
          <p className="text-sm text-ink-mute max-w-3xl mt-1">
            L1 assigned staff → L2 department lead → L3 dean → L4 central student administration.
            Cases climb on SLA breach, repeated reassignment, or manual escalation.
          </p>
        </div>
        <label className="inline-flex items-center gap-2 text-sm font-semibold text-ink-soft cursor-pointer">
          <input
            type="checkbox"
            className="rounded border-paper-line text-brand focus:ring-brand"
            checked={closed}
            onChange={(e) => setClosed(e.target.checked)}
          />
          Show closed
        </label>
      </div>

      <ErrorNote error={err} />

      <Section title={`Escalated Cases (${rows?.length ?? '…'})`} noPad>
        <EscalationTable rows={rows} onChange={load} />
      </Section>
    </div>
  )
}
