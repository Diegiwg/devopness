import React from 'react'
import { Alert, Tooltip } from '@devopness/ui-react'
import { useLocation } from '@tanstack/react-router'
import NavigationLink from 'src/components/NavigationLink'
import {
  getOperationPermissionError,
  useUserPermissions,
} from 'src/hooks/useUserPermissions'
import { isDefined } from 'src/utils/typeGuards'

type NoLinkedCredentialInfoBannerProps = {
  providerCode?: string
  providerName?: string
  organizationSlug?: string
  projectId: number
  environmentId: number
  resourceType: 'application' | 'server' | 'network'
  shouldShow: boolean
}

function NoLinkedCredentialInfoBanner({
  providerCode,
  providerName,
  organizationSlug,
  projectId,
  environmentId,
  resourceType,
  shouldShow,
}: NoLinkedCredentialInfoBannerProps) {
  const { pathname } = useLocation()
  const returnTo = `${pathname}${window.location.search}`
  const { isLoading: isLoadingPermissions, isUserAllowedTo } =
    useUserPermissions({ projectId, environmentId })

  if (!shouldShow || !providerCode || !providerName || !organizationSlug) {
    return null
  }

  const isAllowed = (permission: string) =>
    isLoadingPermissions || isUserAllowedTo(permission)
  const createPermissionError = getOperationPermissionError(
    'credential',
    'create',
    isAllowed
  )
  const linkPermissionError = getOperationPermissionError(
    'credential',
    'update',
    isAllowed
  )

  const linkToAddCredential = `/@${organizationSlug}/credentials/add?provider=${providerCode}&returnTo=${encodeURIComponent(returnTo)}`
  const linkToLinkCredential = `/projects/${projectId}/environments/${environmentId}/credentials/link?returnTo=${encodeURIComponent(returnTo)}`

  const createAction = 'Create a new credential'
  const linkAction = 'link an existing one'

  return (
    <div
      style={{
        paddingTop: '0.5rem',
      }}
    >
      <Alert
        type="warning"
        noPadding
        canClose={false}
        alertDescription={
          <span
            style={{
              display: 'flex',
              flexWrap: 'wrap',
            }}
          >
            No {providerName} credential is linked to this environment.{' '}
            <Tooltip
              title={createPermissionError?.message ?? ''}
              enableTouch={isDefined(createPermissionError)}
              disableHoverListener={!createPermissionError}
            >
              {createPermissionError ? (
                <span
                  aria-disabled="true"
                  style={{ cursor: 'not-allowed' }}
                >
                  {createAction}
                </span>
              ) : (
                <NavigationLink to={linkToAddCredential}>
                  {createAction}
                </NavigationLink>
              )}
            </Tooltip>{' '}
            or{' '}
            <Tooltip
              title={linkPermissionError?.message ?? ''}
              enableTouch={isDefined(linkPermissionError)}
              disableHoverListener={!linkPermissionError}
            >
              {linkPermissionError ? (
                <span
                  aria-disabled="true"
                  style={{ cursor: 'not-allowed' }}
                >
                  {linkAction}
                </span>
              ) : (
                <NavigationLink to={linkToLinkCredential}>
                  {linkAction}
                </NavigationLink>
              )}
            </Tooltip>{' '}
            to continue.
          </span>
        }
      />
    </div>
  )
}

export default NoLinkedCredentialInfoBanner
