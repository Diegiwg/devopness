import { createFileRoute, useParams } from '@tanstack/react-router'
import { FormLoading } from '@devopness/ui-react'
import { parseParams } from 'src/constants/params'
import { useAuth } from 'src/services/clerk/auth'

import { RunCommandForm } from '../../-components/RunCommandForm'

function RunCommandRoute() {
  const { isLoaded } = useAuth()
  const { projectId, environmentId, serverId } = useParams({
    from: '/projects/$projectId/environments/$environmentId/servers/$serverId/run-command/',
  })

  if (!isLoaded) return <FormLoading />

  const resourceDetailsUrl = `/projects/${projectId}/environments/${environmentId}/servers/${serverId}`

  return (
    <RunCommandForm
      serverId={Number(serverId)}
      resourceDetailsUrl={resourceDetailsUrl}
    />
  )
}

export const Route = createFileRoute(
  '/projects/$projectId/environments/$environmentId/servers/$serverId/run-command/'
)({
  component: RunCommandRoute,
  head: () => ({
    meta: [{ title: 'Run Command - Devopness' }],
  }),
  params: { parse: parseParams },
})
