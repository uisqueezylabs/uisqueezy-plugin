/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { Database, Folder } from 'lucide-react'

interface IIconProps {
  color: string
}

export function FolderIcon({ color }: IIconProps) {
  return <Folder size={14} color={color} strokeWidth={1.6} aria-hidden="true" />
}

export function DatabaseIcon({ color }: IIconProps) {
  return <Database size={14} color={color} strokeWidth={1.6} aria-hidden="true" />
}
