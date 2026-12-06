// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import type { IPullReportSection } from '@plugin/pull-report'
import { pullReport } from '@tests/helpers/push'
import { describe, expect, it } from 'vitest'
import { pullItemModuleLabel, pullReportStats, pullSectionTotal } from '@/screens/home/utils/pull-report'

const section = (key: IPullReportSection['key']): IPullReportSection => ({
  key,
  title: '',
  description: '',
  tone: 'info',
  items: [],
})

describe('pullItemModuleLabel', () => {
  it('labels modules, and keeps a warning item as it is', () => {
    expect(pullItemModuleLabel(section('conflicts'), { label: 'a', module: 'radii' })).toBe('Radius')
    expect(pullItemModuleLabel(section('conflicts'), { label: 'a', module: 'custom' })).toBe('custom')
    expect(pullItemModuleLabel(section('warnings'), { label: 'a', module: 'radii' })).toBe('radii')
  })
})

describe('pullReportStats', () => {
  it('adds mode sets only when there are any', () => {
    expect(pullReportStats(pullReport()).map((stat) => stat.label)).toEqual(['Changed', 'New tokens', 'Linked'])

    const withModes = pullReport()
    withModes.counts.modeAxes = 2
    expect(pullReportStats(withModes)[3]).toEqual({ label: 'Mode sets', value: 2 })
  })
})

describe('pullSectionTotal', () => {
  it('reads the exact count of the section', () => {
    expect(pullSectionTotal(pullReport(), section('conflicts'))).toBe(30)
    expect(pullSectionTotal(pullReport(), section('warnings'))).toBe(4)
  })
})
