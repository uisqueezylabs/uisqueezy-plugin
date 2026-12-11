/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { ArrowRight, ChevronDown, CircleAlert, CircleCheck, Lightbulb, ShieldCheck, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import type { ITokenHealthIssue, ITokenHealthReport, TokenHealthCheck, TokenHealthSeverity } from '@/types'
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, InfoTooltip } from '@/ui'
import { cn } from '@/utils/cn'

interface IExportHealthPanelProps {
  report: ITokenHealthReport
  onShowToken: (issue: ITokenHealthIssue) => void
}

const CHECK_TITLES: Record<TokenHealthCheck, string> = {
  'broken-alias': 'Broken aliases',
  'circular-alias': 'Circular aliases',
  'duplicate-name': 'Same name twice',
  'export-name-clash': 'Same name in code',
  'invalid-name': 'Names Figma or code reject',
  'missing-value': 'Missing mode values',
  unsupported: 'Values Figma cannot hold',
  'duplicate-value': 'Repeated colors',
}

const CHECK_INFO: Record<TokenHealthCheck, string> = {
  'broken-alias': 'The alias points to a token that was deleted. The export writes the last known value.',
  'circular-alias': 'Tokens that point to each other have no final value. Code exports fail or write nothing for them.',
  'duplicate-name': 'Two tokens with one name in a collection overwrite each other in every export.',
  'export-name-clash': 'Different names that become the same CSS, SCSS or LESS variable. Only one of them survives.',
  'invalid-name': 'Names with . { }, empty groups or stray spaces break in Figma or in code.',
  'missing-value': 'The token has no value in this mode, so the theme falls back or shows nothing.',
  unsupported: 'Values UISqueezy cannot write to Figma variables.',
  'duplicate-value': 'Three or more color tokens with the same value. Pointing them to one token keeps them in step.',
}

const SEVERITY_ICON: Record<TokenHealthSeverity, typeof CircleAlert> = {
  error: CircleAlert,
  warning: TriangleAlert,
  info: Lightbulb,
}

const SEVERITY_COLOR: Record<TokenHealthSeverity, string> = {
  error: 'text-(--error)',
  warning: 'text-(--warning)',
  info: 'text-muted-foreground',
}

const VISIBLE_PER_CHECK = 6

function IssueGroup({
  check,
  issues,
  onShowToken,
}: {
  check: TokenHealthCheck
  issues: ITokenHealthIssue[]
  onShowToken: (issue: ITokenHealthIssue) => void
}) {
  const [expanded, setExpanded] = useState(false)
  const severity = issues[0]?.severity ?? 'info'
  const Icon = SEVERITY_ICON[severity]
  const visible = expanded ? issues : issues.slice(0, VISIBLE_PER_CHECK)

  return (
    <section className="flex flex-col gap-1">
      <div className="flex items-center gap-1.5">
        <Icon className={cn('size-3.5 shrink-0', SEVERITY_COLOR[severity])} aria-hidden="true" />
        <span className="text-[11.5px] font-bold text-foreground">{CHECK_TITLES[check]}</span>
        <Badge variant="secondary">{issues.length}</Badge>
        <InfoTooltip text={CHECK_INFO[check]} />
      </div>
      <ul className="flex flex-col">
        {visible.map((issue) => (
          <li
            key={`${issue.tokenId ?? issue.name}-${issue.detail}`}
            className="group flex min-h-8 items-center gap-2 rounded-md px-2 py-1 hover:bg-muted"
          >
            <div className="min-w-0 flex-1">
              <div className="truncate font-mono text-[11px] font-semibold text-foreground">{issue.name}</div>
              <div className="truncate text-[10.5px] text-muted-foreground">
                {issue.collectionName ? `${issue.collectionName} · ` : ''}
                {issue.detail}
              </div>
            </div>
            {issue.tokenId && (
              <Button
                variant="ghost"
                size="sm"
                className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                onClick={() => onShowToken(issue)}
              >
                Show
                <ArrowRight aria-hidden="true" />
              </Button>
            )}
          </li>
        ))}
      </ul>
      {issues.length > VISIBLE_PER_CHECK && (
        <Button variant="link" size="sm" className="self-start px-2" onClick={() => setExpanded(!expanded)}>
          {expanded ? 'Show less' : `Show all ${issues.length}`}
        </Button>
      )}
    </section>
  )
}

/** Token health check before the export: what would break or get lost in the files, with a way to the token. */
export function ExportHealthPanel({ report, onShowToken }: IExportHealthPanelProps) {
  const [open, setOpen] = useState(report.counts.error > 0)
  const total = report.issues.length
  const groups = [...new Set(report.issues.map((issue) => issue.check))].map((check) => ({
    check,
    issues: report.issues.filter((issue) => issue.check === check),
  }))
  const summary = [
    report.counts.error && `${report.counts.error} error${report.counts.error === 1 ? '' : 's'}`,
    report.counts.warning && `${report.counts.warning} warning${report.counts.warning === 1 ? '' : 's'}`,
    report.counts.info && `${report.counts.info} suggestion${report.counts.info === 1 ? '' : 's'}`,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <Card>
      <CardHeader className={cn('uq-card-grid', !(open && total > 0) && 'rounded-b-xl border-b-0')}>
        <span
          aria-hidden="true"
          className={cn(
            'grid size-5.5 shrink-0 place-items-center rounded-full border',
            total === 0
              ? 'border-primary bg-primary text-primary-foreground'
              : report.counts.error
                ? 'border-(--error) bg-(--error-bg) text-(--error)'
                : 'border-input bg-background text-muted-foreground',
          )}
        >
          {total === 0 ? <CircleCheck className="size-3.5" /> : <ShieldCheck className="size-3.5" />}
        </span>
        <div className="min-w-0 flex-1">
          <CardTitle>Token health</CardTitle>
          <CardDescription>
            {total === 0
              ? `${report.checkedTokens} tokens checked, nothing to fix before the export`
              : `${summary} in ${report.checkedTokens} tokens`}
          </CardDescription>
        </div>
        {total > 0 && (
          <Button variant="outline" size="sm" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? 'Hide' : 'Review'}
            <ChevronDown className={cn('transition-transform', open && 'rotate-180')} aria-hidden="true" />
          </Button>
        )}
      </CardHeader>
      {open && total > 0 && (
        <CardContent className="flex flex-col gap-3.5">
          {groups.map((group) => (
            <IssueGroup key={group.check} check={group.check} issues={group.issues} onShowToken={onShowToken} />
          ))}
        </CardContent>
      )}
    </Card>
  )
}
