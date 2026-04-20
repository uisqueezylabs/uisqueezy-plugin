/// <reference types="@figma/plugin-typings" />

import { UIMessage } from "../types";


export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '')
  return {
    r: Number.parseInt(clean.slice(0, 2), 16) / 255,
    g: Number.parseInt(clean.slice(2, 4), 16) / 255,
    b: Number.parseInt(clean.slice(4, 6), 16) / 255,
  }
}

export function parseNumericValue(value: string): number | null {
  const match = value.match(/^(-?[\d.]+)/)
  if (!match) return null
  return parseFloat(match[1])
}

export function sendToUI(msg: UIMessage): void {
  figma.ui.postMessage(msg)
}