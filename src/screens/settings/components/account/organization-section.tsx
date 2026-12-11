/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { PageSection, SettingRow } from '@/components/page'
import type { IOrganizationSummary } from '@/types'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/ui'

interface IOrganizationSectionProps {
  organizations: IOrganizationSummary[]
  organizationId: string
  onSelect: (organizationId: string) => void
}

export function OrganizationSection({ organizations, organizationId, onSelect }: IOrganizationSectionProps) {
  return (
    <PageSection label="Organization">
      <SettingRow
        title="Organization"
        description="Projects below are from this organization. Switching does not sign you out."
      >
        <Select value={organizationId || undefined} onValueChange={onSelect}>
          <SelectTrigger aria-label="Organization" className="h-9 w-full text-xs">
            <SelectValue placeholder="Select an organization">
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
