/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { pushSummary } from '@tests/helpers/push'
import { describe, expect, it } from 'vitest'
import { buildPushNotices, pushSuccessText } from '@/screens/home/utils/push-notices'
import { OUTDATED_ACK_MESSAGE } from '@/shared'

describe('pushSuccessText', () => {
  it('lists the non-zero counts', () => {
    expect(pushSuccessText(pushSummary({ created: 2, unchanged: 5 }))).toBe(
      'Tokens synced to Figma Variables: 2 new, 5 unchanged.',
    )
  })

  it('falls back to a plain sentence when nothing is counted', () => {
    expect(pushSuccessText(pushSummary())).toBe('Tokens synced to Figma Variables.')
  })
})

describe('buildPushNotices', () => {
  it('has no notices for a clean, recorded sync', () => {
    expect(buildPushNotices(pushSummary())).toEqual([])
  })

  it('reports a waiting ack', () => {
    expect(buildPushNotices(pushSummary({ ack: 'pending_credits' }))[0].tone).toBe('info')
    expect(buildPushNotices(pushSummary({ ack: 'pending_retry' }))[0].text).toMatch(/could not be reached/)
  })

  it('lists failures with their exact total', () => {
    const [notice] = buildPushNotices(
      pushSummary({
        failures: [{ tokenId: 't1', name: 'a', error: 'boom' }],
        failureCount: 30,
      }),
    )

    expect(notice).toEqual({
      tone: 'error',
      text: '30 variables could not be written to Figma.',
      items: ['a: boom'],
      total: 30,
    })
  })

  it('uses the singular for one conflict', () => {
    const [notice] = buildPushNotices(
      pushSummary({ conflicts: [{ tokenId: 't1', name: 'a', module: 'color' }], conflictCount: 1 }),
    )
    expect(notice.text).toMatch(/^1 variable was changed in Figma/)
    expect(notice.tone).toBe('warning')
  })

  it('keeps the display order of the notices', () => {
    const notices = buildPushNotices(
      pushSummary({
        warnings: ['w'],
        outdated: 1,
        stale: 2,
        unmapped: { tokens: 1, modeValues: 0 },
        deletedInUISqueezy: 1,
        rejected: [{ code: 'X', message: 'nope' }],
      }),
    )

    expect(notices.map((notice) => notice.text)).toEqual([
      'UISqueezy did not record 1 variable.',
      OUTDATED_ACK_MESSAGE,
      '1 variable deleted in UISqueezy stays in this file. You can delete it on the next sync.',
      '1 token from imports is kept only in UISqueezy and not sent to Figma.',
      '2 tokens changed in UISqueezy during the sync. Sync again to send the latest values.',
      '1 note from the sync.',
    ])
  })
})
