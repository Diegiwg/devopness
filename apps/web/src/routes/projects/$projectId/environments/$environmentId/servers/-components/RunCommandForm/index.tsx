import { useState } from 'react'
import type { SdkExceptions } from '@devopness/sdk-js'
import {
  Container,
  FormText,
  Input,
  Label,
  MultiStepForm,
  Radio,
  type StepperDataProps,
  TextArea,
  Tooltip,
} from '@devopness/ui-react'
import { useNavigate } from '@tanstack/react-router'
import type { SubmitHandler } from 'react-hook-form'
import { Controller, FormProvider, useForm } from 'react-hook-form'
import { useRunCommandServer } from 'src/services/hooks/server'

type RunCommandFormData = {
  command: string
  trigger_comment?: string
  run_as_user: 'devopness' | 'root'
}

type RunCommandFormProps = {
  serverId: number
  resourceDetailsUrl: string
}

function RunCommandForm({ serverId, resourceDetailsUrl }: RunCommandFormProps) {
  const navigate = useNavigate()
  const { run, isMutating } = useRunCommandServer()
  const [error, setError] = useState<SdkExceptions.ErrorResponseData | null>(
    null
  )
  const formMethods = useForm<RunCommandFormData>({
    mode: 'onBlur',
    defaultValues: {
      command: '',
      trigger_comment: '',
      run_as_user: 'devopness',
    },
  })
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = formMethods

  const onSubmit: SubmitHandler<RunCommandFormData> = (data) => {
    setError(null)
    // The execution user is fixed by the route, so the radio is display-only.
    run(
      serverId,
      {
        command: data.command.trim(),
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

          <Controller
            control={control}
            name="run_as_user"
            render={({ field }) => (
              <Tooltip title="Commands run as the Devopness OS user. Root mode is planned for a later milestone.">
                <div>
                  <Radio.Root
                    label="Run as User"
                    name={field.name}
                    value={field.value}
                    onChange={field.onChange}
                  >
                    <Radio.Item
                      label="Devopness User"
                      value="devopness"
                    />
                  </Radio.Root>
                </div>
              </Tooltip>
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
          error={error}
          confirmButton={{ value: 'Run command' }}
        />
      </FormProvider>
    </Container>
  )
}

export { RunCommandForm }
export type { RunCommandFormProps }
