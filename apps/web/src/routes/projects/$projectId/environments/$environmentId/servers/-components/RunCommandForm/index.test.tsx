import '@testing-library/jest-dom'

import { render, screen } from 'tests-utils/custom-render'

import { RunCommandForm } from '.'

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
    expect(screen.getByText('Devopness')).toBeInTheDocument()
    expect(
      screen.getByText('Root User (planned — not available yet)')
    ).toBeInTheDocument()
    expect(screen.getByText('Comment (Optional)')).toBeInTheDocument()
    expect(
      screen.getByPlaceholderText('Checking disk space before the release')
    ).toBeInTheDocument()
    expect(
      screen.getByLabelText(/Runs non-interactively as the devopness user/)
    ).toBeInTheDocument()
  })
})
