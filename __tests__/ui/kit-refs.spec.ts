/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** @vitest-environment happy-dom */

import { render } from '@testing-library/react'
import { createRef, createElement as h } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Badge, Button, Input, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/ui'

describe('UI kit refs', () => {
  afterEach(() => vi.restoreAllMocks())

  it('forwards refs, so Button and Badge can be Radix triggers without React warnings', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const button = createRef<HTMLButtonElement>()
    const input = createRef<HTMLInputElement>()
    render(
      h(
        TooltipProvider,
        null,
        h(
          Tooltip,
          null,
          h(TooltipTrigger, { asChild: true }, h(Button, { ref: button }, 'Pull')),
          h(TooltipContent, null, 'Sign in first'),
        ),
        h(
          Tooltip,
          null,
          h(TooltipTrigger, { asChild: true }, h(Badge, null, 'Figma file')),
          h(TooltipContent, null, 'Read from this file'),
        ),
        h(Input, { ref: input }),
      ),
    )
    expect(button.current?.tagName).toBe('BUTTON')
    expect(input.current?.tagName).toBe('INPUT')
    expect(error.mock.calls.flat().join(' ')).not.toContain('cannot be given refs')
  })
})
