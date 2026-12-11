import { useEffect, useState } from 'react'
import { Shield } from 'lucide-react'
import { api } from '../api'
import RequestTable from '../components/RequestTable'
import { ErrorNote, LoadingState, Section } from '../components/ui'

export default function TriageQueue() {
  const [rows, setRows] = useState(null)
  const [err, setErr] = useState('')

  useEffect(() => {
    api('/triage/queue')
      .then(setRows)
      .catch((e) => setErr(e.message))
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3">
        <div className="h-10 w-10 rounded-xl bg-signal-tint text-signal flex items-center justify-center shrink-0 mt-0.5">
          <Shield className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Human Review Queue</h1>
          <p className="text-sm text-ink-mute max-w-3xl mt-1">
            Requests the AI would not auto-route: confidence below 85%, conflicting signals, or ambiguous department routing.
            Open a case to confirm or override the AI suggestion. Restricted mental-health cases bypass this queue and go directly to Counselling.
          </p>
        </div>
      </div>

      <ErrorNote error={err} />

      <Section
        title={`Awaiting Human Decision (${rows?.length ?? '…'})`}
        subtitle="Click any case to review AI signals and assign ownership"
        noPad
      >
        {!rows ? (
          <LoadingState />
        ) : (
          <RequestTable
            rows={rows}
            empty="The human review queue is clear."
            extra={{
              header: 'Review Reason',
              cell: (r) => <span className="text-xs text-signal font-semibold">{r.human_review_reason}</span>,
            }}
          />
        )}
      </Section>
    </div>
  )
}
