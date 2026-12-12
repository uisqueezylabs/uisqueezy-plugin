/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { MousePointerClick } from 'lucide-react'
import { useI18n } from '@/i18n'
import { DevCodegen } from '@/shared/dev-mode'
import type { IInspectSelection } from '@/types'
import { DevEmptyState, DevTokenRow } from './components'

interface IDevInspectScreenProps {
  selection: IInspectSelection | null
  copiedValue: string | null
  onCopy: (text: string) => void
}

/** Dev Mode Inspect tab: the tokens and styles of the selected layers, with the names code uses. */
export function DevInspectScreen({ selection, copiedValue, onCopy }: IDevInspectScreenProps) {
  const { t, ...i18n } = useI18n()
  if (!selection?.nodes.length) {
    return (
      <DevEmptyState
        icon={<MousePointerClick />}
        title={t('devMode.inspect.emptyTitle')}
        description={t('devMode.inspect.emptyDescription')}
      />
    )
  }
  return (
    <div className="flex flex-col gap-3 p-3">
      {selection.nodes.map((node) => (
        <section key={node.id} className="overflow-hidden rounded-xl border border-border bg-background">
          <header className="flex items-baseline gap-2 border-b border-border px-3 py-2">
            <h2 className="truncate text-[12px] font-bold text-foreground">{node.name}</h2>
            <span className="shrink-0 text-[10px] uppercase tracking-wide text-muted-foreground">{node.type}</span>
          </header>
          {!node.tokens.length && !node.styles.length && (
            <p className="px-3 py-3 text-[11px] text-muted-foreground">{t('devMode.inspect.noTokens')}</p>
          )}
          {node.tokens.length > 0 && (
            <div>
              <h3 className="uq-section-label">{t('devMode.inspect.tokens')}</h3>
              {node.tokens.map((token) => (
                <DevTokenRow
                  key={`${token.field}:${token.variableId}`}
                  label={DevCodegen.fieldLabel(token.field, { t, ...i18n })}
                  name={token.name}
                  value={token.value}
                  swatch={token.swatch}
                  cssName={token.cssName}
                  remote={token.remote}
                  copied={copiedValue === token.cssName}
                  onCopy={onCopy}
                />
              ))}
            </div>
          )}
          {node.styles.length > 0 && (
            <div>
              <h3 className="uq-section-label">{t('devMode.inspect.styles')}</h3>
              {node.styles.map((style) => (
                <div key={`${style.kind}:${style.name}`} className="border-t border-border px-3 py-2 first:border-t-0">
                  <p className="text-[10px] text-muted-foreground">{t(`devMode.styleKinds.${style.kind}`)}</p>
                  <p className="truncate font-mono text-[11px] font-semibold text-foreground">{style.name}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      ))}
      {selection.total > selection.nodes.length && (
        <p className="text-center text-[11px] text-muted-foreground">
          {t('devMode.inspect.more', { shown: selection.nodes.length, total: selection.total })}
        </p>
      )}
    </div>
  )
}
