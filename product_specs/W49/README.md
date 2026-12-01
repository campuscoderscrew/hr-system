# W49 — Sprint Overview

**Week of:** 2026-11-30 (through 2026-12-06)
**Phase:** Phase 1 → Phase 2 transition, continued
**Created:** 2026-11-30
**Updated:** 2026-11-30 (17:45: PRs #12–#14 merged; Chunlin moved to W49.3)
**Written by:** Brennen L.

---

## Read this first: the W45 branches are merged, and `main` is broken in a new way

*Updated 2026-11-30, 17:45.* Brennen merged W45.4 (PR #14), W45.3 (PR #13) and
W45.2 (PR #12) into `main` on 2026-11-30. All the finished W45 work is now on
`main`, but the merge result doesn't build. On `main` at `f49e4a2`:

| Check | Result |
|---|---|
| `npx tsc --noEmit` | 10 errors |
| `npm test` | 4 failing, 20 passing, 2 todo |
| `npm run build` | fails |

The causes:
- `currentPositions` moved to `operations.ts`, but some imports still point
  at the old location.
- The `NavBar` import doesn't match the case of the file name (`navbar.tsx`).
- `requireAuth` denies every write.
- The W38.4 delete button was disconnected during the merge.

[W49.1.1](./W49.1.1.md) (Kevin) fixes all four and is the **first PR to merge
this week**.

**W45.1 (Chunlin) is reported done but isn't on GitHub yet.** There's no
`src/api/`, `utils/model/serialization.ts` or Vite proxy on any branch. Chunlin
opens that PR on day 1. His new W49.3 feature builds on it.

The goal this week: **get `main` green, keep it green with a PR check, and
make the frontend use the server's session.**

---

## Assignments

Each developer owns one feature this week, matched to their proficiency. Scores
are Front End – Back End – Design – Version Control – DevOps.

| Feature | Owner | Proficiency | Specs | Est. | Why this person |
|---|---|---|---|:--:|---|
| **W49.1 — Green `main` and a PR check** | Kevin Z. | 3-3-3-3 (12) | [W49.1.1](./W49.1.1.md) → [W49.1.2](./W49.1.2.md) | 2.5h | Most of the post-merge breakage is in his own W45.2 and W45.4 code, and he wrote the test setup that the check runs. |
| **W49.2 — Validate every write route, with route tests** | Manan R. | 2-2-1-3-X (8) | [W49.2.1](./W49.2.1.md) → [W49.2.2](./W49.2.2.md) | 2h | Direct follow-up to his W45.3.2 validation helper. Back end only, at the right level. |
| **W49.3 — The frontend uses the server's session** | Chunlin J. | 3-2-1-3-3 (12) | [W49.3.1](./W49.3.1.md) → [W49.3.2](./W49.3.2.md) → *(stretch)* [W49.3.3](./W49.3.3.md) | 2–3h | Direct follow-up to his W45.1 (API client, dates, dev proxy). FE 3 for the auth state, BE 2 for two small server changes. **Step 0: open the W45.1 PR.** |
| **W45.5 — Search, filter and sort** *(carried)* | Shahbaz S. | 3-3-2-3-X (11) | [W45.5.1](../W45/W45.5.1.md) → [W45.5.2](../W45/W45.5.2.md) | 2h | Unchanged from W45, and not started. W45.5.1 is a pure function with no dependencies. |

Carried specs keep their IDs and end with a **W49 addendum**. Read it first.

**Not assigned this week:**
- **Maya K.** The W46 request to remove her from Team Whale is still open (see
  Lead tasks). W45.0 is superseded (the merges plus W49.1.1 replace it), and
  W45.6 is deferred.
- **Francis A.** is an Assistant, not a developer, so he has no spec.
- **Jenny D.** is no longer on the team. Kevin finished her W45.4.

### Lead tasks (no spec)

| Owner | Task | Est. |
|---|---|:--:|
| Brennen | **Confirm Chunlin (`CJ171`) can push**, and get the W45.1 PR open on day 1 | 10m |
| Brennen | Review and merge **W49.1.1 before anything else** that touches `members.tsx`, `server/index.ts` or `utils/auth.ts` | 20m |
| Brennen | Follow up with HR on removing Maya (carried from W46) | 10m |
| Erik | Send the W49 assignment email on Monday. Check in with Shahbaz by **Wednesday**. If there's no reply, mark W45.5 `PAUSE` on the sheet. | 20m |
| Erik | Update the sprint sheet. Mark W45.2, W45.3 and W45.4 DONE (merged as PRs #12–#14), and W45.1 DONE once its PR merges. | 10m |

---

## Dependency graph

```
START HERE
│
├── W49.1.1 (Kevin) ── fix main after the merges ──┬──► W49.1.2 (Kevin) ── PR check
│                                                  ├──► W45.5.2 (Shahbaz)
│                                                  └──► W49.3.1 (Chunlin)
│
├── W45.1 PR (Chunlin, day 1) ─────────────────────────► W49.3.1 ──► W49.3.2
│                                                              └──► W49.3.3 (stretch)
│
├── W49.2.1 (Manan) ── validate PUT bodies ──► W49.2.2 (Manan) ── route tests
│
└── W45.5.1 (Shahbaz) ── filterMembers / sortMembers ──► W45.5.2
```

**Available on day 1:** W49.1.1, W49.2.1, W45.5.1, and opening the W45.1 PR

### Files more than one person will touch: coordinate

| File | Specs | Rule |
|---|---|---|
| `src/pages/members.tsx` | W49.1.1, W45.1.3, W45.5.2, W49.3.3 | **W49.1.1 merges first.** Kevin reconnects delete and touches nothing else. W45.1.3 changes where data comes from. W45.5.2 adds a filter layer. W49.3.3 replaces `handleMoveTeamAPI`. Whoever merges later rebases. |
| `server/index.ts` | W49.1.1, W49.2.1, W49.3.1, W49.3.2 | Kevin: import lines only. Manan: the `PUT` handlers. Chunlin: the `/api/login` response, plus a new `GET /api/session`. Tell the others in Discord before you push. |
| `utils/auth.ts` | W49.1.1 | Kevin only. |
| `package.json` | W49.1.2, W49.2.2, W45.1.2 | Each adds **one** script or devDependency. Pull before you push, and resolve conflicts by keeping all the lines. |
| `server/validation.ts` | W49.2.1 | Manan only. |

---

## Spec index

| Spec | Title | Owner | FE | BE | DevOps | Depends on |
|---|---|---|:--:|:--:|:--:|---|
| [W49.1.1](./W49.1.1.md) | Fix `main` after the W45 merges | Kevin Z. | 3 | 2 | 2 | — |
| [W49.1.2](./W49.1.2.md) | A PR check: typecheck, test, build | Kevin Z. | 1 | 1 | 3 | W49.1.1 |
| [W49.2.1](./W49.2.1.md) | Validate the `PUT` route bodies | Manan R. | 1 | 3 | 1 | W45.3 merged |
| [W49.2.2](./W49.2.2.md) | Route tests with Supertest | Manan R. | 1 | 3 | 2 | W49.2.1, W45.4 merged |
| [W49.3.1](./W49.3.1.md) | Log in and out through the server | Chunlin J. | 3 | 2 | 1 | W45.1 PR, W49.1.1 |
| [W49.3.2](./W49.3.2.md) | Stay logged in after a refresh | Chunlin J. | 3 | 2 | 1 | W49.3.1 |
| [W49.3.3](./W49.3.3.md) | Save drag & drop through the API, roll back on failure *(stretch)* | Chunlin J. | 3 | 2 | 1 | W49.3.1 |
| W45.5.1–5.2 | *(carried)* Search, filter and sort | Shahbaz S. | — | — | — | see the specs |

**Total:** 7 new specs + 2 carried ≈ 9.5 developer-hours.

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
