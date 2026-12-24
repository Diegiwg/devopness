import { useState } from 'react'
import type { SdkExceptions } from '@devopness/sdk-js'
import {
  Container,
  FormText,
  Input,
  Label,
  MultiStepForm,
  Select,
  type StepperDataProps,
  TextArea,
} from '@devopness/ui-react'
import { useNavigate } from '@tanstack/react-router'
import type { SubmitHandler } from 'react-hook-form'
import { Controller, FormProvider, useForm } from 'react-hook-form'
import {
  getMissingPermissionMessage,
  useUserPermissions,
} from 'src/hooks/useUserPermissions'
import { StatusBanner } from 'src/components/Banners/StatusBanner/StatusBanner'
import { useRunCommandServer } from 'src/services/hooks/server'
import { isDefined } from 'src/utils/typeGuards'

type RunCommandFormData = {
  command: string
  trigger_comment?: string
  run_as_user: { label: string; value: string } | null
}

type RunCommandFormProps = {
  serverId: number
  environmentId?: number | string
  projectId?: number | string
  resourceDetailsUrl: string
}

function RunCommandForm({
  serverId,
  environmentId,
  projectId,
  resourceDetailsUrl,
}: RunCommandFormProps) {
  const navigate = useNavigate()
  const { run, isMutating } = useRunCommandServer()
  const { isUserAllowedTo, isLoading: isLoadingPermissions } =
    useUserPermissions({ environmentId, projectId })
  const [error, setError] = useState<SdkExceptions.ErrorResponseData | null>(
    null
  )
  const formMethods = useForm<RunCommandFormData>({
    mode: 'onBlur',
    defaultValues: {
      command: '',
      trigger_comment: '',
      run_as_user: { label: 'Devopness User', value: 'devopness' },
    },
  })
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = formMethods

  const permission = 'server:run_command'
  // A direct URL reaches this form without passing through the submenu, so it
  // must reject users who cannot run the command before they can submit.
  const hasPermissionContext = isDefined(environmentId) || isDefined(projectId)
  const isPermissionMissing =
    hasPermissionContext &&
    !isLoadingPermissions &&
    !isUserAllowedTo(permission)
  const permissionError = isPermissionMissing
    ? getMissingPermissionMessage(permission)
    : undefined

  // A URL typed by hand must not expose a form the user cannot submit.
  if (isPermissionMissing) {
    return (
      <StatusBanner
        tone="error"
        icon="error"
        title="Permission required"
        description={permissionError}
        primaryAction={{
          label: 'Go back',
          onClick: () => navigate({ to: resourceDetailsUrl as never }),
        }}
      />
    )
  }

  const onSubmit: SubmitHandler<RunCommandFormData> = (data) => {
    setError(null)
    // The execution user is fixed by the route, so the selector is display-only.
    run(
      serverId,
      {
        command: data.command.trim(),
        run_as_user: data.run_as_user?.value ?? 'devopness',
        trigger_comment: data.trigger_comment?.trim() || undefined,
      },
      undefined,
      (apiError) => setError(apiError)
    )
  }

  const steppersData: StepperDataProps[] = [
    {
      label: 'Run command',
      validateFields: ['command'],
      component: (
        <>
          <FormText
            title="Run a command on this server"
            subTitle="The command runs non-interactively as the devopness user. Its output is saved in the action log."
          />

          <Label
            value="Command"
            helpValue={`Runs non-interactively as the devopness user. Use non-interactive flags; for interactive work, connect over SSH.`}
          />
          <TextArea
            key="command"
            placeholder="df -h"
            error={errors.command}
            {...register('command', {
              required: 'Enter a command to run',
              maxLength: {
                value: 10000,
                message: 'Use at most 10000 characters',
              },
              validate: (value) =>
                value.trim().length > 0 || 'Enter a command to run',
            })}
          />

          <Label
            value="Run as User"
            helpValue="Commands run as the Devopness OS user. Root mode is planned for a later milestone."
          />
          <Controller
            control={control}
            name="run_as_user"
            render={({ field, fieldState }) => (
              <Select
                options={[{ label: 'Devopness User', value: 'devopness' }]}
                placeholder="Select a user"
                error={fieldState.error}
                isReadOnly
                {...field}
              />
            )}
          />

          <Label
            value="Comment (Optional)"
            helpValue="Optional comment to explain why this command is being triggered."
          />
          <Input
            key="trigger_comment"
            type="text"
            placeholder="Checking disk space before the release"
            error={errors.trigger_comment}
            {...register('trigger_comment', {
              maxLength: { value: 255, message: 'Use at most 255 characters' },
            })}
          />
        </>
      ),
    },
  ]

  return (
    <Container shouldRemoveTopMargin>
      <FormProvider {...formMethods}>
        <MultiStepForm
          getValues={formMethods.getValues}
          trigger={formMethods.trigger}
          setError={formMethods.setError}
          errors={errors}
          clearErrors={formMethods.clearErrors}
          handleSubmit={handleSubmit}
          steppersData={steppersData}
          onSubmit={onSubmit}
          onCancel={() => navigate({ to: resourceDetailsUrl as never })}
          submitting={isMutating}
          disabledConfirm={isPermissionMissing || isLoadingPermissions}
          error={permissionError ? { message: permissionError } : error}
          confirmButton={{ value: 'Run command' }}
        />
      </FormProvider>
    </Container>
  )
}

export { RunCommandForm }
export type { RunCommandFormProps }
