/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useState } from 'react'
import { PageSection, SettingRow } from '@/components/page'
import { Button } from '@/ui'

interface IFileIdentitySectionProps {
  onRenew: () => void
}

/**
 * For a duplicated Figma file: a copy keeps the original's UISqueezy file id, so both would share
 * one set of links. Renewing gives this file its own id; the next sync links it from scratch.
 */
export function FileIdentitySection({ onRenew }: IFileIdentitySectionProps) {
  const [confirming, setConfirming] = useState(false)

  return (
    <PageSection label="This Figma file">
      <SettingRow
        title="Duplicated file"
        description="Duplicated this file? Treat it as a new file so its variables and styles get their own links in UISqueezy."
      >
        {confirming ? (
          <div style={{ display: 'flex', gap: 8 }}>
            <Button
              onClick={() => {
                onRenew()
                setConfirming(false)
              }}
            >
              Treat as new file
            </Button>
            <Button variant="outline" onClick={() => setConfirming(false)}>
              Cancel
            </Button>
          </div>
        ) : (
          <Button variant="outline" onClick={() => setConfirming(true)}>
            Treat this file as a new file
          </Button>
        )}
      </SettingRow>
    </PageSection>
  )
}
