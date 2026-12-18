import '@testing-library/jest-dom'

import { render, screen } from 'tests-utils/custom-render'

import { ProgressViewerHeader } from '.'

jest.mock('src/hooks/useUserPermissions', () => ({
  useUserPermissions: () => ({
    isUserAllowedTo: () => false,
    isLoading: false,
  }),
  getMissingPermissionMessage: (permission: string) =>
    `Requires ${permission}.`,
}))

const action = {
  id: 1,
  type: 'run_command',
  type_human_readable: 'Run Command',
  status: 'failed',
  environment: { id: 10676 },
  resource: { type: 'server', data: { name: 'my-server' } },
  action_data: { run_command: { command: 'id -un' } },
  summary: { targets: { completed: 0, failed: 1 } },
}

describe('ProgressViewerHeader', () => {
  it('renders action data that has no commit information', () => {
    expect(() =>
      render(
        <ProgressViewerHeader
          action={action as never}
          isLoading={false}
        />
      )
    ).not.toThrow()
  })

  it('disables retry when the caller lacks the action operation permission', () => {
    render(
      <ProgressViewerHeader
        action={action as never}
        isLoading={false}
      />
    )

    expect(screen.getByText('Requires server:run_command.')).toBeInTheDocument()
    expect(screen.getByText('Retry').closest('button')).toBeDisabled()
  })
})
