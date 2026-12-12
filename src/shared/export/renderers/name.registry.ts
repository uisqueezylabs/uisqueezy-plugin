/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** Gives each name once per group; a repeat gets a number (`md`, `md2`). */
export class NameRegistry {
  private readonly used = new Map<string, Set<string>>()

  claim(group: string, name: string): string {
    const taken = this.used.get(group) ?? new Set<string>()
    this.used.set(group, taken)
    let candidate = name
    for (let n = 2; taken.has(candidate); n++) candidate = `${name}${n}`
    taken.add(candidate)
    return candidate
  }
}
