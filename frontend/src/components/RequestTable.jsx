import { useNavigate } from 'react-router-dom'
import { AlertTriangle, FileSearch } from 'lucide-react'
import { ago } from '../api'
import { Badge, Confidence, EmptyState } from './ui'

export default function RequestTable({ rows, extra, empty = 'No requests match the current filters.' }) {
  const nav = useNavigate()
  if (!rows?.length) {
    return <EmptyState icon={FileSearch} title="No matching requests" description={empty} />
  }
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full">
        <thead className="border-b border-paper-line">
          <tr>
            {['Request', 'Category', 'Priority', 'Sensitivity', 'Scope', 'AI Conf.', 'Department', 'Assigned', 'Status', 'SLA'].map(
              (h) => (
                <th key={h} className="th !px-2.5">
                  {h}
                </th>
              )
            )}
            {extra && <th className="th !px-2.5">{extra.header}</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-paper-line">
          {rows.map((r) => (
            <tr
              key={r.id}
              className="hover:bg-paper/80 cursor-pointer transition-colors"
              onClick={() => nav(`/staff/requests/${r.id}`)}
            >
              <td className="td !px-2.5 max-w-[11.5rem]">
                <div className="flex items-center gap-1.5 font-mono text-[11px] text-ink-mute">
                  <span>{r.request_number}</span>
                  {r.routing_mismatch && (
                    <span className="inline-flex items-center gap-0.5 text-signal font-sans font-semibold" title="Potential routing mismatch">
                      <AlertTriangle className="h-3 w-3" />
                    </span>
                  )}
                </div>
                <div className="font-semibold text-ink truncate mt-0.5">{r.title}</div>
                <div className="text-[11px] text-ink-mute mt-0.5">{ago(r.created_at)}</div>
              </td>
              <td className="td !px-2.5 max-w-[9rem]">
                <div className="font-medium text-ink truncate">{r.category || '—'}</div>
                <div className="text-xs text-ink-mute truncate">{r.subcategory || '—'}</div>
              </td>
              <td className="td !px-2.5">
                <Badge v={r.priority} />
              </td>
              <td className="td !px-2.5">
                <Badge v={r.sensitivity} kind="sens" />
              </td>
              <td className="td !px-2.5 whitespace-nowrap">
                <div className="text-xs font-semibold text-ink-soft">{r.scope}</div>
                <div className="text-[11px] text-ink-mute tabular-nums">{r.affected_count} affected</div>
              </td>
              <td className="td !px-2.5">
                <Confidence value={r.ai_confidence} />
              </td>
              <td className="td !px-2.5 max-w-[9.5rem]">
                <div className="font-medium text-ink truncate">
                  {r.primary_department || (
                    <span className="text-signal font-semibold">
                      {r.suggested_department ? `Suggested: ${r.suggested_department}` : 'Unrouted'}
                    </span>
                  )}
                </div>
                {r.supporting_departments?.length > 0 && (
                  <div className="text-[11px] text-ink-mute truncate mt-0.5">+ {r.supporting_departments.join(', ')}</div>
                )}
              </td>
              <td className="td !px-2.5 text-xs text-ink-soft whitespace-nowrap">{r.assigned_staff || '—'}</td>
              <td className="td !px-2.5">
                <Badge v={r.status} />
                {r.escalation_level > 1 && (
                  <div className="text-[11px] text-breach font-semibold mt-1">Level {r.escalation_level}</div>
                )}
              </td>
              <td className="td !px-2.5">
                <Badge v={r.sla_status}>
                  {r.sla_status === 'WITHIN'
                    ? 'Within'
                    : r.sla_status === 'APPROACHING'
                    ? 'At risk'
                    : r.sla_status === 'BREACHED'
                    ? 'Breached'
                    : undefined}
                </Badge>
              </td>
              {extra && (
                <td className="td !px-2.5" onClick={(e) => e.stopPropagation()}>
                  {extra.cell(r)}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
