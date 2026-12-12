/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { FigmaPullSourceV3 } from '@sandbox/pull'
import { describe, expect, it, vi } from 'vitest'

describe('FigmaPullSourceV3.lookup', () => {
  it('answers local variables from the list and asks Figma once for each library variable', async () => {
    const local = { id: 'V:1' } as Variable
    const library = { id: 'V:lib' } as Variable
    const fetch = vi.fn(async (id: string) => (id === 'V:lib' ? library : null))
    const lookup = FigmaPullSourceV3.lookup([local], fetch)

    await expect(lookup('V:1')).resolves.toBe(local)
    await expect(Promise.all([lookup('V:lib'), lookup('V:lib')])).resolves.toEqual([library, library])
    await expect(lookup('V:gone')).resolves.toBeNull()

    expect(fetch.mock.calls.map(([id]) => id)).toEqual(['V:lib', 'V:gone'])
  })

  it('treats a lookup Figma refuses as a missing variable', async () => {
    const lookup = FigmaPullSourceV3.lookup([], async () => {
      throw new Error('not found')
    })

    await expect(lookup('V:x')).resolves.toBeNull()
  })
})
