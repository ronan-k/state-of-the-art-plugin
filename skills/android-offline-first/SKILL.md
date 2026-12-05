---
name: android-offline-first
description: Use when building or reviewing a native Android app (Kotlin, Jetpack Compose) that must keep working with poor or no network, such as a field, delivery or driver app: local database as the single source of truth, read and write strategies, sync with a backend, conflict resolution, WorkManager queues, and the Google Play target API requirement. Not for server-side schema changes (see database-migrations) nor for the visual design of screens (see anti-slop-ui).
---

Version 0.1 · Updated 2026-12-05 · Status: active · Next review: 2027-03-05

# Offline-first Android apps

## Definition and success test
An offline-first app performs all, or a critical subset, of its core features **without network**. It must:
- stay usable without a reliable connection;
- show local data **immediately**, never waiting for the first network call;
- fetch data in a battery- and data-aware way (for example on Wi-Fi or while charging when possible).
Minimum bar: **reads work offline**. Offline writes are a choice per data type (below).

## 1. Data layer shape
- Every repository that uses the network has **two data sources**: local (Room for structured data, DataStore for small preferences, files for media) and network.
- **The local source is the single source of truth.** Upper layers (domain, UI) read only from it and never call the network directly; the repository talks to the network and writes results into the local source.
- Keep **three models**: the network model (serialized DTO), the local entity (Room), and an external model for the rest of the app. Mappers convert between them. This isolates the UI from changes in the API or the schema.

## 2. Reads
- Expose reads as **observable streams** (`Flow`). The UI updates automatically when the local database changes, including after a sync.
- In the ViewModel, turn the flow into a `StateFlow` with `stateIn(…, WhileSubscribed(5_000), initial)`; in Compose, collect with `collectAsStateWithLifecycle()`.
- Model screen state as Loading / Content / Error (sealed interface). Use `catch` so a local read error shows an error state instead of crashing; note `catch` ends the flow, use `retry` to resume.
- Network read failures: retry with **exponential backoff** only for errors worth retrying (no connectivity), never for "unauthorized" until credentials are fixed; cap the retries. Or queue the read until connectivity returns.

## 3. Writes: pick a strategy per data type
| Strategy | How | Use for |
|---|---|---|
| **Online-only** | Write to the network, then to local on success; fail visibly otherwise | Actions that must be confirmed in real time (payments, claiming a job another user could take). Disable the button offline |
| **Queued** | Put the write in a persistent queue, drain it with backoff when online | Non-critical, non-urgent data: analytics, logs |
| **Lazy (local first)** | Write locally first, then queue the network write | **Critical user data that must never be lost**: delivery proofs, photos, signatures, status changes made in the field |
Writes are `suspend` functions, never blocking the UI thread.

## 4. Sync and conflicts
- **Pull-based**: fetch just before showing a screen. Simple, but stale or empty offline, heavy on data, poor for related data. Good for short offline periods.
- **Push-based**: load a baseline at first start, then the server signals what is stale and the app fetches only that. Works offline for long periods and suits relational data, but the backend must support it and conflicts need versioning.
- **Hybrid** per data type is normal (for example, push for the day's assignments, pull for a reference catalogue).
- **Conflicts need versioning**: record when each change was made and send that metadata; the server stays the final source of truth. The common default is **last write wins** by timestamp. Choose something stricter where two people can edit the same record (for example per-field merge or server rejection with a visible conflict).

## 5. WorkManager does the persistent work
- Use it as both the **queue drainer** and the **connectivity monitor**: unique work (`enqueueUniqueWork` with `KEEP`) so only one sync runs at a time, a `NetworkType.CONNECTED` constraint, expedited when allowed.
- In the worker, sync repositories in parallel; return `Result.retry()` on failure so WorkManager backs off exponentially, `Result.success()` otherwise.
- When order matters (several edits to the same delivery), keep the queue in Room and drain it **sequentially**, rather than relying on unique work alone.
- Push messages (FCM) can trigger a sync by enqueuing work.

## 6. Release requirement (Google Play)
Since **31 August 2026**, new apps and app updates on Google Play must **target Android 16 (API level 36)** or higher; existing apps must target at least API 35 to stay available to new users on newer devices. Raising the target means going through each version's behavior-change list (foreground service limits, exact alarms, background location and so on). Apps distributed outside Play (direct APK, managed devices) are not bound by this rule but still benefit from it.

## Success criterion
With the device in airplane mode: the app opens on the last data instantly, every critical action is recorded locally, and after reconnecting everything reaches the server exactly once, with conflicts resolved by the chosen rule. Test this flow on every release.

## Out of scope
- Server-side schema changes and deploy order: see `database-migrations`.
- Visual design of screens: see `anti-slop-ui`.
- End-to-end tests of web apps: see `e2e-testing` (Android UI tests: in the backlog).

