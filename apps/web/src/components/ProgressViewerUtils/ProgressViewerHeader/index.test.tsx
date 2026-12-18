import '@testing-library/jest-dom'

import { render } from 'tests-utils/custom-render'

import { ProgressViewerHeader } from '.'

describe('ProgressViewerHeader', () => {
  it('renders action data that has no commit information', () => {
    const action = {
      id: 1,
      type: 'run_command',
      type_human_readable: 'Run Command',
      status: 'completed',
      resource: { type: 'server', data: { name: 'my-server' } },
      action_data: { run_command: { command: 'id -un' } },
      summary: { targets: { completed: 1, failed: 0 } },
    }

    expect(() =>
      render(
        <ProgressViewerHeader
          action={action as never}
          isLoading={false}
        />
      )
    ).not.toThrow()
  })
})
