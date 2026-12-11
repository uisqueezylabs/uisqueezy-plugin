/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** Minimal `figma.root` surface, so tests can pass a fake document. */
export interface IPluginDataNode {
  getPluginData(key: string): string
  setPluginData(key: string, value: string): void
}

/**
 * The file's UISqueezy identity (`uisqueezyFileId` in the v3 contract). Stored in the document's
 * plugin data, so it travels with the file and survives renames; a duplicated file keeps it until
 * the user introduces the copy as a new file.
 */
export class FileIdentity {
  static readonly DATA_KEY = 'uisqueezy.fileId'
  private static readonly PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

  static read(root: IPluginDataNode = figma.root): string | null {
    const stored = root.getPluginData(FileIdentity.DATA_KEY)
    return FileIdentity.isValid(stored) ? stored : null
  }

  static ensure(root: IPluginDataNode = figma.root, generate: () => string = FileIdentity.generate): string {
    const stored = FileIdentity.read(root)
    if (stored) return stored
    const created = generate()
    root.setPluginData(FileIdentity.DATA_KEY, created)
    return created
  }

  static renew(root: IPluginDataNode = figma.root, generate: () => string = FileIdentity.generate): string {
    const created = generate()
    root.setPluginData(FileIdentity.DATA_KEY, created)
    return created
  }

  static isValid(value: string | null | undefined): value is string {
    return typeof value === 'string' && FileIdentity.PATTERN.test(value)
  }

  /** RFC 4122 v4. The Figma sandbox has no `crypto.randomUUID`. */
  static generate(random: () => number = Math.random): string {
    const hex = Array.from({ length: 32 }, () => Math.floor(random() * 16).toString(16))
    hex[12] = '4'
    hex[16] = ((Number.parseInt(hex[16] ?? '0', 16) & 0x3) | 0x8).toString(16)
    const text = hex.join('')
    return `${text.slice(0, 8)}-${text.slice(8, 12)}-${text.slice(12, 16)}-${text.slice(16, 20)}-${text.slice(20)}`
  }
}
