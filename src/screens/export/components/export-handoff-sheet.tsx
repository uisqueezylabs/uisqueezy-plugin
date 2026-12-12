/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { Check, Copy, ExternalLink, KeyRound, LogIn } from 'lucide-react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { useI18n } from '@/i18n'
import { CODE_COLORS } from '@/screens/export/components/export-code-window'
import { ExportFile } from '@/screens/export/utils'
import type { HandoffMcpClient, IHandoff } from '@/shared'
import type { IExportFormat } from '@/types'
import { Button, InfoTooltip, Segmented, Sheet, SheetContent } from '@/ui'

type HandoffTab = 'cli' | 'mcp' | 'api'

interface IExportHandoffSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  format: IExportFormat
  /** Null when there is no UISqueezy project to pull from (signed out or a file that is not linked). */
  handoff: IHandoff | null
  signedIn: boolean
  onSignIn: () => void
}

const MCP_CLIENTS: Array<{ value: HandoffMcpClient; label: string }> = [
  { value: 'claude', label: 'Claude Code' },
  { value: 'cursor', label: 'Cursor' },
  { value: 'vscode', label: 'VS Code' },
  { value: 'codex', label: 'Codex' },
]

/** Developer handoff: the CLI config, MCP setup and export API for the tokens on screen. */
export function ExportHandoffSheet({
  open,
  onOpenChange,
  format,
  handoff,
  signedIn,
  onSignIn,
}: IExportHandoffSheetProps) {
  const { t } = useI18n()
  const [tab, setTab] = useState<HandoffTab>('cli')

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        title={t('export.handoff.title')}
        description={t('export.handoff.description')}
        closeLabel={t('export.handoff.close')}
      >
        {handoff ? (
          <div className="flex flex-col gap-3">
            <Segmented
              value={tab}
              onChange={setTab}
              aria-label={t('export.handoff.title')}
              className="self-start"
              items={[
                { value: 'cli', label: 'CLI' },
                { value: 'mcp', label: 'MCP' },
                { value: 'api', label: 'API' },
              ]}
            />
            {tab === 'cli' && <CliTab handoff={handoff} format={format} />}
            {tab === 'mcp' && <McpTab handoff={handoff} />}
            {tab === 'api' && <ApiTab handoff={handoff} />}
          </div>
        ) : (
          <div className="flex flex-col items-start gap-2 rounded-lg border border-border bg-muted/40 p-3">
            <span className="text-xs font-bold text-foreground">{t('export.handoff.noProject.title')}</span>
            <p className="m-0 text-[11px] text-muted-foreground">
              {t(signedIn ? 'export.handoff.noProject.linked' : 'export.handoff.noProject.signedOut')}
            </p>
            {!signedIn && (
              <Button
                className="mt-1"
                onClick={() => {
                  onOpenChange(false)
                  onSignIn()
                }}
              >
                <LogIn aria-hidden="true" />
                {t('export.handoff.noProject.signIn')}
              </Button>
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}

function CliTab({ handoff, format }: { handoff: IHandoff; format: IExportFormat }) {
  const { t } = useI18n()
  const { cli } = handoff
  if (!cli.supported) {
    return <Note>{t('export.handoff.cli.unsupported', { format: format.label })}</Note>
  }
  return (
    <div className="flex flex-col gap-3">
      <p className="m-0 text-[11px] text-muted-foreground">{t('export.handoff.cli.intro')}</p>
      <Step n={1} title={t('export.handoff.cli.tokenTitle')} info={t('export.handoff.cli.tokenInfo')}>
        <TokenLink href={handoff.pages.cli} label={t('export.handoff.cli.tokenLink')} />
        <Snippet code={cli.env} />
        <Snippet code={cli.envPowerShell} />
      </Step>
      <Step n={2} title={t('export.handoff.cli.configTitle')} info={t('export.handoff.cli.configInfo')}>
        <Snippet code={cli.config} file="uisqueezy.config.json" />
        {cli.gaps.length > 0 && (
          <Note>
            {t('export.handoff.cli.gaps', {
              settings: cli.gaps.map((gap) => t(`export.handoff.cli.gap.${gap}`)).join(', '),
            })}
          </Note>
        )}
      </Step>
      <Step n={3} title={t('export.handoff.cli.runTitle')} info={t('export.handoff.cli.runInfo')}>
        <Snippet code={`${cli.install}\n${cli.pull}`} />
        <p className="m-0 text-[11px] text-muted-foreground">{t('export.handoff.cli.check')}</p>
        <Snippet code={cli.check} />
      </Step>
    </div>
  )
}

function McpTab({ handoff }: { handoff: IHandoff }) {
  const { t } = useI18n()
  const [client, setClient] = useState<HandoffMcpClient>('claude')
  const file = handoff.mcp.files[client]
  return (
    <div className="flex flex-col gap-3">
      <p className="m-0 text-[11px] text-muted-foreground">{t('export.handoff.mcp.intro')}</p>
      <Step n={1} title={t('export.handoff.mcp.keyTitle')} info={t('export.handoff.mcp.keyInfo')}>
        <TokenLink href={handoff.pages.mcp} label={t('export.handoff.mcp.keyLink')} />
        {client !== 'vscode' && <Snippet code={handoff.mcp.env} />}
      </Step>
      <Step n={2} title={t('export.handoff.mcp.clientTitle')}>
        <Segmented
          value={client}
          onChange={setClient}
          items={MCP_CLIENTS}
          aria-label={t('export.handoff.mcp.clientTitle')}
          className="self-start"
        />
        <Snippet code={handoff.mcp.snippets[client]} file={file ?? undefined} />
        <p className="m-0 text-[11px] text-muted-foreground">
          {file ? t('export.handoff.mcp.fileHint', { file }) : t('export.handoff.mcp.commandHint')}
        </p>
      </Step>
    </div>
  )
}

function ApiTab({ handoff }: { handoff: IHandoff }) {
  const { t } = useI18n()
  return (
    <div className="flex flex-col gap-3">
      <p className="m-0 text-[11px] text-muted-foreground">{t('export.handoff.api.intro')}</p>
      <Step n={1} title={t('export.handoff.cli.tokenTitle')} info={t('export.handoff.cli.tokenInfo')}>
        <TokenLink href={handoff.pages.cli} label={t('export.handoff.cli.tokenLink')} />
      </Step>
      <Step n={2} title={t('export.handoff.api.urlTitle')} info={t('export.handoff.api.urlInfo')}>
        <Snippet code={handoff.api.url} />
      </Step>
      <Step n={3} title={t('export.handoff.api.curlTitle')}>
        <Snippet code={handoff.api.curl} />
      </Step>
    </div>
  )
}

function Step({ n, title, info, children }: { n: number; title: string; info?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <span className="grid size-5 shrink-0 place-items-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
          {n}
        </span>
        <span className="text-xs font-bold text-foreground">{title}</span>
        {info && <InfoTooltip text={info} />}
      </div>
      <div className="flex flex-col gap-2 pl-7">{children}</div>
    </section>
  )
}

function TokenLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex w-fit items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-[11px] font-semibold text-foreground no-underline hover:bg-muted"
    >
      <KeyRound className="size-3.5" aria-hidden="true" />
      {label}
      <ExternalLink className="size-3 text-muted-foreground" aria-hidden="true" />
    </a>
  )
}

function Note({ children }: { children: ReactNode }) {
  return (
    <p className="m-0 rounded-md border border-border bg-muted/50 px-2.5 py-2 text-[11px] text-muted-foreground">
      {children}
    </p>
  )
}

/** Dark copyable code block in the code window's colors. */
function Snippet({ code, file }: { code: string; file?: string }) {
  const { t } = useI18n()
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>()
  useEffect(() => () => clearTimeout(timer.current), [])
  const copy = () => {
    if (!ExportFile.copy(code)) return
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 1500)
  }
  return (
    <div
      className="overflow-hidden rounded-lg"
      style={{ background: CODE_COLORS.background, border: `1px solid ${CODE_COLORS.border}` }}
    >
      <div
        className="flex h-7 items-center gap-2 px-2.5"
        style={{ background: CODE_COLORS.bar, borderBottom: `1px solid ${CODE_COLORS.border}` }}
      >
        <span className="min-w-0 flex-1 truncate font-mono text-[10.5px]" style={{ color: CODE_COLORS.muted }}>
          {file ?? ''}
        </span>
        <button
          type="button"
          onClick={copy}
          aria-label={t('export.handoff.copy')}
          className="flex cursor-pointer items-center gap-1 border-0 bg-transparent text-[10.5px] font-semibold"
          style={{ color: copied ? 'var(--success)' : CODE_COLORS.muted }}
        >
          {copied ? <Check className="size-3" aria-hidden="true" /> : <Copy className="size-3" aria-hidden="true" />}
          {copied ? t('export.toolbar.copied') : t('export.toolbar.copy')}
        </button>
      </div>
      <pre
        className="m-0 overflow-x-auto px-3 py-2.5 font-mono text-[11px] leading-relaxed whitespace-pre"
        style={{ color: CODE_COLORS.text }}
      >
        {code}
      </pre>
    </div>
  )
}
