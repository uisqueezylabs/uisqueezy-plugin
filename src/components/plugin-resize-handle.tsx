import type React from 'react'
import { useRef } from 'react'
import { useI18n } from '@/i18n'

type ResizeCorner = 'left' | 'right'

interface IPluginResizeHandleProps {
  corner: ResizeCorner
}

interface IDragState {
  startX: number
  startY: number
  startWidth: number
  startHeight: number
  width: number
  height: number
  frame: number | null
}

declare const __PLUGIN_MIN_WIDTH__: number
declare const __PLUGIN_MIN_HEIGHT__: number
declare const __PLUGIN_MAX_WIDTH__: number
declare const __PLUGIN_MAX_HEIGHT__: number

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.round(value)))
}

export function PluginResizeHandle({ corner }: IPluginResizeHandleProps) {
  const { t } = useI18n()
  const dragRef = useRef<IDragState | null>(null)

  const postResize = (width: number, height: number, persist = false) => {
    parent.postMessage(
      {
        pluginMessage: {
          type: 'resize-ui',
          width,
          height,
          persist,
        },
      },
      '*',
    )
  }

  const onMouseDown = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault()
    const state: IDragState = {
      startX: event.clientX,
      startY: event.clientY,
      startWidth: window.innerWidth,
      startHeight: window.innerHeight,
      width: window.innerWidth,
      height: window.innerHeight,
      frame: null,
    }
    dragRef.current = state

    const onMouseMove = (moveEvent: MouseEvent) => {
      const drag = dragRef.current
      if (!drag) return

      const dx = moveEvent.clientX - drag.startX
      const dy = moveEvent.clientY - drag.startY
      const nextWidth = clamp(
        corner === 'left' ? drag.startWidth - dx : drag.startWidth + dx,
        __PLUGIN_MIN_WIDTH__,
        __PLUGIN_MAX_WIDTH__,
      )
      const nextHeight = clamp(drag.startHeight + dy, __PLUGIN_MIN_HEIGHT__, __PLUGIN_MAX_HEIGHT__)
      drag.width = nextWidth
      drag.height = nextHeight

      if (drag.frame) cancelAnimationFrame(drag.frame)
      drag.frame = requestAnimationFrame(() => postResize(nextWidth, nextHeight))
    }

    const onMouseUp = () => {
      const drag = dragRef.current
      if (drag?.frame) cancelAnimationFrame(drag.frame)
      dragRef.current = null
      postResize(drag?.width || window.innerWidth, drag?.height || window.innerHeight, true)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
    }

    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
  }

  return (
    <button
      type="button"
      aria-label={t('common.resize')}
      title={t('common.resize')}
      onMouseDown={onMouseDown}
      style={{
        position: 'absolute',
        bottom: 0,
        [corner]: 0,
        width: 18,
        height: 18,
        border: 'none',
        background: 'transparent',
        color: 'var(--line-2)',
        cursor: corner === 'left' ? 'nesw-resize' : 'nwse-resize',
        zIndex: 20,
        padding: 0,
      }}
    >
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <path
          d={corner === 'left' ? 'M3 15L15 3M8 15L15 8M13 15L15 13' : 'M15 15L3 3M10 15L3 8M5 15L3 13'}
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    </button>
  )
}
