/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { ArrowUpRight, Braces, Check } from 'lucide-react'
import { Badge } from '@/components/ui'
import { EXPORT_FORMAT_LOGOS } from '@/screens/export/utils'
import { ExportFormats } from '@/shared'
import type { ExportFormatId } from '@/types'

interface IExportFormatGridProps {
  active: ExportFormatId
  onSelect: (format: ExportFormatId) => void
}

/** Every export format as a card, like the web app's export page: name, what it is for and its logo. */
export function ExportFormatGrid({ active, onSelect }: IExportFormatGridProps) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 10 }}>
      {ExportFormats.all.map((format) => {
        const selected = format.id === active
        const logo = EXPORT_FORMAT_LOGOS[format.id]
        return (
          <button
            key={format.id}
            type="button"
            aria-pressed={selected}
            className="uq-export-card"
            onClick={() => onSelect(format.id)}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink)' }}>{format.label}</span>
              {format.isNew && <Badge variant="new">New</Badge>}
            </span>
            <span style={{ flex: 1, marginTop: 6, fontSize: 11, lineHeight: 1.45, color: 'var(--mid)' }}>
              {format.description}
            </span>
            <span
              style={{
                marginTop: 12,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontSize: 11.5,
                fontWeight: 700,
                color: 'var(--ink)',
              }}
            >
              {selected ? (
                <>
                  <Check size={13} aria-hidden="true" />
                  Selected
                </>
              ) : (
                <>
                  Choose
                  <ArrowUpRight size={13} aria-hidden="true" className="uq-export-card-arrow" />
                </>
              )}
            </span>
            <span aria-hidden="true" className="uq-orbit">
              <span className="uq-orbit-ring uq-orbit-ring-lg" />
              <span className="uq-orbit-ring uq-orbit-ring-md" />
              <span className="uq-orbit-disc">
                {logo ? (
                  <img src={logo} alt="" width={24} height={24} style={{ objectFit: 'contain' }} />
                ) : (
                  <Braces size={22} color="var(--ink)" />
                )}
              </span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
