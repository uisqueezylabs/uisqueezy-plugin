/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useEffect, useId, useState } from 'react'
import { Button, Checkbox, Input } from '@/components/ui'
import { ExportFormats } from '@/shared'
import type { IExportFormat, IExportModeAxis, IExportOptions } from '@/types'
import { ExportSettingRow } from './export-output-settings'

interface IExportOptionsProps {
  format: IExportFormat
  axes: IExportModeAxis[] | null
  options: IExportOptions
  onChange: (patch: Partial<IExportOptions>) => void
}

/** Options of the chosen format: modes, Tailwind defaults, Kotlin package. Hidden when there are none. */
export function ExportOptions({ format, axes, options, onChange }: IExportOptionsProps) {
  const [packageName, setPackageName] = useState(options.packageName)
  const resetId = useId()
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
    <div className="flex shrink-0 flex-col items-start gap-2.5">
      {showModes &&
        modeAxes.map((axis) => (
          <ExportSettingRow
            key={axis.key}
            title={axis.name}
            info="Modes to include. The default mode is always part of the file."
          >
            {axis.modes.map((mode) => {
              const key = `${axis.key}/${mode.key}`
              const on = mode.isDefault || selected.has(key)
              return (
                <Button
                  key={key}
                  size="sm"
                  variant={on ? 'default' : 'outline'}
                  aria-pressed={on}
                  disabled={mode.isDefault}
                  title={mode.isDefault ? 'Default mode, always exported' : on ? 'Leave out' : 'Include'}
                  className="h-6 rounded-full disabled:opacity-75"
                  onClick={() => toggleMode(key)}
                >
                  {mode.name}
                </Button>
              )
            })}
          </ExportSettingRow>
        ))}
      {modeNote && <span className="text-[11px] text-muted-foreground">{modeNote}</span>}
      {format.id === 'tailwind' && (
        <ExportSettingRow
          title="Defaults"
          info="Clears Tailwind's built-in values in the namespaces your tokens use (for example --color-*), so only your tokens remain."
        >
          <label
            htmlFor={resetId}
            className="flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-foreground"
          >
            <Checkbox
              id={resetId}
              checked={options.resetDefaults}
              onCheckedChange={(checked) => onChange({ resetDefaults: checked === true })}
            />
            Replace Tailwind defaults
          </label>
        </ExportSettingRow>
      )}
      {format.id === 'kotlin' && (
        <ExportSettingRow title="Package" info="Kotlin package of the generated file. Leave empty for the default.">
          <Input
            value={packageName}
            placeholder="com.example.tokens"
            spellCheck={false}
            aria-label="Package"
            aria-invalid={!packageValid}
            onChange={(event) => setPackageName(event.target.value)}
            onBlur={applyPackage}
            onKeyDown={(event) => {
              if (event.key === 'Enter') applyPackage()
            }}
            className="w-48 font-mono"
          />
          {!packageValid && <span className="text-[10px] text-destructive">Use lowercase parts like com.acme.ui</span>}
        </ExportSettingRow>
      )}
    </div>
  )
}
