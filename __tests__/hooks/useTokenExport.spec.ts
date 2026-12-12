/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** @vitest-environment happy-dom */

import type { IFigmaPullPayloadV3 } from '@contract/v3'
import { act, renderHook } from '@testing-library/react'
import { EXPORT_SETS, exportSetPayload } from '@tests/helpers/export-sets'
import { signedInConfig, stubPluginBridge } from '@tests/helpers/fake-plugin-ui'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { useTokenExport } from '@/hooks/useTokenExport'
import type { ILocalExportSourceMessage, LocalExportPurpose } from '@/types'
import { EMPTY_CONFIG, FileDownload } from '@/utils'

let payload: IFigmaPullPayloadV3

const source = (purpose: LocalExportPurpose, requestId: number): ILocalExportSourceMessage => ({
  type: 'local-export-source',
  requestId,
  purpose,
  payload,
  fileName: 'Brand kit',
  bundleFormats: null,
})

describe('useTokenExport', () => {
  beforeAll(async () => {
    payload = await exportSetPayload(
      EXPORT_SETS.find((set) => set.name === '03-urun-ekibi-light-dark') ?? EXPORT_SETS[0],
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('asks UISqueezy for the modes of a linked project', () => {
    const posted = stubPluginBridge()
    const { result } = renderHook(() => useTokenExport(signedInConfig()))

    act(() => result.current.open())

    expect(posted).toEqual([{ type: 'fetch-export-modes', projectId: 'p1' }])
  })

  it('reads the open Figma file for its modes when no project is linked', () => {
    const posted = stubPluginBridge()
    const { result } = renderHook(() => useTokenExport(EMPTY_CONFIG))

    act(() => result.current.open())
    expect(posted).toEqual([{ type: 'fetch-local-export', requestId: 0, purpose: 'modes' }])

    act(() => result.current.applyLocalSource(source('modes', 0)))
    expect(result.current.axes?.map((axis) => axis.key)).toEqual(['theme'])
  })

  it('renders the file in the plugin from a fresh read of the open file', () => {
    const posted = stubPluginBridge()
    const { result } = renderHook(() => useTokenExport(EMPTY_CONFIG))

    act(() => result.current.update({ format: 'swift' }))
    act(() => result.current.generate())
    expect(posted).toEqual([{ type: 'fetch-local-export', requestId: 1, purpose: 'export' }])
    expect(result.current.status).toBe('loading')

    act(() => result.current.applyLocalSource(source('export', 1)))
    expect(result.current.status).toBe('success')
    expect(result.current.result?.format).toBe('swift')
    expect(result.current.result?.content).toContain('public enum BrandKitTokens {')
    expect(result.current.result?.hasModes).toBe(true)
  })

  it('ignores an answer to an older request', () => {
    stubPluginBridge()
    const { result } = renderHook(() => useTokenExport(EMPTY_CONFIG))

    act(() => result.current.generate())
    act(() => result.current.retry())
    act(() => result.current.applyLocalSource(source('export', 1)))

    expect(result.current.status).toBe('loading')
  })

  it('zips the picked formats under the Figma file name', () => {
    const posted = stubPluginBridge()
    const save = vi.spyOn(FileDownload, 'save').mockImplementation(() => undefined)
    const { result } = renderHook(() => useTokenExport(EMPTY_CONFIG))

    act(() => result.current.downloadBundle(['css', 'kotlin']))
    expect(posted).toEqual([
      { type: 'fetch-local-export', requestId: 1, purpose: 'bundle', formats: ['css', 'kotlin'] },
    ])

    act(() => result.current.applyLocalSource(source('bundle', 1)))
    expect(save).toHaveBeenCalledWith('brand-kit-tokens.zip', expect.anything())
    expect(result.current.bundleStatus).toBe('idle')
  })

  it('shows the error of a failed read', () => {
    stubPluginBridge()
    const { result } = renderHook(() => useTokenExport(EMPTY_CONFIG))

    act(() => result.current.generate())
    act(() => result.current.applyLocalError('export', 1, 'File is closed'))

    expect(result.current.status).toBe('error')
    expect(result.current.error).toBe('File is closed')
  })
})
