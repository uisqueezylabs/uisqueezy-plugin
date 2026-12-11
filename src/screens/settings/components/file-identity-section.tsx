/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useState } from 'react'
import { PageSection, SettingRow } from '@/components/page'
import { useI18n } from '@/i18n'
import { Button } from '@/ui'

interface IFileIdentitySectionProps {
  onRenew: () => void
}

/**
 * For a duplicated Figma file: a copy keeps the original's UISqueezy file id, so both would share
 * one set of links. Renewing gives this file its own id; the next sync links it from scratch.
 */
export function FileIdentitySection({ onRenew }: IFileIdentitySectionProps) {
  const { t } = useI18n()
  const [confirming, setConfirming] = useState(false)

  return (
    <PageSection label={t('settings.file.label')}>
      <SettingRow title={t('settings.file.title')} description={t('settings.file.description')}>
        {confirming ? (
          <div style={{ display: 'flex', gap: 8 }}>
            <Button
              onClick={() => {
                onRenew()
                setConfirming(false)
              }}
            >
              {t('settings.file.confirm')}
            </Button>
            <Button variant="outline" onClick={() => setConfirming(false)}>
              {t('common.cancel')}
            </Button>
          </div>
        ) : (
          <Button variant="outline" onClick={() => setConfirming(true)}>
            {t('settings.file.renew')}
          </Button>
        )}
      </SettingRow>
    </PageSection>
  )
}
