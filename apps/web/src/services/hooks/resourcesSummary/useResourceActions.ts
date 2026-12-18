import { useMemo } from 'react'
import { useStaticResourceType } from '@hooks/static'
import type {
  BooleanActionName,
  ResourceSummaryTableProps,
} from 'src/components/ResourceSummaryTable/types'
import { getActionMenuOperations } from 'src/constants/action'
import type { ResourceTypePlural } from 'src/constants/resourceTypes'
import { formatResourceTypePluralToSingular } from 'src/constants/resourceTypes'
import {
  getOperationPermissionError,
  useUserPermissions,
} from 'src/hooks/useUserPermissions'
import { isDefined } from 'src/utils/typeGuards'

type ResourceActionsContext = {
  environmentId?: number | string
  projectId?: number | string
}

type PermissionGate = (permission: string) => boolean

/** Button labels do not always match the API operation checked by permissions. */
const OPERATION_BY_ACTION: Partial<Record<BooleanActionName, string>> = {
  link: 'update',
  unlink: 'update',
  archive: 'update',
  run: 'run_command',
  deploy: 'deploy',
  remove: 'delete',
}

/**
 * Keeps a disabled action visible while explaining the missing permission.
 * Product-only denials keep their own tooltip because they are not permission errors.
 */
function gateResourceActions(
  actions: ResourceSummaryTableProps['actions'],
  resourceType: string | undefined,
  isUserAllowedTo: PermissionGate
): ResourceSummaryTableProps['actions'] {
  if (!actions || !resourceType) return actions

  const singularResourceType = formatResourceTypePluralToSingular(
    resourceType as ResourceTypePlural
  )
  const errors = { ...actions.errors }
  const gatedActions = { ...actions, errors }

  ;(
    Object.entries(OPERATION_BY_ACTION) as [BooleanActionName, string][]
  ).forEach(([action, operation]) => {
    if (!isDefined(gatedActions[action])) return

    const error = getOperationPermissionError(
      singularResourceType,
      operation,
      isUserAllowedTo
    )

    if (error) {
      gatedActions[action] = false
      errors[action] = error
    }
  })

  gatedActions.actions = actions.actions?.map((operation) => {
    const error = getOperationPermissionError(
      singularResourceType,
      operation.name.replaceAll('-', '_'),
      isUserAllowedTo
    )

    return error
      ? { ...operation, isDisabled: true, tooltip: error.message }
      : operation
  })

  return gatedActions
}

export function useResourceActions(
  resourceType: string | undefined,
  context: ResourceActionsContext = {}
): ResourceSummaryTableProps['actions'] {
  const { data: staticResourceTypeData } = useStaticResourceType(resourceType)
  const { isLoading: isLoadingPermissions, isUserAllowedTo } =
    useUserPermissions({
      environmentId: context.environmentId,
      projectId: context.projectId,
    })

  // A missing scope means there are no permissions to check, so callers that do
  // not provide it keep the actions they had before gating was introduced.
  const hasPermissionContext =
    isDefined(context.environmentId) || isDefined(context.projectId)

  return useMemo(() => {
    const supportedOperations = getActionMenuOperations(
      staticResourceTypeData?.supported_operations ?? [],
      resourceType
    )

    const operations = supportedOperations.map((op) => ({
      label: op.operation_human_readable ?? '',
      name: op.operation?.replaceAll('_', '-') ?? '',
    }))

    const baseActions: ResourceSummaryTableProps['actions'] = {
      actions: operations.length > 0 ? operations : undefined,
      accept: resourceType === 'user-team-invitations' ? true : undefined,
      reject: resourceType === 'user-team-invitations' ? true : undefined,
      remove: ['team-memberships', 'invitations'].includes(resourceType ?? '')
        ? true
        : undefined,
    }

    return hasPermissionContext
      ? gateResourceActions(
          baseActions,
          resourceType,
          isLoadingPermissions ? () => true : isUserAllowedTo
        )
      : baseActions
  }, [
    staticResourceTypeData,
    resourceType,
    hasPermissionContext,
    isLoadingPermissions,
    isUserAllowedTo,
  ])
}

export { gateResourceActions }
