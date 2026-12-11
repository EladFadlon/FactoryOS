# Frontend overview

The dashboard in `frontend/` is a React + Vite + TypeScript app. Today it shows **mock data**: JSON files inside the project. No backend, no API keys, nothing to pay for.

This page explains how the code is organized, in simple English, with comparisons to Java and C++.

## Run it

```bash
cd frontend
npm install        # once
npm run dev        # http://localhost:5173
```

Or with Docker, from the project root: `docker compose up` (same URL).

| Command | What it does |
|---|---|
| `npm run dev` | Starts the dev server. Save a file and the browser updates by itself. |
| `npm run lint` | ESLint: finds likely mistakes and forbids `any`. |
| `npm run typecheck` | The TypeScript compiler, without producing files. Like compiling Java just to see the errors. |
| `npm test` | Runs the tests once (Vitest). |
| `npm run build` | Type-checks, then builds the final files into `dist/`. |

Add `?view=1` to any URL for view-only mode.

## Five React ideas, compared to Java / C++

1. **A component is a function that returns what to draw.** `function Panel(props)` returns JSX, which looks like HTML inside the code. Think of a Java class with only a `render()` method. Its parameters are called **props** and work like constructor arguments: the parent passes them in, and the component must not change them.
2. **State is a field that redraws the screen when it changes.** `const [selected, setSelected] = useState(null)` is like a private field plus a setter. You never assign to `selected` directly. You call `setSelected(...)`, and React calls the component function again with the new value.
3. **State is never modified in place.** You build a new object or array instead (`[...old, newItem]`). React compares the old and the new reference to know what to redraw. It is like treating every object as `final` / `const` and replacing it.
4. **A hook is a function whose name starts with `use`.** It gives a component access to state or shared data (`useState`, `useFactory()`). Hooks may only be called at the top of a component, never inside an `if` or a loop.
5. **Context is shared data without passing it through every level.** `FactoryProvider` holds the factory data, and any component below it calls `useFactory()` to read it. It is similar to dependency injection, or to a singleton that is scoped to a part of the screen.

Two smaller things you will meet:

- **TypeScript types** (`interface Station { ... }`) exist only at compile time, like C++ templates or Java generics after erasure. They describe the shape of plain objects; there are no classes behind them.
- **`Promise<T>`** is a value that arrives later, like `CompletableFuture<T>` in Java or `std::future<T>` in C++. `await` waits for it without blocking the page.

## Folder structure

```
frontend/
  index.html            the single HTML page; React draws inside <div id="root">
  vite.config.ts        dev server + test settings
  eslint.config.js      lint rules
  tsconfig.json         TypeScript settings (strict)
  Dockerfile            dev container (used by docker compose)
  src/
    main.tsx            program entry: like main() — starts React
    App.tsx             the route table: which screen for which URL
    types.ts            ALL data types = the future API contract
    theme.css           ALL colors, fonts and spacing (CSS variables)
    global.css          base styles for plain HTML elements
    navigation.ts       the list of screens shown in the sidebar
    mock/               mock data as JSON files
    api/                the ONLY place that loads data
    state/              loads the data once and shares it with all screens
    lib/                small pure helper functions (formatting, time)
    hooks/              small reusable hooks (view-only mode, reduced motion)
    components/
      layout/           sidebar, header, page frame
      ui/               small building blocks: Panel, Button, StatusBadge, Meter...
      charts/           chart pieces shared by several screens
    features/
      crisis/           the "Trigger crisis" button and its 3-per-10-minutes limit
      ask/              the "Ask the factory" chat
    screens/            one folder per screen
    test/setup.ts       test preparation (runs before every test file)
```

Tests sit next to the code they test and end in `.test.ts` or `.test.tsx`.

## How data flows

```
src/mock/*.json  ->  src/api/index.ts  ->  state/FactoryProvider  ->  useFactory()  ->  components
   (the data)        (returns Promises)     (loads once, keeps it)     (read it)         (draw it)
```

1. **`src/mock/*.json`** holds the data. Ids, prices and the 20,000 ₪ approval limit match `config/factory.yaml`.
2. **`src/api/index.ts`** has one function per kind of data: `getStations()`, `getOrders()`, `getDecisions()` and so on. Each returns a `Promise`, exactly as a real server call would. Components never import a JSON file themselves.
3. **`state/FactoryProvider.tsx`** calls all the `get...()` functions once when the app starts and keeps the results in memory.
4. **`state/factoryReducer.ts`** is the only code that changes that data. A reducer is a pure function: `(old state, what happened) -> new state`. Once the data is loaded, three things can happen: the clock ticks, a crisis is applied, an approval is answered.
5. **Components** call `useFactory()` to read the data and draw it.

Actions go the same way. For example the crisis button:

```
click  ->  useFactory().triggerCrisis(kind)  ->  api.triggerCrisis(kind)  ->  reducer merges the result  ->  screens redraw
```

In mock mode `api.triggerCrisis` returns a prepared change from `mock/crises.json` (for example: reflow-1 goes down, and two new decisions appear).

## What each screen does

Every screen is a folder in `src/screens/` with one `...Screen.tsx` file and a few small helper components.

