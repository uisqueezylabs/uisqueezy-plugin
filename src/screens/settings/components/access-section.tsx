/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { PageSection } from '@/components/page'
import { useI18n } from '@/i18n'
import type { IStatItem } from '@/types'

interface IAccessSectionProps {
  items: IStatItem[]
}

export function AccessSection({ items }: IAccessSectionProps) {
  const { t } = useI18n()
  return (
    <PageSection label={t('settings.access.label')}>
      <dl>
        {items.map((item) => (
          <div key={item.label} className="uq-row uq-row-inline">
            <dt className="uq-row-title">{item.label}</dt>
            <dd className="uq-row-value">{item.value}</dd>
          </div>
        ))}
      </dl>
    </PageSection>
  )
}
