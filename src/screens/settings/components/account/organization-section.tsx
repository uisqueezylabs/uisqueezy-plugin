/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { SectionLabel } from '@/screens/settings/components/section-label'
import type { IOrganizationSummary } from '@/types'

interface IOrganizationSectionProps {
  organizations: IOrganizationSummary[]
  organizationId: string
  onSelect: (organizationId: string) => void
}

export function OrganizationSection({ organizations, organizationId, onSelect }: IOrganizationSectionProps) {
  return (
    <>
      <SectionLabel>Organization</SectionLabel>
      <div style={{ padding: '10px 16px' }}>
        <select
          aria-label="Organization"
          value={organizationId}
          onChange={(event) => onSelect(event.target.value)}
          style={{
            width: '100%',
            height: 36,
            padding: '0 10px',
            borderRadius: 8,
            fontSize: 12,
            border: '1px solid var(--line)',
            background: 'var(--bg)',
            color: 'var(--ink)',
            cursor: 'pointer',
          }}
        >
          {!organizationId && (
            <option value="" disabled>
              Select an organization
            </option>
          )}
          {organizations.map((org) => (
            <option key={org.id} value={org.id}>
              {org.name}
            </option>
          ))}
        </select>
        <div style={{ marginTop: 6, fontSize: 10.5, lineHeight: 1.5, color: 'var(--mid)' }}>
          Projects below are from this organization. Switching does not sign you out.
        </div>
      </div>
    </>
  )
}
