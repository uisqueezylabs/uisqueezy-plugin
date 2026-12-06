// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import React, { useState } from 'react'
import { OUTDATED_ACK_MESSAGE } from '../plugin/messages'
import type { IPushSummary } from '../plugin/push/push'

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

type Tone = 'info' | 'warning' | 'error'

interface INoticeProps {
  tone: Tone
  text: string
  items?: string[]
  total?: number
}

const TONE_STYLE: Record<Tone, React.CSSProperties> = {
  info: {},
  warning: { borderColor: 'var(--warning)', background: 'var(--warning-bg)' },
  error: { borderColor: 'var(--error-border)', background: 'var(--error-bg)', color: 'var(--error)' },
}

function Notice({ tone, text, items = [], total = items.length }: INoticeProps) {
  const [open, setOpen] = useState(false)
  return (
    <div className="uq-notice" style={{ ...TONE_STYLE[tone], flexDirection: 'column', alignItems: 'stretch', gap: 4 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
        <span style={{ flex: 1 }}>{text}</span>
        {items.length > 0 && (
          <button onClick={() => setOpen(value => !value)} aria-expanded={open} style={{ background: 'none', border: 'none', color: 'inherit', fontSize: 11, fontWeight: 700, cursor: 'pointer', padding: 0, whiteSpace: 'nowrap' }}>
            {open ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
      {open && (
        <ul style={{ margin: 0, paddingLeft: 14, display: 'flex', flexDirection: 'column', gap: 2, fontSize: 10.5 }}>
          {items.map((item, index) => <li key={`${item}-${index}`} style={{ wordBreak: 'break-word' }}>{item}</li>)}
          {total > items.length && <li style={{ listStyle: 'none', opacity: 0.7 }}>and {total - items.length} more</li>}
        </ul>
      )}
    </div>
  )
}

export function pushSuccessText(summary: IPushSummary): string {
  const parts = [
    summary.created ? `${summary.created} new` : '',
    summary.updated ? `${summary.updated} updated` : '',
    summary.unchanged ? `${summary.unchanged} unchanged` : '',
    summary.deleted ? `${summary.deleted} deleted` : '',
  ].filter(Boolean)
  return parts.length ? `Tokens synced to Figma Variables: ${parts.join(', ')}.` : 'Tokens synced to Figma Variables.'
}

/** What a sync to Figma left behind: a waiting ack, skipped or failed variables, notes. */
export function PushSummaryNotices({ summary }: { summary: IPushSummary }) {
  const notices: INoticeProps[] = []

  if (summary.ack === 'pending_credits') {
    notices.push({ tone: 'info', text: 'Figma is updated. UISqueezy records this sync once credits are available again; the plugin sends it automatically.' })
  }
  if (summary.ack === 'pending_retry') {
    notices.push({ tone: 'info', text: 'Figma is updated, but UISqueezy could not be reached to record the sync. The plugin retries on the next sync or pull.' })
  }
  if (summary.failureCount) {
    notices.push({
      tone: 'error',
      text: `${plural(summary.failureCount, 'variable', 'variables')} could not be written to Figma.`,
      items: summary.failures.map(failure => `${failure.name}: ${failure.error}`),
      total: summary.failureCount,
    })
  }
  if (summary.conflictCount) {
    notices.push({
      tone: 'warning',
      text: `${plural(summary.conflictCount, 'variable was', 'variables were')} changed in Figma since the last sync and left as they are. Pull from Figma to keep the Figma values.`,
      items: summary.conflicts.map(conflict => conflict.name),
      total: summary.conflictCount,
    })
  }
  if (summary.rejected.length) {
    notices.push({
      tone: 'error',
      text: `UISqueezy did not record ${plural(summary.rejected.length, 'variable', 'variables')}.`,
      items: summary.rejected.map(item => item.message),
    })
  }
  if (summary.outdated) {
    notices.push({ tone: 'warning', text: OUTDATED_ACK_MESSAGE })
  }
  if (summary.deletedInUISqueezy) {
    notices.push({ tone: 'info', text: `${plural(summary.deletedInUISqueezy, 'variable', 'variables')} deleted in UISqueezy ${summary.deletedInUISqueezy === 1 ? 'stays' : 'stay'} in this file. You can delete ${summary.deletedInUISqueezy === 1 ? 'it' : 'them'} on the next sync.` })
  }
  if (summary.unsupportedCount) {
    notices.push({
      tone: 'info',
      text: `${plural(summary.unsupportedCount, 'token', 'tokens')} cannot be a Figma variable (for example shadows) and ${summary.unsupportedCount === 1 ? 'was' : 'were'} not sent.`,
      items: summary.unsupported.map(item => `${item.name}: ${item.message}`),
      total: summary.unsupportedCount,
    })
  }
  const { tokens, modeValues } = summary.unmapped
  if (tokens || modeValues) {
    const parts = [tokens ? plural(tokens, 'token', 'tokens') : '', modeValues ? plural(modeValues, 'mode value', 'mode values') : ''].filter(Boolean)
    notices.push({ tone: 'info', text: `${parts.join(' and ')} from imports ${tokens + modeValues === 1 ? 'is' : 'are'} kept only in UISqueezy and not sent to Figma.` })
  }
  if (summary.stale) {
    notices.push({ tone: 'info', text: `${plural(summary.stale, 'token', 'tokens')} changed in UISqueezy during the sync. Sync again to send the latest values.` })
  }
  if (summary.warnings.length) {
    notices.push({ tone: 'warning', text: `${plural(summary.warnings.length, 'note', 'notes')} from the sync.`, items: summary.warnings })
  }

  if (!notices.length) return null
  return <>{notices.map((notice, index) => <Notice key={index} {...notice} />)}</>
}
