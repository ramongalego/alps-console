# Notes

## Running it

    npm install
    npm run dev
    npm test

MSW is pinned to 2.x because version 3 removed APIs the provided handlers use. Even on 2.x, `src/mocks/handlers.ts` has 5 type errors (the `gqlError` helper returns a response type the resolvers don't accept). I left the mock files as they were, so `npm run build` fails at the type check. Dev and tests work.

## Race conditions

Each query and variables combination has its own cache entry, and a hook only reads the entry for its current variables. A late response still lands, but in its own entry, which nothing on screen is reading. When the same entry is fetched again (refetch or invalidation), the older request is aborted, and aborted requests never write. This all lives in `data/cache.ts` and `useQuery`, not in components. The test covers this case.

## Tenant scoping

`tenantId` lives in `TenantContext`. `useTenantQuery` and `useTenantMutation` add it to the variables of every request, after the call site's own, so it can't be overridden or forgotten. They do the same for `refetch` and `mutateData`. A lint rule stops code outside `src/tenant` from importing the raw hooks.

I used context rather than module scope so the tenant a component renders with is always the one it sends, and a change re-renders.

Having `tenantId` in the cache key keeps tenants in separate entries, but the old entries are still there. On a switch I clear the cache and abort everything in flight. Everything below the switcher is keyed by tenant, so it remounts and drops the selection, page, search and any previous data a hook was holding. No data from the old tenant shows after a switch.

## Loading and partial data

While new variables load, a hook keeps showing the previous data, so the list doesn't flicker as you type. Errors only show with the data they came with, never next to older data. The remount above stops this from leaking across tenants.

A response with both data and errors keeps both. The poison device shows all its fields, "Unavailable" for the null IMSI and policy, and the two errors in a warning above them. Dropping the data would hide everything that did load. A response with errors never counts as fresh, so it's fetched again the next time it's needed.

## Cache TTL

30 seconds. Going back to a page, filter or device you just saw is instant, and changes from other operators still show up quickly. Our own changes don't wait for it, because a successful action invalidates what it touched.

## Optimistic lock

The list and the detail read from the same module-level cache, so the optimistic update patches the cache. `updateQueryData` changes the device's state in its detail entry and in every cached list page that has it. On failure it puts the previous state back the same way (only the state, not a snapshot of the whole entry) and shows the error.

The mutation uses `throwError: true` so the caller knows it failed and can roll back. It still fills `errors`, so the panel can show the message. Mutations don't throw by default because most callers only want to show errors, and an error nobody catches becomes an unhandled rejection.

What I rejected:
- An override layer on top of the queries. It's a second source of truth that every reader has to merge.
- Lifting the mutation to a common parent. It couples the list and detail, and still can't reach cached pages that aren't on screen.

## Invalidation

Cache entries carry a `queryKey` naming what they hold: `devices` for list pages, `device-detail:<id>` and `device-history:<id>`. `invalidateQueries` refetches matching entries that are on screen and marks the rest stale.
- After a successful lock I refresh that device's detail and history, but not the list, since its row is already right.
- After a failure I refresh the detail and the list, since the error means our view of that device was out of date.

To invalidate by entity rather than by query, the cache would need to know which entries contain a given device. An index from device id to cache keys, filled in as responses arrive, would let me refresh only the list pages that contain `dev-0042`. Right now `updateQueryData` scans every list entry to find it.

## Left undone

- The saving state lives in the detail panel. If you leave a device mid-save and come back, its buttons are enabled again. A small store of saving device ids would fix it.
- A detail refresh that lands during a save can briefly show the old state.
- `assignAction: false` isn't treated as a failure, only errors are.
- A digits-only search goes to `imei` and anything else to `serialNumber`. The API combines the two with AND, so searching both at once needs backend support.
- Errors are kept as strings, so the field path the server sends is lost.
- Requests nobody needs anymore aren't aborted. Hooks share them, so that would need reference counting.
- Skipped on purpose: normalised storage, garbage collection, subscriptions, refetch on focus, retry with backoff and Suspense.

Next I'd add the saving-device store and the entity index, and keep each error's field path so it can show next to its field.
