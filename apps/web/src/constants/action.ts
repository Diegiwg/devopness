import type { SdkModels } from '@devopness/sdk-js'
import type { IconType } from 'src/helpers/iconLoader'
import type { Color } from 'src/helpers/theme'
import type { ResourceTypePlural } from 'src/constants/resourceTypes'
import type { Operation } from 'src/hooks/useUserPermissions'
import type { TypeGuardReadonlyArray } from 'src/utils/typeGuards'

const actionStatusToIcon = {
  failed: 'error',
  queued: 'snooze',
  pending: 'lens',
  skipped: 'skip',
  waiting: 'pending',
  completed: 'success',
  'in-progress': 'loading',
} as const satisfies Record<`${SdkModels.ActionStatus}`, IconType>

const actionStatusToColor = {
  failed: 'red.500',
  queued: 'blue.600',
  pending: 'amber.500',
  skipped: 'gray.600',
  waiting: 'amber.500',
  completed: 'green.600',
  'in-progress': 'blue.600',
} as const satisfies Record<`${SdkModels.ActionStatus}`, Color>

/**
 * List of operations that should not be included in ACTIONS dropdown menu
 */
const IGNORED_OPERATIONS_ACTIONS_MENU = [
  'custom',
  'deploy',
  'delete',
  'provision',
  'check_provisioned',
  'connect',
] satisfies Operation[] as unknown as TypeGuardReadonlyArray<Operation>

/**
 * Operation rendered as the resource's own button. Deploy is the default;
 * a resource type can select another operation or opt out with null.
 */
const PRIMARY_ACTION_BY_RESOURCE_TYPE: {
  [K in ResourceTypePlural]?: Operation | null
} = {
  networks: 'get_status',
  servers: 'run_command',
}

function getPrimaryAction(
  resourceTypePlural: string | undefined
): Operation | undefined {
  if (!resourceTypePlural) return undefined
  const configured = (
    PRIMARY_ACTION_BY_RESOURCE_TYPE as Record<
      string,
      Operation | null | undefined
    >
  )[resourceTypePlural]
  if (configured !== undefined) return configured ?? undefined

  return 'deploy'
}

function getActionMenuOperations<T extends { operation?: string | null }>(
  supportedOperations: T[],
  resourceTypePlural: string | undefined,
  { excludePrimary = false }: { excludePrimary?: boolean } = {}
): T[] {
  const primaryAction = excludePrimary
    ? getPrimaryAction(resourceTypePlural)
    : undefined

  return supportedOperations.filter(({ operation }) => {
    if (!operation || operation === primaryAction) return false

    return !(
      IGNORED_OPERATIONS_ACTIONS_MENU.includes(operation as Operation) &&
      operation !== 'deploy'
    )
  })
}

export {
  actionStatusToIcon,
  actionStatusToColor,
  IGNORED_OPERATIONS_ACTIONS_MENU,
  getPrimaryAction,
  getActionMenuOperations,
}
