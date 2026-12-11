/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** Saves text or bytes through a temporary link: the plugin iframe has no file system access. */
export class FileDownload {
  static save(fileName: string, content: string | Uint8Array<ArrayBuffer>): void {
    const type = typeof content === 'string' ? 'text/plain;charset=utf-8' : 'application/zip'
    const url = URL.createObjectURL(new Blob([content], { type }))
    const link = document.createElement('a')
    link.href = url
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
}
