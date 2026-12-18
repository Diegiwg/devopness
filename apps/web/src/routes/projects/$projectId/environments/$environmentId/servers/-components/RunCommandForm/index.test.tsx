import '@testing-library/jest-dom'

import { render, screen } from 'tests-utils/custom-render'

import { RunCommandForm } from '.'

jest.mock('src/hooks/useUserPermissions', () => ({
  useUserPermissions: () => ({
    isUserAllowedTo: () => false,
    isLoading: false,
  }),
  getMissingPermissionMessage: () =>
    'You do not have the Server Run Command permission to run this operation.',
}))

describe('RunCommandForm', () => {
  it('shows the command field, the optional reason and the non-interactive hint', () => {
    render(
      <RunCommandForm
        serverId={3717}
        resourceDetailsUrl="/projects/1/environments/2/servers/3717"
      />
    )

    expect(screen.getByText('Command')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('df -h')).toBeInTheDocument()
    expect(screen.getByText('Run a command on this server')).toBeInTheDocument()
    expect(screen.getByText('Run as User')).toBeInTheDocument()
    expect(
      screen.getByLabelText(/Commands run as the Devopness OS user/)
    ).toBeInTheDocument()
    expect(screen.getByText('Comment (Optional)')).toBeInTheDocument()
    expect(
      screen.getByPlaceholderText('Checking disk space before the release')
    ).toBeInTheDocument()
    expect(
      screen.getByLabelText(/Runs non-interactively as the devopness user/)
    ).toBeInTheDocument()
  })

  it('disables submission and names the missing permission on direct access', () => {
    render(
      <RunCommandForm
        serverId={3717}
        environmentId={10676}
        resourceDetailsUrl="/projects/1/environments/2/servers/3717"
      />
    )

    expect(screen.getByText('Permission required')).toBeInTheDocument()
    expect(
      screen.getByText(
        'You do not have the Server Run Command permission to run this operation.'
      )
    ).toBeInTheDocument()
  })
})
