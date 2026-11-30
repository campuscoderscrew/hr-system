# W49 — Sprint Overview

**Week of:** 2026-11-30 (through 2026-12-06)
**Phase:** Phase 1 → Phase 2 transition, continued
**Created:** 2026-11-30
**Updated:** 2026-11-30
**Written by:** Brennen L.

---

## Read this first: three finished branches, nothing merged, `main` still broken

Nothing has reached `main` since the W45 specs were added on 2026-11-02. Three
W45 features are **finished** and waiting on branches:

| Feature | Branch | Owner | State (checked 2026-11-30) |
|---|---|---|---|
| W45.3 Server hardening | `manan/feature/backend-membermodel` | Manan R. | Done. Merges cleanly into `main`. Server starts and `GET /api/members` returns 200. |
| W45.4 Vitest and model tests | `w45.4` | Kevin Z. | Done. Merges cleanly into `main`. **24 tests pass**, 2 are `todo`. |
| W45.2 Permissions by user type | `feature/user-permissions` | Kevin Z. | Done, but **conflicts** with W45.3 in `server/index.ts` and `src/pages/members.tsx`. |

`main` still doesn't build. `npx tsc --noEmit` reports **12 errors**, all in
`src/components/SpreadsheetLayout.tsx`, from the W38 merge collision that W45.0
was written to fix. W45.0 was dropped along with Maya's other W45 work. Kevin's
`feature/user-permissions` branch already rewrites the broken parts of
`SpreadsheetLayout.tsx` and `members.tsx`, so **it is now the repair**
(W49.1.1).

The goal this week is **"merge week"**: get every finished branch onto `main`,
make `main` build, and add a PR check so it can't break silently again.

---

## Merge order (lead task, Brennen, days 1–2)

Do these in order. Steps 1 and 2 merge cleanly. I checked them together on
2026-11-30: tests pass after both.

1. **Merge W45.3** (`manan/feature/backend-membermodel`). This adds
   `@types/express-session`, `.env.example`, `server/validation.ts` and the
   `/api` prefix.
2. **Merge W45.4** (`w45.4`). This adds Vitest and `npm test`.
3. **Kevin rebases `feature/user-permissions` onto the new `main`** (W49.1.1).
   That PR is the one that makes `main` build.
4. **Then W49.1.2**, the PR check. From then on a red check blocks a merge.

Until step 3 merges, `main` doesn't build. Branch from `main` anyway, and expect
to rebase once.

---

## Assignments

Each developer owns one feature this week, matched to their proficiency. Scores
are Front End – Back End – Design – Version Control – DevOps.

| Feature | Owner | Proficiency | Specs | Est. | Why this person |
|---|---|---|---|:--:|---|
| **W49.1 — Green `main` and a PR check** | Kevin Z. | 3-3-3-3 (12) | [W49.1.1](./W49.1.1.md) → [W49.1.2](./W49.1.2.md) | 2.5h | His branch is the repair, and he wrote the test setup that the check runs. VC 3 for the rebase. |
| **W49.2 — Validate every write route, with route tests** | Manan R. | 2-2-1-3-X (8) | [W49.2.1](./W49.2.1.md) → [W49.2.2](./W49.2.2.md) | 2h | Direct follow-up to his W45.3.2 validation helper. Back end only, at the right level. |
| **W45.1 — Frontend reads members from the server** *(carried)* | Chunlin J. | 3-2-1-3-3 (12) | [W45.1.1](../W45/W45.1.1.md) → [W45.1.2](../W45/W45.1.2.md) → [W45.1.3](../W45/W45.1.3.md) | 3h | Unchanged from W45. Blocked last time by GitHub write access, which gets fixed on day 1. |
| **W45.5 — Search, filter and sort** *(carried)* | Shahbaz S. | 3-3-2-3-X (11) | [W45.5.1](../W45/W45.5.1.md) → [W45.5.2](../W45/W45.5.2.md) | 2h | Unchanged from W45, and not started. W45.5.1 is a pure function with no dependencies. |

Carried specs keep their IDs and end with a **W49 addendum**. Read it first.

**Not assigned this week:**
- **Maya K.** The W46 request to remove her from Team Whale is still open (see
  Lead tasks). W45.0 is superseded by W49.1.1, and W45.6 is deferred.
- **Francis A.** is an Assistant, not a developer, so he has no spec.
- **Jenny D.** is no longer on the team. Kevin finished her W45.4.

### Lead tasks (no spec)

