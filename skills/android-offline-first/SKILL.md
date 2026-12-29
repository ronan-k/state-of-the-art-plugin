---
name: android-offline-first
description: "Use when building or reviewing a native Android app (Kotlin, Jetpack Compose) that must keep working with poor or no network, such as a field, delivery or driver app: local database as the single source of truth, read and write strategies, sync with a backend, conflict resolution, WorkManager queues, the current library and tooling choices an agent gets wrong from memory (Room 3, the Android CLI), and the Google Play release requirements. Not for server-side schema changes (see database-migrations). The visual design of native screens and Android UI test authoring are not covered by this library."
---

Version 0.2 · Updated 2026-12-08 · Status: active · Next review: 2027-03-08

# Offline-first Android apps

## Definition and success test
An offline-first app performs all, or a critical subset, of its core features **without network**. It must:
- stay usable without a reliable connection;
- show local data **immediately**, never waiting for the first network call;
- fetch data in a battery- and data-aware way (for example on Wi-Fi or while charging when possible).
Minimum bar: **reads work offline**. Offline writes are a choice per data type (below).

## 0. First decision: build the sync or use a managed one
The official guide now starts here. A managed backend (Firestore and its relatives) gives the local cache, the write queue and resumable uploads for free, at the price of its data model and its conflict rule. Build your own (Room plus WorkManager, the rest of this skill) when you have an existing backend, relational data, or conflict rules the managed service can't express.

## 1. Data layer shape
- Every repository that uses the network has **two data sources**: local (Room for structured data, DataStore for small preferences, files for media) and network.
- **The local source is the single source of truth.** Upper layers (domain, UI) read only from it and never call the network directly; the repository talks to the network and writes results into the local source.
- Keep **three models**: the network model (serialized DTO), the local entity (Room), and an external model for the rest of the app. Mappers convert between them. This isolates the UI from changes in the API or the schema.
- **New app: Room 3** (stable since July 2026, package `androidx.room3`). It is not Room 2 with a new number: KSP only, Kotlin code generation, DAO functions are `suspend` or return `Flow`, a SQLite driver must be supplied, and the old `SupportSQLite` and `Cursor` APIs are gone. An agent writes Room 2 from memory: say which major the project uses, and don't mix the two. Room 2 is still maintained for existing apps.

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
- In the worker, sync repositories in parallel; return `Result.retry()` on failure so WorkManager backs off exponentially, `Result.success()` otherwise. A retry can resend a write the server already received, so each queued write carries an id generated on the device that the server deduplicates on.
- When order matters (several edits to the same delivery), keep the queue in Room and drain it **sequentially**, rather than relying on unique work alone.
- Push messages (FCM) can trigger a sync by enqueuing work.
- Long uploads (photos, signatures): a long-running worker needs a **foreground service type** declared in the manifest, and an expedited worker must provide its foreground info. For a transfer the user started, Android's user-initiated data transfer jobs are the documented route on recent versions.

## 6. Release requirements (Google Play, checked December 2026)
- Since **31 August 2026**, new apps and app updates must **target Android 16 (API level 36)** or higher; existing apps must target at least API 35 or they are hidden from new users on newer devices. Wear OS, TV and Automotive have lower floors. Apps kept private to one organisation are exempt.
- Targeting 36 is not a number change: edge-to-edge can no longer be opted out of, predictive back is on by default, and orientation and resize locks are ignored on large screens (600dp and wider). A field app locked to portrait must work in landscape on a tablet.
- **16 KB memory pages**: from 1 February 2027, updates of apps targeting 35 or higher must support them. Pure Kotlin apps already do; any native library (an SDK, a bundled SQLite) must be rebuilt or updated.
- The current release is Android 17 (API 37). No Play deadline for it was published at the time of writing: read its behavior-change list (local-network permission for printers and scanners, among others) before it becomes one.

## 7. Let the agent build, run and see the app
Google publishes an **Android CLI** for coding agents: build, install and run, inspect and interact with the live screen and its UI hierarchy from the terminal, render Compose previews to images without a device, and install Google's own Android skills. Give it to the agent so it checks its work on an emulator instead of reasoning about code it has never seen run (the verification principle of `claude-code-fundamentals`). Persona runs on a device: `persona-testing`.

## Success criterion
With the device in airplane mode: the app opens on the last data instantly, every critical action is recorded locally, and after reconnecting everything reaches the server exactly once, with conflicts resolved by the chosen rule. Test this flow on every release.

## Out of scope
- Server-side schema changes and deploy order: see `database-migrations`.
- Visual design of native screens: not covered by this library (`anti-slop-ui` is for web).
- End-to-end tests of web apps: see `e2e-testing`. Writing Android UI tests (Compose tests, Maestro flows): not covered; `persona-testing` only says to turn each bug it finds into one.
- Screen layout rules for edge-to-edge and large screens: the platform guidelines; motion tokens: `ui-motion`.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
