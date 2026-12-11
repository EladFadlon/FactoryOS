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

describe('Orders screen', () => {
  it('lists the open orders, most urgent first, with status and value', async () => {
    const user = await renderApp();
    await user.click(screen.getByRole('link', { name: 'Orders' }));

    const rows = within(screen.getByRole('table', { name: 'Open orders' })).getAllByRole('row');
    // rows[0] is the header row; ORD-17 is due first.
    expect(rows[1]).toHaveTextContent('ORD-17');
    expect(rows[1]).toHaveTextContent('Dev board');
    expect(rows[1]).toHaveTextContent('Late');
    expect(rows[1]).toHaveTextContent('7,200 ₪');
  });

  it('shows the new order after a rush order crisis', async () => {
    const user = await renderApp();
    await user.click(screen.getByRole('link', { name: 'Orders' }));
    expect(screen.queryByText('ORD-31')).not.toBeInTheDocument();

    await triggerCrisis(user, /Rush order/);

    expect(await screen.findByText('ORD-31')).toBeInTheDocument();
    expect(screen.getByText('24,000 ₪')).toBeInTheDocument();
  });
});

describe('Warehouse screen', () => {
  it('marks a material as low when its free stock is below the reorder point', async () => {
    const user = await renderApp();
    await user.click(screen.getByRole('link', { name: 'Warehouse' }));

    const stockTable = screen.getByRole('table', { name: 'Stock' });
    // mcu: 290 on hand - 290 reserved = 0 free, below the reorder point of 100.
    const mcuRow = within(stockTable).getByRole('row', { name: /Microcontroller/ });
    expect(mcuRow).toHaveTextContent('Low');
    expect(within(stockTable).getByRole('row', { name: /Sensor chip/ })).toHaveTextContent('OK');
  });

  it('after a chip shortage: the cheap delivery shrinks and a big purchase waits for approval', async () => {
    const user = await renderApp();
    await user.click(screen.getByRole('link', { name: 'Warehouse' }));

    await triggerCrisis(user, /Chip shortage/);

    const newPurchase = await screen.findByRole('row', { name: /PO-206/ });
    expect(newPurchase).toHaveTextContent('22,000 ₪');
    expect(newPurchase).toHaveTextContent('Awaiting approval');
    expect(screen.getByRole('row', { name: /PO-204/ })).toHaveTextContent('150');
  });
});

describe('Decision feed', () => {
  it('shows every decision with its reason, and filters by agent', async () => {
    const user = await renderApp();
    await user.click(screen.getByRole('link', { name: 'Decision feed' }));

    const feed = screen.getByRole('list');
    expect(within(feed).getAllByRole('listitem')).toHaveLength(13);
    expect(within(feed).getByText(/every degree adds about 1% AOI defects/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^Supervisor/ }));

    const shown = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(shown).toHaveLength(2);
    for (const item of shown) {
      expect(item).toHaveTextContent('Supervisor');
    }
    expect(screen.getByRole('button', { name: /^Supervisor/ })).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('Approvals screen', () => {
  it('approving a purchase removes it from the waiting list and puts it in transit', async () => {
    const user = await renderApp();
    await user.click(screen.getByRole('link', { name: /Approvals/ }));
    const card = screen.getByRole('article', { name: 'Purchase PO-205' });
    expect(card).toHaveTextContent('21,600 ₪');
    expect(card).toHaveTextContent('1,600 ₪ above the limit');

    await user.click(within(card).getByRole('button', { name: 'Approve' }));

    expect(await screen.findByText('Nothing is waiting for you', { exact: false })).toBeInTheDocument();
    expect(screen.getByText('Approved')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Warehouse' }));
    expect(screen.getByRole('row', { name: /PO-205/ })).toHaveTextContent('In transit');
  });

  it('rejecting a purchase removes it from the Warehouse list', async () => {
    const user = await renderApp();
    await user.click(screen.getByRole('link', { name: /Approvals/ }));

    await user.click(screen.getByRole('button', { name: 'Reject' }));

    expect(await screen.findByText('Rejected')).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Warehouse' }));
    expect(screen.queryByRole('row', { name: /PO-205/ })).not.toBeInTheDocument();
  });

  it('counts the waiting purchases next to the sidebar link', async () => {
    const user = await renderApp();
    expect(screen.getByRole('link', { name: /Approvals/ })).toHaveTextContent('1');

    await triggerCrisis(user, /Chip shortage/);

    expect(await screen.findByRole('link', { name: /Approvals.*2 waiting/ })).toBeInTheDocument();
  });
});

describe('KPIs screen', () => {
  it('shows the headline numbers with their change against the baseline', async () => {
    const user = await renderApp();
    await user.click(screen.getByRole('link', { name: 'KPIs' }));

    const cards = screen.getByLabelText('Headline numbers');
    expect(within(cards).getByText('Profit since Day 1').parentElement).toHaveTextContent('22,480 ₪');
    expect(within(cards).getByText('Profit since Day 1').parentElement).toHaveTextContent('+8%');
    expect(within(cards).getByText('Scrap rate').parentElement).toHaveTextContent('−20%');
    expect(screen.getByText(/same seeded run with simple rule-based policies/)).toBeInTheDocument();
    // The numbers behind the charts are also available as a table.
    expect(screen.getByRole('table', { name: /Profit per day/ })).toHaveTextContent('Day 4 (so far)');
  });
});

describe('Ask the factory', () => {
  it('is labeled as a demo and answers an example question', async () => {
    const user = await renderApp();
    await user.click(screen.getByRole('button', { name: 'Ask the factory' }));
    const chat = screen.getByRole('region', { name: 'Ask the factory' });
    expect(within(chat).getByText(/Demo placeholder/)).toBeInTheDocument();

    await user.click(within(chat).getByRole('button', { name: 'Why is order 17 late?' }));

    expect(await within(chat).findByText(/was 24 MCU chips short/)).toBeInTheDocument();
  });

  it('says so politely when it cannot answer a typed question', async () => {
    const user = await renderApp();
    await user.click(screen.getByRole('button', { name: 'Ask the factory' }));

    await user.type(screen.getByRole('textbox', { name: 'Your question' }), 'What is the weather?{Enter}');

    expect(await screen.findByText(/I can only answer the example questions/)).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Your question' })).toHaveValue('');
  });
});

describe('view-only mode', () => {
  it('hides Approve and Reject, but still shows the request', async () => {
    const user = await renderApp('/?view=1');
    await user.click(screen.getByRole('link', { name: /Approvals/ }));

    expect(screen.getByRole('article', { name: 'Purchase PO-205' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Approve' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Reject' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Trigger crisis' })).toBeEnabled();
  });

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
