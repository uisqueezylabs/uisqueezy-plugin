/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { writeFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ZipArchive } from '@/utils/zip/zip-archive'

describe('ZipArchive', () => {
  it('computes the standard CRC-32', () => {
    expect(ZipArchive.crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926)
  })

  it('writes local headers, a central directory and the end record', () => {
    const zip = ZipArchive.build([
      { path: 'css/tokens.css', content: ':root {}\n' },
      { path: 'swift/tokens.tokens.swift', content: 'import SwiftUI // ğüş\n' },
    ])
    const view = new DataView(zip.buffer)
    expect(view.getUint32(0, true)).toBe(0x04034b50)
    const end = zip.length - 22
    expect(view.getUint32(end, true)).toBe(0x06054b50)
    expect(view.getUint16(end + 10, true)).toBe(2)
    const centralStart = view.getUint32(end + 16, true)
    expect(view.getUint32(centralStart, true)).toBe(0x02014b50)
    if (process.env.ZIP_OUT) writeFileSync(process.env.ZIP_OUT, zip)
  })
})
