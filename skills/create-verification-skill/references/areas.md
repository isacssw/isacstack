# Areas in a monorepo

One verify skill per launchable app. Inside it, one folder per area Isac owns. The app level launches, checks, seeds the base data, logs in and cleans up. An area adds its own records, a readiness check and its feature map and journeys. Below, `control-<app>` is short for `node .agents/skills/verify-<app>/control-<app>.mjs`, run from the repo root.

## `areas/<area>/area.mjs`

```js
// What the area owns. Drives routing: `control-<app> areas --changed origin/main`.
export const owns = {
  paths: ['apps/web/src/b2b/billing/**', 'services/api/src/billing/**'],
  routes: ['/settings/billing'],
  api: ['/api/v1/billing'],
};

// Roles its journeys log in as. Each needs an account in the base seed.
export const roles = ['billing-admin'];

// Records this area needs, on top of the base seed. Runs at `launch --areas billing`
// or `seed --areas billing`. Running it twice changes nothing. Prefer the app's own
// API (as a real user) or the repo's seed tooling over raw SQL.
export async function seed({ as, tag, run }) {
  const { api } = await as('billing-admin');
  await api.post('/api/v1/billing/invoices', { data: { label: `${tag} invoice`, balance: 2000 } });
}

// Is this area drivable? Not ready makes only this area's journeys INCONCLUSIVE.
export async function ready({ as, tag }) {
  const { api } = await as('billing-admin');
  const list = await (await api.get('/api/v1/billing/invoices')).json();
  const inv = list.find((i) => i.label === `${tag} invoice`);
  return inv ? { ok: true, detail: `invoice ${inv.id}` } : { ok: false, detail: `no invoice tagged ${tag}` };
}
```

`tag` is `vr-<run-id>`. Name what you create with it, so a run can find its own records, and so it never touches anyone else's when `sharedData` is on.

## Journeys

A UI journey logged in as a role. Its main `page` opens logged in and records `video.webm`:

```js
export const role = 'billing-admin';
export default async ({ page, assert, shot, tag }) => {
  await page.goto('/settings/billing');
  await assert.visible(page.getByText(`${tag} invoice: balance 1500`), 'refund shows on the invoice');
  await shot('invoice');
};
```

An HTTP journey for a backend change. No browser. Every request goes to `http.ndjson`:

```js
export const kind = 'http';
export default async ({ as, assert, eventually, tag }) => {
  const { api } = await as('billing-admin');
  const inv = (await (await api.get('/api/v1/billing/invoices')).json()).find((i) => i.label === `${tag} invoice`);
  const res = await api.post('/api/v1/billing/refunds', { data: { invoiceId: inv.id, amount: 500 } });
  assert.equal(res.status(), 201, 'refund accepted');
  // Side effect, read back. For async work, poll the end state instead of sleeping.
  const after = await eventually(async () => {
    const cur = await (await api.get(`/api/v1/billing/invoices/${inv.id}`)).json();
    return cur.balance !== 2000 && cur;
  });
  if (!after) assert.inconclusive('balance never changed', 'refund job did not finish in 30s');
  else assert.equal(after.balance, 1500, 'balance reflects the refund');
};
```

A journey with two users (an admin invites, a member accepts) calls `as('<other role>')` for each extra user. Each gets its own page and video under `video-<role>/`.

## Routing a task to areas

1. Map the task's changed paths with `control-<app> areas --changed <base>`, or, before code exists, the route or endpoint the task names against each area's `routes` and `api`.
2. Several areas matched (a shared component, a shared endpoint): launch with all of them and drive each one's affected journeys.
3. A path no area owns: the shared launch and doctor still work. Write a one-off journey in the run folder and say "no area map for <path>" under "not checked". Add an area only if Isac will be back there.
4. In each matched area, read `features/README.md` and the feature files the change touches. Drive every entry point the change can affect, UI and API. One convenient entry point is not proof when the map lists others.

## `areas/<area>/features/README.md`

The same shape as [`feature-map-example/README.md`](feature-map-example/README.md), scoped to the area: the area's baseline preconditions (roles, seeded records, `ready` detail), driving conventions, and an index of its feature files. Feature files keep the four H2s. Under `How to get to it (user POV)`, list UI entry points and API entry points (method and path) separately.
