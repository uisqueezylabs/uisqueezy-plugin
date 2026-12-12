/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { LanguageSelect } from '@/components/language-select'
import { PageSection, SettingRow } from '@/components/page'
import { useI18n } from '@/i18n'

/** Language row of Settings. */
export function LanguageSection() {
  const { t } = useI18n()
  return (
    <PageSection label={t('settings.language.label')}>
      <SettingRow title={t('settings.language.title')} description={t('settings.language.description')}>
        <LanguageSelect className="w-full" />
      </SettingRow>
    </PageSection>
  )
}
