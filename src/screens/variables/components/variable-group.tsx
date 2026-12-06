import { useState } from 'react'
import { ChevronIcon } from '@/components/icons'
import type { VariableGroupKind } from '@/screens/variables/types'
import type { IVariableItem } from '@/types'

interface ITokenPreviewProps {
  kind: VariableGroupKind
  item: IVariableItem
}

function TokenPreview({ kind, item }: ITokenPreviewProps) {
  const numVal = parseFloat(item.value)

  if (kind === 'typography') {
    const isFontFamily = item.name.includes('font-family')
    if (isFontFamily) {
      return (
        <div
          style={{
            width: 28,
            height: 28,
            borderRadius: 5,
            background: 'var(--paper-3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            fontFamily: item.value,
            fontSize: 13,
            fontWeight: 700,
            color: 'var(--ink-2)',
          }}
        >
          Aa
        </div>
      )
    }
    const clampedSize = Math.max(8, Math.min(numVal || 12, 20))
    return (
      <div
        style={{
          width: 28,
          height: 28,
          borderRadius: 5,
          background: 'var(--paper-3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          overflow: 'hidden',
        }}
      >
        <span style={{ fontSize: clampedSize, fontWeight: 600, color: 'var(--ink-2)', lineHeight: 1 }}>A</span>
      </div>
    )
  }

  if (kind === 'radius') {
    const clampedRadius = Math.max(0, Math.min(numVal || 4, 14))
    return (
      <div
        style={{
          width: 28,
          height: 28,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            width: 20,
            height: 20,
            border: '2px solid var(--accent)',
            borderRadius: clampedRadius,
            background: 'var(--accent-2)',
          }}
        />
      </div>
    )
  }

  if (kind === 'spacing') {
    const clampedWidth = Math.max(2, Math.min(numVal || 8, 24))
    return (
      <div
        style={{
          width: 28,
          height: 28,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            height: 8,
            width: clampedWidth,
            background: 'linear-gradient(90deg, var(--accent) 0%, var(--sun) 100%)',
            borderRadius: 2,
          }}
        />
      </div>
    )
  }

  if (kind === 'shadow') {
    const isNone = item.value === 'none'
    return (
      <div
        style={{
          width: 28,
          height: 28,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            width: 18,
            height: 18,
            borderRadius: 4,
            background: 'var(--bg)',
            boxShadow: isNone ? 'none' : '0 2px 6px var(--shadow-soft)',
            border: '1px solid var(--line)',
          }}
        />
      </div>
    )
  }

  if (kind === 'size') {
    const clampedWidth = Math.max(4, Math.min(numVal || 12, 24))
    return (
      <div
        style={{
          width: 28,
          height: 28,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            width: clampedWidth,
            height: clampedWidth,
            background: 'var(--moss-soft)',
            border: '2px solid var(--moss)',
            borderRadius: 3,
          }}
        />
      </div>
    )
  }

  if (kind === 'breakpoint') {
    return (
      <div
        style={{
          width: 28,
          height: 28,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', gap: 2, alignItems: 'flex-end' }}>
          {[8, 12, 16].map((h) => (
            <div
              key={h}
              style={{
                width: 4,
                height: h,
                background: h === 16 ? 'var(--moss)' : 'var(--moss-soft)',
                borderRadius: 1,
              }}
            />
          ))}
        </div>
      </div>
    )
  }

  if (kind === 'zIndices') {
    const isAuto = item.value === 'auto'
    return (
      <div
        style={{
          width: 28,
          height: 28,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <div style={{ position: 'relative', width: 20, height: 20 }}>
          <div
            style={{
              position: 'absolute',
              top: 4,
              left: 4,
              width: 14,
              height: 14,
              background: 'var(--accent-2)',
              border: '1px solid var(--accent)',
              borderRadius: 2,
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: 14,
              height: 14,
              background: 'var(--bg)',
              border: `1.5px solid ${isAuto ? 'var(--soft)' : 'var(--moss)'}`,
              borderRadius: 2,
            }}
          />
        </div>
      </div>
    )
  }

  return (
    <div
      style={{
        width: 28,
        height: 28,
        borderRadius: 5,
        background: 'var(--paper-3)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        fontSize: 10,
        color: 'var(--soft)',
        fontFamily: 'var(--font-mono)',
      }}
    ></div>
  )
}

interface IVariableGroupProps {
  label: string
  color: string
  kind: VariableGroupKind
  items: IVariableItem[]
  copiedValue: string | null
  onCopy: (val: string) => void
  indent?: boolean
}

export function VariableGroup({ label, color, kind, items, copiedValue, onCopy, indent = false }: IVariableGroupProps) {
  const [open, setOpen] = useState(true)
  if (!items?.length) return null

  return (
    <div style={{ borderBottom: '1px solid var(--paper-3)' }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: indent ? '7px 12px 7px 20px' : '8px 12px',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          textAlign: 'left',
          fontFamily: 'inherit',
        }}
      >
        {indent && (
          <div style={{ width: 2, height: 14, borderRadius: 2, background: color, flexShrink: 0, opacity: 0.5 }} />
        )}
        <div style={{ width: 7, height: 7, borderRadius: 2, background: color, flexShrink: 0 }} />
        <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--ink-2)', flex: 1 }}>{label}</span>
        <span
          style={{
            fontSize: 10,
            color: 'var(--soft)',
            background: 'var(--paper-3)',
            borderRadius: 10,
            padding: '1px 6px',
            marginRight: 4,
          }}
        >
          {items.length}
        </span>
        <ChevronIcon open={open} />
      </button>

      {open && (
        <div style={{ paddingBottom: 4 }}>
          {items.map((item) => (
            <button
              type="button"
              key={item.name}
              onClick={() => onCopy(item.value)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: indent ? '4px 12px 4px 32px' : '4px 12px 4px 24px',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                textAlign: 'left',
                fontFamily: 'inherit',
                transition: 'background 0.1s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--paper-2)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
            >
              <TokenPreview kind={kind} item={item} />
              <span
                style={{
                  fontSize: 11,
                  color: 'var(--ink-2)',
                  flex: 1,
                  fontFamily: 'var(--font-mono)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {item.name}
              </span>
              <span
                style={{
                  fontSize: 10,
                  flexShrink: 0,
                  fontFamily: 'var(--font-mono)',
                  color: copiedValue === item.value ? 'var(--moss)' : 'var(--soft)',
                  fontWeight: copiedValue === item.value ? 600 : 400,
                }}
              >
                {copiedValue === item.value ? 'Copied!' : item.value}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
