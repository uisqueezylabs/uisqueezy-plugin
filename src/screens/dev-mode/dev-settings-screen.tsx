/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { LanguageSelect } from '@/components/language-select'
import { PageSection, SettingRow } from '@/components/page'
import { useI18n } from '@/i18n'

/** Dev Mode Settings tab: language, and a note that Dev Mode only reads the file. */
export function DevSettingsScreen() {
  const { t } = useI18n()
  return (
    <div className="flex flex-col gap-1 p-3">
      <PageSection label={t('settings.language.label')}>
        <SettingRow title={t('settings.language.title')} description={t('settings.language.description')}>
          <LanguageSelect className="w-full" />
        </SettingRow>
      </PageSection>
      <PageSection label={t('devMode.badge')}>
        <SettingRow
          title={t('devMode.settings.readOnlyTitle')}
          description={t('devMode.settings.readOnlyDescription')}
        />
      </PageSection>
    </div>
  )
}
