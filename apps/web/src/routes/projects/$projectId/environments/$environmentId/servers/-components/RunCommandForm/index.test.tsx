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

    expect(screen.getByLabelText('Command')).toBeInTheDocument()
    expect(screen.getByLabelText('Reason (optional)')).toBeInTheDocument()
    expect(
      screen.getByText(/Runs non-interactively as the devopness user/)
    ).toBeInTheDocument()
  })
})
