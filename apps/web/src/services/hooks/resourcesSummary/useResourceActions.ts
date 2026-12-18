import { useMemo } from 'react'
import { useStaticResourceType } from '@hooks/static'
import type { ResourceSummaryTableProps } from 'src/components/ResourceSummaryTable/types'
import { getActionMenuOperations } from 'src/constants/action'

export function useResourceActions(
  resourceType: string
): ResourceSummaryTableProps['actions'] {
  const { data: staticResourceTypeData } = useStaticResourceType(resourceType)

  return useMemo(() => {
    const supportedOperations = getActionMenuOperations(
      staticResourceTypeData?.supported_operations ?? [],
      resourceType
    )

    const actions = supportedOperations.map((op) => ({
      label: op.operation_human_readable ?? '',
      name: op.operation?.replaceAll('_', '-') ?? '',
    }))

    return {
      actions: actions.length > 0 ? actions : undefined,
      accept: resourceType === 'user-team-invitations' ? true : undefined,
      reject: resourceType === 'user-team-invitations' ? true : undefined,
      remove: ['team-memberships', 'invitations'].includes(resourceType)
        ? true
        : undefined,
    }
  }, [staticResourceTypeData, resourceType])
}
