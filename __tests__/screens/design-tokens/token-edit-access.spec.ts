/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { capabilities, signedInConfig } from '@tests/helpers/fake-plugin-ui'
import { describe, expect, it } from 'vitest'
import { tokenEditAccess } from '@/screens/design-tokens/utils/token-edit-access'
import { EMPTY_CONFIG } from '@/utils'

describe('tokenEditAccess', () => {
  it('lets anyone edit the open Figma file and nobody edit without a source', () => {
    expect(tokenEditAccess('figma', EMPTY_CONFIG)).toEqual({ mode: 'file' })
    expect(tokenEditAccess(null, EMPTY_CONFIG)).toBeNull()
  })

  it('writes to the linked project for members who can write, read only for viewers', () => {
    const editor = signedInConfig({ capabilities: { ...capabilities('p1'), role: 'EDITOR' } })
    expect(tokenEditAccess('uisqueezy', editor)).toMatchObject({ mode: 'project', projectId: 'p1', blocked: null })
    const viewer = signedInConfig({ capabilities: { ...capabilities('p1'), role: 'VIEWER' } })
    expect(tokenEditAccess('uisqueezy', viewer)).toBeNull()
  })
})
