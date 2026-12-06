declare const __PLUGIN_VERSION__: string

export function HomeFooter() {
  return (
    <div
      style={{
        padding: '7px 30px 7px 14px',
        borderTop: '1px solid var(--line)',
        fontSize: 10,
        color: 'var(--soft)',
        display: 'flex',
        justifyContent: 'space-between',
        flexShrink: 0,
      }}
    >
      <span>© 2026 UISqueezy, Inc.</span>
      <span style={{ fontFamily: 'var(--font-mono)' }}>v{__PLUGIN_VERSION__}</span>
    </div>
  )
}