| Owner | Task | Est. |
|---|---|:--:|
| Brennen | Merge W45.3 and W45.4, in that order (see [Merge order](#merge-order-lead-task-brennen-days-12)) | 30m |
| Brennen | **Fix Chunlin's GitHub write access on day 1.** Check that `CJ171` is a collaborator with Write on `campuscoderscrew/hr-system`. He's been blocked since W45. | 10m |
| Brennen | Follow up with HR on removing Maya (carried from W46) | 10m |
| Brennen | Review W49.1.1 **before** anything else that touches `members.tsx` | 20m |
| Erik | Send the W49 assignment email on Monday. Check in with Shahbaz by **Wednesday**. If there's no reply, mark W45.5 `PAUSE` on the sheet. | 20m |
| Erik | Update the sprint sheet. Mark W45.3 (Manan) and W45.4 (Kevin) DONE. | 10m |

---

## Dependency graph

```
LEAD (day 1): merge W45.3 ──► merge W45.4
                                  │
START HERE                        ▼
│
├── W49.1.1 (Kevin) ── rebase permissions, main builds ──┬──► W49.1.2 (Kevin) ── PR check
│                                                        ├──► W45.1.3 (Chunlin)
│                                                        └──► W45.5.2 (Shahbaz)
│
├── W49.2.1 (Manan) ── validate PUT bodies ──► W49.2.2 (Manan) ── route tests   (needs W45.4 merged)
│
├── W45.1.1 (Chunlin) ── date revival ──► W45.1.2 ── dev proxy ──► W45.1.3
│
└── W45.5.1 (Shahbaz) ── filterMembers / sortMembers ──► W45.5.2
```

**Available on day 1:** W49.1.1 (once W45.3 and W45.4 are merged), W49.2.1,
W45.1.1, W45.1.2 (W45.3.1 is now merged), W45.5.1

### Files more than one person will touch: coordinate

| File | Specs | Rule |
|---|---|---|
| `src/pages/members.tsx` | W49.1.1, W45.1.3, W45.5.2 | **W49.1.1 merges first.** 1.3 changes where data comes from. 5.2 adds a filter layer between state and `buildOrganization`. Whoever merges second rebases. |
| `server/index.ts` | W49.1.1, W49.2.1 | W49.1.1 only resolves the merge conflict. Don't refactor. Manan rebases after it. |
| `package.json` | W49.1.2, W49.2.2, W45.1.2 | Each adds **one** script or devDependency. Pull before you push, and resolve conflicts by keeping all the lines. |
| `server/validation.ts` | W49.2.1 | Manan only. |

---

## Spec index

| Spec | Title | Owner | FE | BE | DevOps | Depends on |
|---|---|---|:--:|:--:|:--:|---|
| [W49.1.1](./W49.1.1.md) | Rebase permissions onto `main` and make it build | Kevin Z. | 3 | 2 | 2 | W45.3 and W45.4 merged |
| [W49.1.2](./W49.1.2.md) | A PR check: typecheck, test, build | Kevin Z. | 1 | 1 | 3 | W49.1.1 |
| [W49.2.1](./W49.2.1.md) | Validate the `PUT` route bodies | Manan R. | 1 | 3 | 1 | W45.3 merged |
| [W49.2.2](./W49.2.2.md) | Route tests with Supertest | Manan R. | 1 | 3 | 2 | W49.2.1, W45.4 merged |
| W45.1.1–1.3 | *(carried)* Frontend reads from the server | Chunlin J. | — | — | — | see the specs |
| W45.5.1–5.2 | *(carried)* Search, filter and sort | Shahbaz S. | — | — | — | see the specs |

**Total:** 4 new specs + 5 carried ≈ 9.5 developer-hours.

---

## Proficiency scale

Each spec is scored 1–4 on Front End, Back End and DevOps. The score is the
level at which the spec feels comfortable. It is **not** a gate.

| Score | Meaning |
|:--:|---|
| **1** | Complete newbie. Has not written code in this area before. |
| **2** | Associate. Can follow a pattern that already exists in the repo. |
| **3** | Intermediate. Can design a small component or function from a description. |
| **4** | Senior. Can reason about state ownership, edge cases and browser APIs unaided. |

---

## Working agreements

The same as W45, plus #7 and #8:

1. **Pull first.** Run `git pull` before you branch.
2. **One branch per spec**, named `w49/<spec-id>-<short-name>`, e.g.
   `w49/2-1-validate-put`. Carried W45 specs keep the `w45/…` naming.
3. **One PR per spec**, titled with the spec ID, with the spec file linked.
4. **Update the spec file in your PR**: `Status` → `In Progress` / `Completed`,
   and bump `Updated`.
5. **Stay inside "Files you will touch."** Put anything else in
   `features_TODO.md`.
6. **`npm run build` and `npm test` must pass** before you open a PR.
7. **New:** once W49.1.2 merges, **`npm run typecheck` must pass too**, and a
   red PR check means don't merge. `vite build` alone doesn't type-check, which
   is how `main` stayed broken for a month.
8. **New: match file-name case exactly in imports.** Windows and macOS ignore
   case, but Linux (CI, Docker) doesn't. `import NavBar from "@src/components/NavBar"`
   works on your laptop and fails everywhere else when the file is `navbar.tsx`.

## Running the project

```bash
npm install
npm run dev        # Vite (frontend)
npm run server     # Express on :3000 (after W45.1.2: one command runs both)
npm test           # Vitest (after W45.4 merges)
npm run typecheck  # tsc --noEmit (after W49.1.2 merges)
npm run build      # must pass before every PR
```
