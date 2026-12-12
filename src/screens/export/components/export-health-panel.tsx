/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { ArrowRight, ChevronDown, CircleAlert, CircleCheck, Lightbulb, ShieldCheck, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { useI18n } from '@/i18n'
import type { ITokenHealthIssue, ITokenHealthReport, TokenHealthCheck, TokenHealthSeverity } from '@/types'
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, InfoTooltip } from '@/ui'
import { cn } from '@/utils/cn'

interface IExportHealthPanelProps {
  report: ITokenHealthReport
  onShowToken: (issue: ITokenHealthIssue) => void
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
  const { t } = useI18n()
  const [expanded, setExpanded] = useState(false)
  const severity = issues[0]?.severity ?? 'info'
  const Icon = SEVERITY_ICON[severity]
  const visible = expanded ? issues : issues.slice(0, VISIBLE_PER_CHECK)

  return (
    <section className="flex flex-col gap-1">
      <div className="flex items-center gap-1.5">
        <Icon className={cn('size-3.5 shrink-0', SEVERITY_COLOR[severity])} aria-hidden="true" />
        <span className="text-[11.5px] font-bold text-foreground">{t(`export.health.titles.${check}`)}</span>
        <Badge variant="secondary">{issues.length}</Badge>
        <InfoTooltip text={t(`export.health.info.${check}`)} />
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
                {t('export.health.show')}
                <ArrowRight aria-hidden="true" />
              </Button>
            )}
          </li>
        ))}
      </ul>
      {issues.length > VISIBLE_PER_CHECK && (
        <Button variant="link" size="sm" className="self-start px-2" onClick={() => setExpanded(!expanded)}>
          {expanded ? t('export.health.showLess') : t('export.health.showAll', { count: issues.length })}
        </Button>
      )}
    </section>
  )
}

/** Token health check before the export: what would break or get lost in the files, with a way to the token. */
export function ExportHealthPanel({ report, onShowToken }: IExportHealthPanelProps) {
  const { t, tn } = useI18n()
  const [open, setOpen] = useState(report.counts.error > 0)
  const total = report.issues.length
  const groups = [...new Set(report.issues.map((issue) => issue.check))].map((check) => ({
    check,
    issues: report.issues.filter((issue) => issue.check === check),
  }))
  const summary = [
    report.counts.error && tn('export.health.errors', report.counts.error),
    report.counts.warning && tn('export.health.warnings', report.counts.warning),
    report.counts.info && tn('export.health.suggestions', report.counts.info),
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
          <CardTitle>{t('export.health.title')}</CardTitle>
          <CardDescription>
            {total === 0
              ? tn('export.health.clean', report.checkedTokens)
              : tn('export.health.summary', report.checkedTokens, { summary })}
          </CardDescription>
        </div>
        {total > 0 && (
          <Button variant="outline" size="sm" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? t('export.health.hide') : t('export.health.review')}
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
