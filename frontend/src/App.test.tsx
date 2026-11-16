import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from './App';
import { CRISIS_LIMIT } from './features/crisis/crisisLimit';

/** Renders the whole app at a URL and waits until the mock data has loaded. */
async function renderApp(url = '/') {
  render(
    <MemoryRouter initialEntries={[url]}>
      <AppRoutes />
    </MemoryRouter>,
  );
  await screen.findByRole('heading', { name: 'Control room' });
  return userEvent.setup();
}

async function triggerCrisis(user: ReturnType<typeof userEvent.setup>, optionName: RegExp) {
  await user.click(screen.getByRole('button', { name: 'Trigger crisis' }));
  await user.click(screen.getByRole('menuitem', { name: optionName }));
}

describe('Control room', () => {
  it('shows the 7 stations with their state, utilization and queue', async () => {
    await renderApp();

    const line = screen.getByRole('group', { name: 'SMT line' });
    expect(within(line).getAllByRole('button')).toHaveLength(7);
    expect(
      within(line).getByRole('button', { name: 'pnp-1, Pick & place: Working, 94% utilization, 6 boards in queue' }),
    ).toBeInTheDocument();
  });

  it('inspects the bottleneck first, and another station after a click', async () => {
    const user = await renderApp();
    expect(screen.getByRole('heading', { name: 'pnp-1' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^reflow-1/ }));

    expect(screen.getByRole('heading', { name: 'reflow-1' })).toBeInTheDocument();
    expect(screen.getByText('180 min')).toBeInTheDocument();
  });
});

describe('crisis button', () => {
  it('oven failure: reflow-1 goes down, the line stops and Maintenance reacts', async () => {
    const user = await renderApp();

    await triggerCrisis(user, /Oven failure/);

    expect(await screen.findByRole('button', { name: /^reflow-1, Reflow oven: Down/ })).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Line stopped. reflow-1 is down');
    expect(screen.getByText(/reflow-1 stopped with a heater fault/)).toBeInTheDocument();
  });

  it(`refuses a crisis after ${CRISIS_LIMIT} in 10 minutes, with a friendly message`, async () => {
    const user = await renderApp();
    for (let count = 0; count < CRISIS_LIMIT; count += 1) {
      await triggerCrisis(user, /Rush order/);
      await screen.findByText(/Rush order triggered/);
    }

    await user.click(screen.getByRole('button', { name: 'Trigger crisis' }));

    expect(screen.getByText(/the factory needs a moment to recover/)).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /Rush order/ })).toBeDisabled();
  });
});

describe('view-only mode', () => {
  it('shows no badge on a normal URL', async () => {
    await renderApp('/');

    expect(screen.queryByText('View-only')).not.toBeInTheDocument();
  });

  it('with ?view=1: shows the badge, keeps the crisis button and keeps the mode in the links', async () => {
    await renderApp('/?view=1');

    expect(screen.getByText('View-only')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Trigger crisis' })).toBeEnabled();
    expect(screen.getByRole('link', { name: 'Orders' })).toHaveAttribute('href', '/orders?view=1');
  });
});
