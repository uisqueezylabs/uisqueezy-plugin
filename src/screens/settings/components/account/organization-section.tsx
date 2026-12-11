/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { PageSection, SettingRow } from '@/components/page'
import { useI18n } from '@/i18n'
import type { IOrganizationSummary } from '@/types'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/ui'

interface IOrganizationSectionProps {
  organizations: IOrganizationSummary[]
  organizationId: string
  onSelect: (organizationId: string) => void
}

export function OrganizationSection({ organizations, organizationId, onSelect }: IOrganizationSectionProps) {
  const { t } = useI18n()
  return (
    <PageSection label={t('settings.organization.label')}>
      <SettingRow title={t('settings.organization.label')} description={t('settings.organization.description')}>
        <Select value={organizationId || undefined} onValueChange={onSelect}>
          <SelectTrigger aria-label={t('settings.organization.label')} className="h-9 w-full text-xs">
            <SelectValue placeholder={t('settings.organization.placeholder')}>
              {organizations.find((org) => org.id === organizationId)?.name}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {organizations.map((org) => (
              <SelectItem key={org.id} value={org.id}>
                {org.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </SettingRow>
    </PageSection>
  )
}
