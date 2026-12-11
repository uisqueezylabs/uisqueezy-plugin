/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useEffect, useState } from 'react'
import { ExportFormats } from '@/shared'
import type { IExportFormat, IExportModeAxis, IExportOptions } from '@/types'

interface IExportOptionsProps {
  format: IExportFormat
  axes: IExportModeAxis[] | null
  options: IExportOptions
  onChange: (patch: Partial<IExportOptions>) => void
}

const label = { fontSize: 10, fontWeight: 700, color: 'var(--mid)', whiteSpace: 'nowrap' } as const

/** Options of the chosen format: modes, Tailwind defaults, Kotlin package. Hidden when there are none. */
export function ExportOptions({ format, axes, options, onChange }: IExportOptionsProps) {
  const [packageName, setPackageName] = useState(options.packageName)
  useEffect(() => setPackageName(options.packageName), [options.packageName])

  const modeAxes = (axes ?? []).filter((axis) => axis.modes.length > 1)
  const showModes = format.supportsModes && modeAxes.length > 0
  const modeNote =
    !format.supportsModes && modeAxes.length > 0
      ? format.id === 'dtcg'
        ? 'The project has themes. The .tokens.json file holds the default theme; the resolver file holds all themes.'
        : 'Carries every mode.'
      : null
  const packageValid = ExportFormats.isPackageName(packageName)

  if (!showModes && !modeNote && format.id !== 'tailwind' && format.id !== 'kotlin') return null

  const selected = new Set(options.modes ?? ExportFormats.allModeKeys(axes ?? []))
  const toggleMode = (key: string) => {
    const next = new Set(selected)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    const all = ExportFormats.allModeKeys(axes ?? [])
    const keys = all.filter((value) => next.has(value))
    onChange({ modes: keys.length === all.length ? null : keys })
  }

  const applyPackage = () => {
    if (packageValid && packageName.trim() !== options.packageName) onChange({ packageName: packageName.trim() })
  }

  return (
    <div
      style={{
        flexShrink: 0,
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: '8px 16px',
        padding: '9px 12px',
        borderBottom: '1px solid var(--line)',
        background: 'var(--bg-muted)',
      }}
    >
      {showModes &&
        modeAxes.map((axis) => (
          <div key={axis.key} style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span style={label} title="Modes to include. The default mode is always part of the file.">
              {axis.name}
            </span>
            {axis.modes.map((mode) => {
              const key = `${axis.key}/${mode.key}`
              const on = mode.isDefault || selected.has(key)
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={on}
                  disabled={mode.isDefault}
                  title={mode.isDefault ? 'Default mode, always exported' : on ? 'Leave out' : 'Include'}
                  onClick={() => toggleMode(key)}
                  style={{
                    height: 24,
                    padding: '0 9px',
                    borderRadius: 999,
                    border: on ? '1px solid var(--accent)' : '1px solid var(--line-2)',
                    background: on ? 'var(--accent)' : 'var(--bg)',
                    color: on ? 'var(--on-accent)' : 'var(--mid)',
                    fontSize: 11,
                    fontWeight: 700,
                    fontFamily: 'inherit',
                    cursor: mode.isDefault ? 'default' : 'pointer',
                    opacity: mode.isDefault ? 0.75 : 1,
                  }}
                >
                  {mode.name}
                </button>
              )
            })}
          </div>
        ))}
      {modeNote && <span style={{ fontSize: 11, color: 'var(--mid)' }}>{modeNote}</span>}
      {format.id === 'tailwind' && (
        <label
          title="Clears Tailwind's built-in values in the namespaces your tokens use (for example --color-*), so only your tokens remain."
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 11,
            fontWeight: 600,
            color: 'var(--ink-2)',
            cursor: 'pointer',
          }}
        >
          <input
            type="checkbox"
            checked={options.resetDefaults}
            onChange={(event) => onChange({ resetDefaults: event.target.checked })}
            style={{ accentColor: 'var(--accent)', margin: 0 }}
          />
          Replace Tailwind defaults
        </label>
      )}
      {format.id === 'kotlin' && (
        <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={label} title="Kotlin package of the generated file. Leave empty for the default.">
            Package
          </span>
          <input
            value={packageName}
            placeholder="com.example.tokens"
            spellCheck={false}
            aria-invalid={!packageValid}
            onChange={(event) => setPackageName(event.target.value)}
            onBlur={applyPackage}
            onKeyDown={(event) => {
              if (event.key === 'Enter') applyPackage()
            }}
            style={{
              height: 26,
              width: 190,
              padding: '0 8px',
              borderRadius: 7,
              border: `1px solid ${packageValid ? 'var(--line)' : 'var(--error)'}`,
              background: 'var(--bg)',
              color: 'var(--ink-2)',
              fontSize: 11,
              fontFamily: 'var(--font-mono)',
              outline: 'none',
            }}
          />
          {!packageValid && (
            <span style={{ fontSize: 10, color: 'var(--error)' }}>Use lowercase parts like com.acme.ui</span>
          )}
        </label>
      )}
    </div>
  )
}
