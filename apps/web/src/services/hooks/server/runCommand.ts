import devopnessApi, { BASE_URL } from 'src/services/devopness/api'
import { useHandleApiMutate } from 'src/services/hooks/handleApiMutate'

type apiMutateParameters = Parameters<
  ReturnType<typeof useHandleApiMutate>['apiMutate']
>

type RunCommandPayload = {
  command: string
  trigger_comment?: string
}

/**
 * The generated SDK does not expose this endpoint yet, so the hook calls it
 * directly while still going through the shared mutation handling.
 */
function useRunCommandServer() {
  const { apiMutate, isMutating } = useHandleApiMutate()

  const run = (
    serverId: number,
    payload: RunCommandPayload,
    callbackSuccess?: apiMutateParameters[1],
    callbackError?: apiMutateParameters[2]
  ) => {
    apiMutate(
      async () => {
        const response = await fetch(
          `${BASE_URL}/servers/${serverId}/run-command`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              // Mirror the SDK's auth choice so API-token sessions work here too.
              Authorization: `Bearer ${devopnessApi.apiToken ?? devopnessApi.accessToken}`,
            },
            body: JSON.stringify(payload),
          }
        )

        if (!response.ok) {
          const body = await response.json().catch(() => ({}))
          throw {
            status: response.status,
            message: body.message ?? 'Could not run the command',
            ...body,
          }
        }

        return {
          status: response.status,
          actionId: Number(response.headers.get('X-Devopness-Action-Id')),
        }
      },
      callbackSuccess,
      callbackError
    )
  }

  return { run, isMutating }
}

export { useRunCommandServer }
export type { RunCommandPayload }