| Screen | URL | Main file | What it shows |
|---|---|---|---|
| Control room | `/` | `ControlRoom/ControlRoomScreen.tsx` | The SMT line as a live drawing, a warning strip when the line stops, details of one station, the latest decisions |
| Orders | `/orders` | `Orders/OrdersScreen.tsx` | A table of open orders: product, quantity, progress, due day, status, value |
| Warehouse | `/warehouse` | `Warehouse/WarehouseScreen.tsx` | Stock per material against its reorder point, and purchases on their way |
| Decision feed | `/decisions` | `DecisionFeed/DecisionFeedScreen.tsx` | Every agent decision with its reason, with a filter per agent |
| Approvals | `/approvals` | `Approvals/ApprovalsScreen.tsx` | Purchases above 20,000 ₪ with Approve / Reject (hidden in view-only mode) |
| KPIs | `/kpis` | `Kpis/KpisScreen.tsx` | On-time delivery, profit, scrap rate, each compared with the baseline, and two profit charts |

Parts that appear on every screen:

- **`components/layout/AppLayout.tsx`** — the frame: sidebar on the left, header on top, the current screen in the middle.
- **`components/layout/Header.tsx`** — factory clock, headline KPIs, the View-only badge and the crisis button.
- **`features/crisis/`** — `CrisisButton.tsx` opens the menu; `crisisLimit.ts` holds the rule "at most 3 crises in 10 minutes" as pure functions.
- **`features/ask/`** — the chat in the bottom-right corner. It is a demo: `api.askFactory()` returns prepared answers from `mock/chatAnswers.json`.

### The Control room drawing

The line is one SVG picture built from small components:

- `lineLayout.ts` — WHERE things are drawn: positions of the 7 stations and the paths of the conveyors. Only numbers, no logic.
- `lineStatus.ts` — pure rules computed from the stations: is a route running, is the line stopped, which station is the bottleneck.
- `LineSchematic.tsx` — puts the layers together in order: board, conveyors, moving boards, stations.
- `StationChip.tsx` — one station, colored by its state. Clicking it selects it for the `StationInspector`.

## Styling: why CSS Modules

Each component has a `Something.module.css` file next to it. A class written there (`.panel`) is only visible to the component that imports it, so two components can both use the name `.title` without a clash.

I chose CSS Modules over Tailwind because it is plain CSS: there is no extra vocabulary of utility classes to learn on top of React and TypeScript, and the HTML stays short and readable.

The look is controlled from one place, **`src/theme.css`**. It defines variables such as `--color-accent` or `--space-4`. Components never write a color or a size directly; they write `color: var(--color-accent)`. To change the look of the whole dashboard, edit `theme.css` only.

## How to add a new screen

Example: a "Suppliers" screen.

1. **Types** — if the screen needs new data, describe it in `src/types.ts`.
2. **Mock data** — add `src/mock/suppliers.json`.
3. **API** — add `export function getSuppliers(): Promise<Supplier[]>` to `src/api/index.ts`.
4. **State** — add `suppliers` to `FactoryData` in `state/factoryReducer.ts`, and load it in `loadFactoryData()` in `state/FactoryProvider.tsx`.
5. **Screen** — create `src/screens/Suppliers/SuppliersScreen.tsx`. Read the data with `useFactory()` and reuse `ScreenHeader`, `Panel` and the shared table styles.
6. **Route** — add `<Route path="/suppliers" element={<SuppliersScreen />} />` in `src/App.tsx`.
7. **Sidebar** — add one line to `NAV_ITEMS` in `src/navigation.ts`.
8. **Test** — add a test to `src/App.test.tsx` that opens the screen and checks one important thing.

Run `npm run lint && npm run typecheck && npm test` before committing.

## How the mock will be replaced by the backend

Only `src/api/index.ts` changes. The function names, parameters and return types stay the same, so no component and no screen needs to change.

Today:

```ts
export function getStations(): Promise<Station[]> {
  return respond(stationsJson as Station[]);
}
```

Later:

```ts
export async function getStations(): Promise<Station[]> {
  const response = await fetch(`${API_URL}/stations`);
  return response.json();
}
```

What to keep in mind when you do it:

- **`src/types.ts` is the contract.** The backend must send JSON in exactly these shapes, with the same field names. If you want a different shape, change `types.ts` first and let the compiler show you every place that is affected.
- **Actions become POST requests.** `triggerCrisis` and `answerApproval` already return the server's answer, so the reducer does not change.
- **Live updates** (the WebSocket event stream of Phase 2) are not built yet. The natural place is `FactoryProvider`: receive an event, dispatch an action to the reducer.
- **The crisis limit** in `features/crisis/crisisLimit.ts` only protects the demo in the browser. A real limit must also exist on the server.
- **The chat** only needs a new body for `api.askFactory()`.
- After the switch, delete `src/mock/`. The api tests in `src/api/index.test.ts` test the mock, so they go too or get rewritten against a test server.

## Tests

| File | What it checks |
|---|---|
| `api/index.test.ts` | The mock data is complete and consistent with `config/factory.yaml` |
| `features/crisis/crisisLimit.test.ts` | The 3-per-10-minutes rule |
| `state/factoryReducer.test.ts` | Clock ticks and crisis effects change the data correctly |
| `screens/ControlRoom/lineStatus.test.ts` | Running / reduced / stopped, and the bottleneck |
| `screens/Kpis/profitPoints.test.ts` | Running totals and percent changes |
| `App.test.tsx` | The whole app in a fake browser: every screen, crises, view-only mode, the chat |
