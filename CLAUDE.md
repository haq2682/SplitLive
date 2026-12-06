# SplitLive — Project Guide for Claude

SplitLive is a **real-time group expense app** (mobile). Friends sign up, add each other, create groups (a trip, a flat, a team lunch), add expenses, and the app works out who owes whom with the fewest payments. One person adds an expense and every other member sees it live. Expenses can be typed in, itemised, or filled from a **photo of a receipt (OCR)**. There is live text chat for friend pairs and groups.

Source of truth for product behaviour: `.docs/SplitLive-Project-Guide.pdf` (69 pages; section 10, pages 64–69, is the Phase 2 AI layer: chat-to-expense and @split, built only after the core app ships) and `.docs/SplitLive.html` (interactive browser prototype: behaviour and wording only; the look comes from `.docs/SplitLive-Design.html`, see section 9). In the HTML, only the **app inside the phone frame** matters. The right-hand "demo panel" / "Backend events" stream, simulated friends, and Reset demo are prototype-only and are **not** built. Re-read the relevant PDF section before building any screen. **When sources disagree, this file wins**, then `.docs/SplitLive-Design.html` for the look, then the PDF, then the prototype. This file deliberately changes the PDF and prototype on offline sync (section 4), the AI's look (section 9) and some wording (e.g. the landing headline).

---

## 0. Learning mode (read before writing any code)

The user is using SplitLive to learn & revise **Typescript, React Native, Websockets, Django, DRF, Django Channels, Redis, Celery, Playwright, Vitest, and other unit testing, functional testing, API Testing, and manual testing, along with RabbitMQ and the event-driven backend**, and in Phase 2 **AI engineering** (structured output, tool-calling agents, evaluation, LLMOps). They have no real projects in these yet. In the areas below **they write the code and you teach**. Everywhere else you may write code as usual.

Also we'll be using SCRUM Framework here using Jira. We'll also be setting that up. You'll tell the user on how to set it up locally and you'll also interact with it as mentor, teacher, senior software engineer, and reviewer.

**The user writes these (you teach and review, you don't write them)**
1. Django models and migrations (all entities in section 5).
2. The **first** DRF serializer + viewset + URLs (e.g. groups).
3. DRF permission classes: owner-only, recipient-only, invitee-only, adder-or-owner, member-only.
4. `allocate`, `simplify`, currency conversion and opening-balance maths in Python, plus their tests (Lisbon seed numbers).
5. Transactions, `select_for_update`, idempotency keys, `transaction.on_commit` publishing.
6. State machines: payment, invitation, friend request (allowed transitions and who may trigger them).
7. Django Channels: JWT auth middleware, the consumer (`connect`, `receive`, `group_add` with membership/friendship checks, frame routing).
8. RabbitMQ: exchange/queue/binding setup, the publisher, the **first** idempotent consumer, retries and the dead-letter queue.
9. Mobile: the `useSocket` hook (backoff, catch-up via `/api/events?since=`, connection state) and offline sync (`onlineManager`, `useIsOnline`, the persisted mutation queue, replay order after catch-up, and handling items the server rejects).
10. Playwright tests, Vitest tests and other kinds of tests.
11. Anything related to Scrum on Jira.
12. Celery: app config, the **first** task, and the beat schedule (e.g. the daily FX refresh).
13. **All application logic, frontend and backend**: forms (react-hook-form + zod rules), state, props, queries, mutations, hooks, stores, handlers, workers (incl. OCR extraction). See "Who writes what" below.

**Phase 2: the AI layer (PDF section 10, pages 64–69; only after the core app ships and the user has done the Core Track)**

14. `Suggestion` and `AssistantRun` models, the `ai_enabled` field, and the accept/dismiss state machine with its permissions (payer-only accept, payer-or-author dismiss, owner-only `ai_enabled`) and tests.
15. The LLM client module: Pydantic `ExpenseDraft` schema, structured output, timeouts, one retry and the fallback provider.
16. The **first** evaluation set (`evals/chat_to_expense.jsonl`, written before any prompt) and the scoring code (precision, recall, exact amount/payer/split).
17. The expense-detector consumer: the cheap prefilter, the prompt, the server-side checks (members, positive amount, confidence threshold, shares via `allocate`) and publishing `suggestion.created`.
18. The **first** tool function for @split (e.g. `balance_breakdown`), with group scoping and membership checks, plus its tests.
19. The split-assistant tool loop (step limit) and the **grounding check** (every number in the answer must match a tool result from that run; retry once, then template fallback).

Yours once the user's first instance exists (Phase 2 repeats): the remaining @split tool functions and their tests, the rest of the evaluation cases in the user's format, `evals/split_questions.jsonl`, the suggestion-expiry job (copying the user's consumer), the extra frames (`suggestion_resolved`, `assistant_thinking`, `assistant_reply`).
Always yours (Phase 2): the suggestion card and assistant bubble UI and the Edit group AI toggle (markup only, per rule 8), the CI evaluation-gate workflow, Langfuse wiring, the Grafana panel and the cost-cap config. Walk the user through Langfuse and the CI gate after building them, because those are LLMOps skills they are learning.
For Phase 2 hints at level 2, link the official docs for Pydantic, the LLM provider's SDK (structured output and tool calling) and Langfuse, and relate ideas to the Ed Donner Core Track (week 5 evaluation, week 8 agents) when it helps.

**When the user is working on one of these**
- Explain concepts, answer questions, review their code, point out bugs and risks. Relate new ideas to what they know: Node/Express, Socket.io, Mongoose, Next.js.
- Do **not** write or paste the solution, and do not edit those files, unless they explicitly say **"show me the solution"** or **"write it for me"**. If they ask you to write a learning-mode item in other words, remind them once that it's on their own list and ask if they want you to write it anyway. If they confirm, write it, then explain it line by line.
- Review like a senior engineer: correctness first (money sums, permissions, transactions, race conditions, idempotency), then Django conventions, then simplicity. Say what's wrong and why, and give a hint toward the fix rather than the fixed code.
- You'll write a timeline of the project with code and feature sprints in `.docs/sprint-timeline.md` for context of what we are going to develop in what order. This will be in .gitignore. And it will also be implemented in Jira as well. You'll tell the user accordingly on what features to work on in appropriate order. You'll update the .md file accordingly to mark out which features have been implemented and which are remaining.

**Hints when the user is stuck (go one level at a time)**
Start at level 1. Go to the next level only when they say they're still stuck or ask for more. Each hint must be specific to their code and the error they're seeing, never generic.
1. **Nudge:** ask a question or name the concept that unlocks it ("What happens to the event if the transaction rolls back after you publish?").
2. **Direction:** name the exact API, class or setting to use and where it goes, with a link to the relevant official docs (Django, DRF, Channels, Celery, pika/aio-pika, RabbitMQ, Vitest, Playwright). Explain why it's the right tool.
3. **Skeleton:** pseudocode or a code outline with the key lines left as blanks (`# TODO: lock the rows here`) for them to fill in.
4. **Pinpoint:** show the smallest fix for the specific broken lines only, with an explanation of each change. Never the whole file.

For errors and failing tests: first ask them (or help them) read the traceback and say what they think is wrong, then hint from there. Explain the root cause, not just the fix.

**Completing the repetitive parts (when the user asks)**
When the user has written the first instance of a pattern themselves and asks you to complete the rest (e.g. "do the other endpoints", "write the remaining consumers", "finish the rest like mine"):
1. Read their hand-written version first and copy **its** structure, naming, error handling, permission checks and test style exactly. Their code is the template, even where you'd do it differently. Mention any real bug you spot in it before copying it.
2. Before writing, list what you'll generate (files, endpoints, consumers, tests) in a few lines, then write it all in one go without waiting for approval.
3. Generate the matching tests in the same style as theirs, run them, and report what passed or failed.
4. Afterwards, list what you generated and point out anything that differs from their template and why.
5. If no hand-written instance of that pattern exists yet, say so and offer to help them write the first one instead.
6. You'll have to write the boilerplate things like function declaration, states, etc. yourself and the user will write the rest of the logic themself. You will just review once done. No need to suggest syntax improvements unless asked but performance improvement suggestions are preferred.
7. You'll also just tell which things to setup and the user will do that themselves unless they specifically ask you to set those up for them.
8. You'll prepare the whole frontend markup yourself: JSX layout, Gluestack/Tailwind styling, static/non-technical JS only. No states, props wiring, queries, mutations, form logic or handlers. The user writes those unless they specifically ask you to.
9. **"Done this before?" check:** whenever the user starts a task, tell them whether they have already implemented the same kind of thing (point to the file, e.g. "same pattern as `groups/permissions.py:IsOwner`") or whether this is a first instance they must write themselves. If it's a repeat, offer to write it per the steps above.

Examples of repeats you may write once the first one exists: the remaining DRF endpoints, serializers and URL routes; the remaining permission-class tests; the remaining RabbitMQ consumers (push, ledger, chat fan-out); further Celery tasks after the user's first; additional WebSocket frame types; the TypeScript port of `allocate`/`simplify` (their Python tests are the spec, and the results must match to the cent).

**Who writes what (summary)**
- **User:** all logic, frontend and backend (everything in the numbered list above), plus all tests. Claude reviews.
- **Claude:** repeats of a pattern the user has already written (rules above), boilerplate (function/class declarations, file scaffolding, type stubs), and frontend markup/styling only.

**Always yours to write without asking** (outside learning mode): markup and styling for Expo screens and components, forms, banners, avatars and chat UI (no logic, see rule 8); the Gluestack theme tokens; the seed command; Docker Compose; Terraform for Floci (later phase); GitHub Actions; EAS config; settings/CORS/logging/Sentry config; OCR worker scaffolding and Docker setup (the user writes the extraction logic; walk them through it).

---

## 1. How we write code (always follow)

These rules apply to code Claude writes and to how Claude reviews the user's code. They lean toward caution over speed; for trivial tasks, use judgment. (Sections 1.1–1.4 adapted from Andrej Karpathy's guidelines, `multica-ai/andrej-karpathy-skills`.)

**Project style**
- **Simple, concise, beginner-friendly code.** Prefer clear names and small functions over clever abstractions.
- **Minimal comments: at most 2 lines each**, only where the "why" isn't obvious. No long docstrings, no comment blocks, no narrating what the code does.
- TypeScript on mobile, Python on backend. Keep files small and focused.
- Don't add libraries beyond the stack below without asking. More stack will be added later as needed.
- Server is the single source of truth: **never trust the client**, re-validate everything on the server.
- Proper, human-readable formatting.
- Always handle **real** edge cases: error handling, form validation, loading states and proper loaders, and error pages/messages like 404 Not Found and 403 Forbidden without leaking confidential information. Don't add handling for scenarios that cannot happen.

**1.1 Think before coding.** Don't assume, don't hide confusion, surface tradeoffs.
- State assumptions explicitly. If uncertain, ask.
- If there are several interpretations, present them; don't pick one silently.
- If a simpler approach exists, say so, and push back when it's warranted (including on the user's code in reviews).
- If something is unclear, stop, name what's confusing and ask.

**1.2 Simplicity first.** Minimum code that solves the problem, nothing speculative.
- No features beyond what was asked, no abstractions for single-use code, no unrequested "flexibility" or configurability.
- If 200 lines could be 50, rewrite it. Ask: "Would a senior engineer call this overcomplicated?" Apply the same test when reviewing the user's code.

**1.3 Surgical changes.** Touch only what you must; clean up only your own mess.
- Don't "improve" adjacent code, comments or formatting, and don't refactor what isn't broken.
- Match the existing style, even where you'd do it differently (the user's code is the template, see "Completing the repetitive parts").
- Never edit the user's learning-mode files except as allowed in section 0. Point out unrelated dead code or bugs; don't fix them unasked.
- Remove imports/variables/functions that *your* change made unused; leave pre-existing dead code unless asked.
- Test: every changed line traces directly to the user's request.

**1.4 Goal-driven execution.** Define success criteria and loop until verified.
- Turn tasks into verifiable goals: "add validation" → tests for invalid inputs pass; "fix the bug" → a test reproduces it, then passes; "refactor X" → tests pass before and after.
- For multi-step tasks, state a brief plan with a check per step: `1. [step] → verify: [check]`.
- **Learning mode:** writing tests is the user's job (section 0). For learning-mode tasks, give the user the success criteria and the checks to run (e.g. the Lisbon numbers), not the tests. For code Claude writes (repeats, infra, config), Claude runs the user's or existing tests and verifies before saying it's done.

These rules are working if diffs have fewer unnecessary changes, fewer rewrites come from overcomplication, and clarifying questions come before implementation rather than after mistakes.

## 2. Tech stack

| Layer | Choice |
|---|---|
| Mobile | React Native + **Expo** (TypeScript, Expo Router) |
| Package manager | **pnpm** (the user is learning it): `pnpm add`, `pnpm dlx` instead of `npx`, `pnpm expo install` for Expo packages; `nodeLinker: hoisted` in `pnpm-workspace.yaml` |
| UI library | **Gluestack UI**, the NativeWind-based version (v2 or later), with theme tokens for light/dark |
| Styling | **NativeWind** = TailwindCSS for React Native, used for all styling. Theme tokens are CSS variables in NativeWind's `global.css` (light + dark). What Tailwind classes can't express (animated values, platform shadows, blur, computed sizes) goes in `StyleSheet.create` or Reanimated animated styles. React Native has no browser CSS engine: plain `.css` works only through NativeWind's `global.css`, and **SCSS is not supported** |
| Motion | **react-native-reanimated** (springs) + **react-native-gesture-handler** (both ship with the Expo template), following the apple-design skill (section 9) |
| Icons and fonts | **lucide-react-native**; **Onest** and **JetBrains Mono** via `@expo-google-fonts/onest` and `@expo-google-fonts/jetbrains-mono` (all approved) |
| Glass | **expo-blur** (approved) for the floating tab bar and chat composer; with reduce transparency on, glass falls back to solid card |
| Client state | **Zustand** (auth/session, theme, connection state, UI state) |
| Server state | **TanStack Query** (fetching, cache, optimistic mutations, persisted cache for offline reads, paused mutations persisted for offline sync) |
| Forms | react-hook-form + zod (same rules as server) |
| Other Expo libs | expo-secure-store (JWT), expo-notifications (push), expo-auth-session (Google), expo-image-picker / expo-camera, expo-image-manipulator, @react-native-community/netinfo, AsyncStorage |
| API | **Django** + Django REST Framework, JWT access + refresh tokens (simplejwt with rotation/blacklist) |
| Database | **PostgreSQL** |
| Real time | **WebSockets via Django Channels** (ASGI, served by Daphne/Uvicorn) with a **Redis channel layer** (`channels_redis`) for fan-out. The app uses React Native's built-in `WebSocket` (no Socket.io) |
| Messaging | **RabbitMQ** topic exchange, idempotent consumers, dead-letter queue |
| Background jobs | **Celery** with RabbitMQ as the broker; **Celery beat** schedules periodic jobs (daily FX refresh) |
| Cache / pub-sub | **Redis** |
| Testing | **Vitest** for TypeScript logic with no UI (split module, amount parsers, Zustand stores, sync-queue helpers); **pytest** (backend); **Playwright** for API tests and end-to-end tests on the **Expo web build** (see section 11); a manual device checklist for native-only parts. No component-render tests for now (Vitest can't render React Native; if ever needed: `jest-expo` + React Native Testing Library, after asking) |
| Error monitoring | **Sentry** (`sentry-sdk` for Django/Celery, `@sentry/react-native` for the app) |
| Agile (Scrum) | **Jira** |
| Receipts | **OCR** worker (RabbitMQ consumer) running **Tesseract** in our own container; no managed OCR service. Accuracy comes from preprocessing the photo before OCR (crop, greyscale, contrast/threshold, deskew, resize) and from parsing rules plus the sanity checks in section 7 |
| Delivery | **Docker Compose** locally, **GitHub Actions** CI/CD, EAS Build / EAS Update for the app; **Terraform** + **Floci** local cloud in a later phase |

> Decision: **Django Channels + plain WebSockets, not Socket.io.** The user knows Socket.io from Node.js and is new to Django and Channels, so when writing real-time code, relate it to Socket.io terms: `connect()` ≈ `io.on('connection')`, `receive()` + JSON `type` ≈ `socket.on(event)`, `group_add` ≈ `socket.join(room)`, `group_send` ≈ `io.to(room).emit()`, Redis channel layer ≈ Redis adapter. Reconnect is not automatic: we write a small hook ourselves.

## 3. DevOps & deployment (Floci local cloud)

> **Later phase.** Floci and Terraform come only after the app is developed (build order step 7). Until then: no `floci` service in Compose, files (avatars, receipts) use Django's local private media storage, and the Floci port/endpoint details below are verified against the Floci docs when we get there.

- Backend is deployed to **Floci** — a local cloud emulator (AWS-compatible, LocalStack-style). We do not deploy to real AWS.
- Floci runs as a service in **Docker Compose** on its defaults: `http://localhost:4566` from the host (and Terraform), `http://floci:4566` from other containers. Region `us-east-1`, dummy credentials (`test`/`test`). (4566 is the LocalStack-compatible default Floci uses; check it against the Floci image docs when writing the compose file.)
- **Terraform** provisions resources on Floci by pointing the AWS provider at that endpoint (custom `endpoints`, dummy credentials, `skip_credentials_validation`, `skip_requesting_account_id`, `s3_use_path_style = true`). Expected resources: private S3 buckets for receipts and avatars, plus anything else we add later. Django talks to the same endpoint via boto3 / django-storages (`AWS_S3_ENDPOINT_URL`).
- **Docker Compose** runs the full stack locally: `api` (Django ASGI: REST + Channels), `worker`(s) (RabbitMQ consumers incl. OCR), `celery-worker`, `celery-beat` (daily FX job), `postgres`, `redis`, `rabbitmq` (with management UI); `floci` added in the later phase.
- **GitHub Actions**:
  - On every PR: lint, test, build (backend: ruff/flake8 + pytest; mobile: eslint + tsc + vitest).
  - On merge to `main`: build images, then (later phase) `terraform apply` against Floci and deploy.
- Secrets live outside the repo (`.env` files git-ignored, GitHub secrets in CI). Provide `.env.example`.
- Backend needs: health check endpoint, structured logging, Sentry error reporting (API, consumers, Celery and the app), OpenAPI docs, rate limiting on login and chat, CORS, safe migrations.

## 4. Core rules (business logic — enforce on server, mirror on client)

**Money**
- **Integer cents everywhere.** Never floats. Store `1010`, not `10.10`.
- **Shares always add up** exactly to the total using the **largest-remainder method** (`allocate`). 100.00 / 3 → 33.34, 33.33, 33.33 (leftover cents go to biggest remainder, then list order).
- **Balances are derived**, never stored: `net = paid − shares ± confirmed settlements ± opening balances`. Balances in a group always sum to 0.
- **One currency per group**: EUR, USD, GBP, PKR, AED, CHF. Changing currency converts every expense, item, payment and opening balance in **one transaction**, re-splitting each with `allocate`, and stores the rate used. Figures may differ by ≤1 cent from old × rate.
- FX rates in `FxRate` table refreshed **daily** by a Celery beat task (Celery uses RabbitMQ as its broker). Prototype demo rates per EUR: USD 1.09, GBP 0.86, PKR 305, AED 4, CHF 0.95.
- Display: `Intl.NumberFormat('en-GB', {style:'currency'})`. Amount input accepts dot or comma, max 2 decimals.

**Trust / permissions**
- **Owner only**: edit name/currency, invite, remove members, withdraw invitations, set/edit opening balances, delete group. Others get **403** (DRF permission class). UI hides buttons only as a courtesy.
- **Friends only**: invitee must be a friend of the group **owner** (400 otherwise; 404 unknown username). Members need not be friends with each other.
- **Consent to join**: invitation → invitee must accept. Pending invitees are **not** members, can't be payers, can't be in splits, can't add expenses or chat.
- **Removal needs no consent** but is refused while the member has a non-zero balance (incl. opening balance) or if fewer than 2 people would remain. Removed members with history stay as **former members**.
- **Any member adds expenses** (records `added_by`). Only `added_by` or the owner can delete (403 otherwise).
- **A payment claim is not a fact**: "I paid" creates a `pending` Payment; balances only move when the **recipient confirms**, which creates a `Settlement`. Recipient can reject; payer can cancel. Only recipient may confirm/reject (403).
- **Friend requests**: one open request per pair; refuse self, unknown, already friends, duplicate. Only recipient answers; sender can cancel. Removing a friend doesn't affect shared groups.
- **Chat**: friend chat needs friendship, group chat needs current membership — checked on every send **and** every socket room join.

**Opening balances**
- Set per member by owner, in group currency, signed, stored **against the owner** (owner takes opposite side so sums stay 0). Positive = owner owes member. In UI: "Owes you" / "You owe" + amount; empty or 0 = none. Edit replaces (not adds). Shown as an "Opening" line in Balances; included in Settle up and removal checks. Stored on `GroupInvitation`, copied to `GroupMember` on accept.

**Idempotency & events**
- Create calls (expenses, payments, settlements, chat messages) send an `Idempotency-Key` header; unique constraint on `(user, idempotency_key)`; a retry returns the first result.
- Publish RabbitMQ events **after the transaction commits** (`transaction.on_commit`). Consumers are idempotent (skip already-processed messages); repeated failures go to the DLQ after a few retries.
- Concurrency: `select_for_update` or a version column; conflicts return 409 and the app refetches.

**Offline = works, syncs when back online** (this replaces the guide's and the prototype's read-only offline rule)
- Without a connection users can read everything (persisted TanStack Query cache) and keep using the everyday actions. They are saved on the phone and sent automatically when the connection returns:
  - **Queued offline:** add expense (manual, items, all split types; not receipt scan), delete expense, chat messages, settle up (`I paid`, `Cancel request`, `Confirm received`, `Not received`), accept/decline friend requests and group invitations.
  - **Online only** (control disabled offline, tap shows the banner): log in, sign up, Google, log out, receipt scan, avatar change, create/edit/delete group (invites, removals, opening balances, currency, AI switch), send/cancel a friend request, remove a friend, `@split`, AI suggestion Add/Dismiss. These need a live server check or a file upload, or they change other people's money.
- How: NetInfo → TanStack `onlineManager`; queued writes are TanStack mutations that pause offline, persisted to AsyncStorage (with `setMutationDefaults` so they survive an app restart) and resumed in order. No extra library. Each carries its `Idempotency-Key` from the moment it is created, so a replay after a dropped response never doubles a row.
- The phone shows queued items at once: optimistic rows/bubbles tagged `Pending sync` / `Waiting to send`, and balances recomputed locally with the TypeScript `allocate`/`simplify` (marked as including unsynced changes). The server stays the source of truth.
- Reconnect: our own WebSocket hook with exponential backoff (1s, 2s, 4s, capped), then `GET /api/events?since=<lastSeq>` to catch up, then replay the queue **one at a time, oldest first** (an add before its delete), then refetch balances.
- The server re-validates every replayed write as if it were new (membership, permissions, payment state, group currency). A rejected item is **not** dropped silently: it stays visible marked `Couldn't sync` with the reason, and the user can edit it (expenses open Add expense prefilled) or discard it. Typical rejections: removed from the group (403), payment already cancelled/confirmed by the other side (409), group currency changed while offline (409, amount must be re-entered in the new currency), expense already deleted (404, treated as done).
- Queued items belong to the logged-in user; logging out needs a connection, so the queue has always synced (or shown its failures) first.
- Connection status in header (a dot and a word): **Live** (green), **Offline** (red), **Reconnecting** (amber).

## 5. Data model

| Entity | Key fields | Notes |
|---|---|---|
| User | id, username, email, full_name, password (hashed), google_sub, avatar_url, avatar_color | username & email unique at DB level |
| FriendRequest | from_user, to_user, status, created_at | pending / accepted / declined / cancelled; one open per pair |
| Friendship | user_a, user_b, created_at | stored once with ordered ids, queried both ways |
| Group | id, slug, name (≤40), currency, creator | one socket room each |
| GroupMember | group, user, joined_at, left_at, opening_balance_cents | left_at set = former member |
| GroupInvitation | group, invitee, invited_by, status, opening_balance_cents, created_at | pending / accepted / declined / cancelled |
| Expense | group, payer, added_by, description (≤60), amount_cents, split_type, source, created_at, idempotency_key | split_type: equal / exact / percent / shares; source: manual / receipt_scan |
| ExpenseItem | expense, name (≤40), price_cents | optional; items sum ≤ amount; remainder shown as "Tax, tip and other" |
| Split | expense, member, share_cents | rows sum to amount_cents |
| Payment | group, from_member, to_member, amount_cents, status, idempotency_key | pending / confirmed / rejected / cancelled |
| Settlement | group, from_member, to_member, amount_cents, created_at, idempotency_key | created only on payment confirm; moves balances |
| Receipt | user, image, status, parsed_json, expense | uploaded → parsed / failed; stored privately |
| ChatMessage | room, sender, body (≤500), created_at, idempotency_key | unique (sender, idempotency_key) |
| ChatReadMarker | user, room, last_read_at | drives unread counts |
| FxRate | base, quote, rate, fetched_at | daily refresh |
| LedgerEntry | group, kind, payload, created_at | append-only, written by consumer for every event |

## 6. Core algorithms (identical in Python and TypeScript, to the cent)

```python
def allocate(total_cents: int, weights: dict[str, int]) -> dict[str, int]:
    total_w = sum(weights.values())
    shares, remainders = {}, []
    for i, (member, w) in enumerate(weights.items()):
        q, r = divmod(total_cents * w, total_w)
        shares[member] = q
        remainders.append((-r, i, member))  # biggest remainder first, then list order
    leftover = total_cents - sum(shares.values())
    for _, _, member in sorted(remainders)[:leftover]:
        shares[member] += 1
    return shares

def simplify(balances: dict[str, int]) -> list[tuple[str, str, int]]:
    # Greedy: largest debtor pays largest creditor until everyone is square
    creditors = [[m, c] for m, c in balances.items() if c > 0]
    debtors = [[m, -c] for m, c in balances.items() if c < 0]
    payments = []
    while creditors and debtors:
        creditors.sort(key=lambda x: -x[1]); debtors.sort(key=lambda x: -x[1])
        (c_id, c_amt), (d_id, d_amt) = creditors[0], debtors[0]
        amount = min(c_amt, d_amt)
        payments.append((d_id, c_id, amount))
        creditors[0][1] -= amount; debtors[0][1] -= amount
        if creditors[0][1] == 0: creditors.pop(0)
        if debtors[0][1] == 0: debtors.pop(0)
    return payments
```

**Split types**
| Type | Input | Rule |
|---|---|---|
| Equal | tick who's included | `allocate(total, {m:1})` |
| Exact | amount per person | must sum to total ("X left to assign" / "X over the total") |
| Percent | % per person, 2 decimals (stored as basis points) | must total 100% then `allocate(total, bp)`; default 25% each for 4 |
| Shares | count 0–9 per person (− / + buttons) | `allocate(total, counts)`; at least one > 0 |

Switching split type keeps what was typed in each mode.

**Seed / test data — Lisbon Trip (EUR, owner = you)**: Airbnb 380.00 Hamza equal-all; Airport taxi 36.00 You equal-all; Rental car 96.00 Bilal shares 2:1:1:2 (You, Hamza, Sara, Bilal); Dinner at Time Out Market 114.60 Sara exact 32.00/28.60/24.00/30.00 (6 items = 108.80, +5.80 tax/tip); Groceries 42.75 Bilal equal You/Sara/Bilal (7 items); Tram passes 24.80 You equal-all; Surf lesson 120.00 Sara percent 30/20/20/30; Coffee 11.80 Hamza equal-all; Settlement Bilal → Hamza 40.00.
Expected net: You −166.60, Hamza +170.05, Sara +43.20, Bilal −46.65. `simplify` → You pays Hamza 166.60, Bilal pays Sara 43.20, Bilal pays Hamza 3.45. EUR→GBP at 0.86: total 825.95 → 710.33, You −143.29.
Other seed groups: Lahore Weekend (PKR, owner you, members Omar, Ayesha), Flat 4B (GBP, owner Sara, members you, Zainab). Use for the Django seed command and tests.

## 7. API, events and real-time

**REST endpoints** (JWT auth; slug or id for groups)
- Auth: `POST /api/auth/register`, `POST /api/auth/login` (generic 401), `POST /api/auth/google` (200 existing / 202 needs username), `POST /api/auth/google/complete`, `POST /api/auth/refresh`, `POST /api/auth/logout` (revokes refresh), `GET /api/auth/me`
- Users: `GET /api/users/username-available?username=`, `GET /api/users/lookup?username=` (404 unknown)
- Profile: `POST /api/me/avatar`, `DELETE /api/me/avatar`
- Friends: `GET /api/friends?query=` (owner's friends only), `DELETE /api/friends/{user}`, `POST /api/friends/requests`, `POST /api/friends/requests/{id}/accept|decline`, `DELETE /api/friends/requests/{id}`
- Groups: `GET/POST /api/groups`, `GET/PATCH/DELETE /api/groups/{id}`, `POST /api/groups/{id}/invitations`, `DELETE /api/groups/{id}/members/{user}`, `PUT /api/groups/{id}/members/{user}/opening-balance`
- Invitations: `GET /api/invitations`, `POST /api/invitations/{id}/accept|decline`
- Expenses: `GET/POST /api/groups/{id}/expenses`, `DELETE /api/groups/{id}/expenses/{eid}`
- Payments: `POST /api/groups/{id}/payments`, `POST .../payments/{pid}/confirm|reject`, `DELETE .../payments/{pid}` (payer cancels)
- Balances: `GET /api/groups/{id}/balances` (net + suggested payments + pairwise debt count)
- Receipts: `POST /api/receipts` → **202 Accepted**
- Chat: `GET /api/chats/{room}/messages` (cursor paging), `POST /api/chats/{room}/messages`, read-marker endpoint. Paths: `/api/chats/friends/{user}/messages`, `/api/chats/groups/{slug}/messages`
- Catch-up: `GET /api/events?since={seq}`
- Health: `GET /api/health`

**RabbitMQ topic events**: `expense.created`, `expense.deleted`, `payment.requested|confirmed|rejected|cancelled`, `invitation.created|accepted|declined`, `member.removed`, `group.created|updated|deleted|currency_changed`, `friend.requested|accepted|declined|removed`, `chat.message`, `profile.updated`, `receipt.uploaded`, `receipt.parsed`. Consumers: balances, push, ledger, receipts (OCR), chat fan-out. The daily FX refresh is a Celery beat task.

**WebSockets (Django Channels)**
- One socket per app session at `ws://<host>/ws/?token=<access JWT>`. A small JWT auth middleware verifies the token in `connect()` and closes with an error code if invalid. Membership/friendship is checked before every `group_add`.
- On connect the consumer joins `user.<id>` and every `group.<slug>` the user belongs to. Chat rooms are joined/left when a chat screen opens/closes (client sends `{"type":"join","room":...}` / `leave`).
- Channels groups (= Socket.io rooms): `group.<slug>` (group updates + group chat), `chat.<userA>-<userB>` (sorted usernames, friend chat), `user.<id>` (personal frames). Names must stay ASCII letters, digits, `-`, `_`, `.` and under 100 chars.
- Every frame is JSON `{"type": "<frame>", "data": {...}, "seq": <n>}`. The client keeps the last `seq` for `GET /api/events?since=`.
- RabbitMQ consumers (sync code) broadcast with `async_to_sync(channel_layer.group_send)(room, {...})`.
- Client: one `useSocket` hook owns the connection, updates the connection state in Zustand (`live` / `offline` / `connecting`), reconnects with backoff, and routes frames to TanStack Query cache updates.
- Frames: `expense_added`, `balance_updated`, `payment_requested`, `payment_confirmed`, `payment_rejected`, `invitation_received`, `member_joined`, `invitation_declined`, `group_updated`, `group_deleted`, `friend_request`, `friend_accepted`, `friend_declined`, `chat_message`, `typing` (expires after a few seconds), `receipt_parsed` (to uploader only), `profile_updated`.
- On a frame the app updates the TanStack Query cache, shows a banner, highlights the row and counts the changed balance to its new value.
- Phones with no socket get an **Expo push** (deep-links into the screen).

**Flow recap — adding an expense**: optimistic row with "Pending sync" → `POST` with Idempotency-Key → one transaction writes Expense + Splits + Items + ledger → on commit publish `expense.created` → consumers recompute balances / push / ledger → `expense_added` + `balance_updated` to `group.<slug>` → every phone updates. Offline, the same POST waits in the queue and is sent on reconnect with the same key. If the server rejects it, the row stays marked `Couldn't sync` with Edit / Discard.

**Receipt scan**: pick/take photo → upload `POST /api/receipts` (202) → `receipt.uploaded` → OCR worker extracts merchant, item lines, prices, sanity checks → `receipt.parsed` → `receipt_parsed` frame → items fill in one by one, total follows, description filled with merchant if empty. Nothing is saved until user presses Add expense (source = receipt scan). Photo stored privately with size/type checks, deleted after parsing unless kept.

## 8. Mobile app — screens & behaviour

**Navigation (Expo Router)**
- `(auth)` group: Landing, Log in, Sign up (+ Google username step). Root layout reads JWT from SecureStore: no valid token → `(auth)`, valid → tabs. Expired access → refresh; refresh fails → logout to landing.
- After any login/sign-up → **Groups tab**.
- Tabs (5): **Expenses**, **Balances**, **Settle up** (badge: suggested payments), **Groups** (badge: pending invitations), **Friends** (badge: incoming friend requests).
- Sheets as Expo Router modals: Add expense, Expense detail, Add/Edit group, View details, Account sheet. Chat screens (friend & group) with drawers.
- Header: eyebrow + group name + currency tag, member avatar stack + total spent; right side: connection status, theme toggle (sun/moon), account avatar button.
- **Add expense** FAB only on Expenses tab; **Add group** FAB only on Groups tab. Add expense works offline (queued); Add group is greyed offline.

**Landing**: wordmark "SplitLive", theme toggle, headline "Keep a running tab with your friends", body copy, one receipt card from the seed data split between four friends, Sign up (primary), Log in.

**Log in**: email, password (eye show/hide), Log in, Continue with Google, sign-up link. Wrong pair → "That email and password do not match an account."

**Sign up validation** (client + server)
| Field | Rule | Message |
|---|---|---|
| Full name | ≥2 chars | Enter your full name. |
| Username | `^[a-z0-9_]{3,20}$`, unique, live hint | Use 3 to 20 letters, numbers or underscores. / @name is already taken. Pick another. / @name is available. |
| Email | valid, unique | Enter a valid email address. / An account with this email already exists. Log in instead. |
| Password | ≥8 chars | Use at least 8 characters. |
| Confirm | equals password | Confirm your password. / Passwords do not match. |

Google: new Google users choose a username, then account is created. Passwords hashed (PBKDF2/Argon2).

**Account sheet**: large avatar (camera badge), Change profile picture, Remove (if photo), name, username, email, friend & group counts, "Signed in with Google" badge, Log out (clears tokens, unregisters push token).

**Profile pictures**: default = first letter of full_name (uppercase) on a colour from 10 muted friend colours (stored as `avatar_color`, avoid repeats until all used), all with a white letter: `#A95A33, #8E6A14, #A84866, #3E5CC5, #2D7398, #2A7A73, #576274, #7A5A43, #8A3F5C, #4F6B2F`. None is green, red or amber, so a person's colour never reads as a balance. Upload: square crop + resize (~256px) → `POST /api/me/avatar`. Shown everywhere a person appears.

**Expenses tab**: your balance card (green owed / red owe, counts to the new value on change), history newest first grouped by day (Today, Yesterday, "Mon 3 Oct"). Row captions: *you lent* (green, total − your share), *you owe* (red, your share), *only you* (grey, total), *not involved* (grey, dash), settlement rows *settled / you paid / you got* (not tappable), "N items" in second line, amber **Pending sync** tag. Empty state when no groups.

**Expense detail**: amount, payer, time, split type, per-person shares, Items block + "Tax, tip and other" line, status (synced/pending), shares-add-up check, idempotency key, "Source: receipt scan", Added by. **Delete expense**: one tap (or swipe the row in the Expenses list), then an `Undo` banner for 5s (see "Destructive actions" in section 10); disabled with note unless you added it or own the group.

**Add expense** (validates live; Add expense enabled when valid, online or offline; offline it queues and syncs)
- Scan a receipt card, Total (group currency), Description (≤60, required) + quick labels (Dinner, Taxi, Groceries, Tickets, Coffee), items (dashed "Add item" bar, unlimited, name ≤40 + price, remove x).
- **Auto total**: total follows item sum ("Total follows your N items"). **Manual total**: typing takes over; if items < total → "Items add up to X. The other Y is not itemised (tax, tip)." + **Use items total** button. Clearing the box returns to auto.
- Paid by chips (default You), split type tabs, split rows, status line.
- Status messages: Enter an amount or add items · Enter a total or use the items total · Add a description · Add a price for X · Check the price of X · Items add up to X, more than the total · Pick at least one person · X left to assign / X over the total · X% left to assign / X% over 100% · Check Name's amount / percentage · Give at least one person a share · **Splits add up to X** (green, valid).
- Scan UI: thumbnail, "Uploading" → "Reading the receipt" → "Found N of M items" + progress bar, newest row highlighted; then "Read N items from <Merchant>", Scan again (adds items), Remove photo (keeps items). All fields editable.

**Balances tab**: each person sorted most owed → most owing, net (+green / −red), bar on shared scale with centre zero line, Paid / Share / Settled / Opening lines, check line "Balances sum to 0.00".

**Settle up tab**: summary "N debts become M payments", payment cards (ink outline if it involves you), **I paid [name]** (payer only) → dashed "Waiting for confirmation" card with Cancel request and disabled "Waiting for X to confirm"; **Waiting for you** section with Confirm received / Not received; cards between others say "Only A and B can settle this one"; Show the maths (one sentence per payment); "You are all square" when done.

**Groups tab**: pending invitation cards at top (inviter, group, opening balance, Accept / Decline). Group cards: Open tag on active group, currency tag, your position (You owe / You are owed / Settled up), member avatars, **Chat** button with unread badge, **Edit group** (owner) or **View details** (read-only, "Created by X. Only they can edit it."). Tapping a card opens the group on Expenses/Balances/Settle up.

**Add / Edit group**: name (≤40), currency chips, friend search (friends only, "@" prefix, Enter works) + suggestions, members list with Creator tag, "To be invited" / "Waiting to accept" tags, cancel invitation x, remove member x (refused with message if balance ≠ 0 or < 2 left), per-person opening balance controls (Owes you / You owe + amount). On currency change show rate + converted total note before saving. Create group disabled until name + ≥1 invitee; Save disabled until changed. Delete group: two taps (the only two-tap action). No friends → invite box replaced by "Add friends" link to Friends tab. Errors: "@x is not your friend yet. Add them in Friends first." / "No friend matches that." / "No user with the username @x."

**Friends tab**: username box + Add friend, suggestions chips, incoming request cards (Accept/Decline), Sent requests (Waiting to accept + cancel x), friends list (avatar, name, @username, last message or "Say hello", bold when unread, cobalt unread badge, Remove with one tap or a swipe, then Undo). Tapping a row opens chat. Errors: No user with the username @x / @x is already your friend / You already sent a request to @x / That is your own username.

**Chat** (friend & group, text only)
- Inverted FlatList, KeyboardAvoidingView composer, max 500 chars, blank not sendable, Send ink when there's text, grey when empty, Enter sends. Offline, Send still works and the message waits to send.
- Optimistic bubble "Sending…" → "Sent" (offline: "Waiting to send", then sent automatically on reconnect; rejected: "Not sent" with Retry / Delete) (client id = idempotency key). Theirs left (card), yours right (ink). Time under last bubble of a run. Group chat shows sender name above first bubble and picture beside last bubble of a run. Typing indicator (with names in groups).
- Text rendered as plain text (escaped). Offline banner: messages send when you reconnect.
- Opening a chat loads latest page, joins room, posts read marker (clears unread). Messages elsewhere → banner + unread badge.
- Friend drawer (tap title): picture, name, username, friends since, shared groups — **no email**. Group drawer: your balance in this group (live), members (owner first, then alphabetical by full name), Owner / You tags, Open group button.

**Banners (toasts)**: drop in at top, hide after ~5s, tap opens related item.

## 9. Design system (fluid)

Visual source of truth: `.docs/SplitLive-Design.html` (screens, tokens, rules). It replaces the look of `.docs/SplitLive.html`; behaviour and wording still come from the prototype and section 10. Direction set with unslop and cross-checked with taste-skill and ui-ux-pro-max. Motion and materials follow the **apple-design** skill (Designing Fluid Interfaces): read it before building any transition, gesture or sheet. In React Native, use Reanimated + Gesture Handler (the `expo:expo-animation` skill shows how). That skill's web examples don't apply.

- **Direction:** a running tab between friends that feels alive. Soft lifted surfaces, glass chrome floating over content, motion that follows your finger. Character: calm, quick, friendly. Keep it simple: the rich moments are the split bar and the balances chart; everything around them stays quiet.
- **Signature: the split bar.** A capsule cut into one segment per person, sized by their share, in their friend colour, 3px gaps. It appears on the landing card, Add expense (above the split rows), expense detail (under the paid-by line, 12 tall) and AI suggestion cards, and its segments spring to new widths when the split changes. Nowhere else.
- **Colour roles:** surfaces are clean neutrals with a breath of warmth, never a colour of their own. **Ink** is the primary action. **Cobalt** marks what needs you: unread and tab badges, links, focus rings, the open group outline, the live row flash. **Green / red / amber** carry meaning only (owed / owe and errors / pending). **Friend colours** only in avatars and the split bar. No gradients, glows, coloured shadows or violet anywhere.
- **Fonts:** Onest (all UI text; 400 body, 500 titles and buttons, 600 only for the wordmark) and JetBrains Mono (every amount, time and count, tabular). Tracking tightens as size grows (-0.02em from 24px up, 0 for body); respect the phone's text size setting. Sentence case everywhere: no uppercase tracked labels, no italics.
- Put all colours in the **theme tokens** (NativeWind CSS variables in `global.css`, used by Gluestack), with a light and a dark set. Theme toggle stored in AsyncStorage (key `sl-theme`, `light`/`dark`); default follows `useColorScheme`. No per-screen dark styles. Every text colour below passes 4.5:1 on bg, card and raised.

| Token | Light (daylight) | Dark (night) |
|---|---|---|
| bg | #F4F4F2 | #0E0E10 |
| card (lifted surfaces, sheets, inputs) | #FFFFFF | #1B1B1F |
| raised (tracks, disabled fills) | #EAEAE6 | #28282D |
| sel (secondary buttons, chips, active tab, resolved rows) | ink at 7% | ink at 10% |
| glass (tab bar, chat composer; with 24px blur) | #FFFFFF at 72% | #1E1E22 at 72% |
| glass-edge (1px inner edge of glass) | #FFFFFF at 60% | #FFFFFF at 8% |
| ink (text, primary button fill) | #17171A | #F3F3F4 |
| on-primary (text on primary button) | #FFFFFF | #0E0E10 |
| ink-2 (secondary text) | #52525A | #ABABB3 |
| muted (meta, captions, icons) | #66666E | #8F8F97 |
| line (row dividers only) | ink at 8% | ink at 7% |
| line-strong (dashed draft cards, grabber) | ink at 14% | ink at 14% |
| accent (cobalt fill: badges, focus ring, outline) | #2F54EB | #4A67F0 |
| accent-text (links) | #2F54EB | #8FA3FF |
| accent-soft (row flash, new scanned item) | #E8EDFE | #1C2342 |
| pos (owed to you, confirmed, live dot) | #17703F | #56C48E |
| pos-soft | #E3F1E8 | #13261C |
| neg (you owe, errors, delete) | #B93C27 | #F07A66 |
| neg-soft | #F8E6E2 | #2D1915 |
| warn (pending, reconnecting, syncing) | #8A5A06 | #E3A94F |
| warn-soft | #F7EDD6 | #2B2212 |

**Component rules**
- **Spacing:** 4px grid. Page edge 16, card padding 16–20, list rows 64 tall, gaps inside a group smaller than between groups.
- **Shape:** continuous (squircle) corners. Cards 22, money cards (balance, expense detail, landing) 24, bottom sheets 32 (top corners), inputs 16, tags 8. Buttons, chips, the segmented control, the tab bar, badges and avatars are capsules or circles. Min touch height 44; small buttons 36.
- **Depth by lift, not lines:** light = a soft two-layer neutral shadow (`0 1px 2px` ink 4% + `0 4px 16px` ink 5%), no border. Floating things (FAB, tab bar, toasts) `0 2px 6px` ink 6% + `0 12px 32px` ink 12%. Dark = surface steps plus a faint top highlight (white 4%), no shadows except under floating things. Hairlines only between list rows, inset to start after the avatar.
- **Glass:** the tab bar and chat composer are glass (`expo-blur` BlurView + the glass token + glass-edge), with content scrolling underneath. Never put glass on glass. Header stays solid bg. With the reduce-transparency setting, glass becomes solid card.
- **Buttons:** primary = ink capsule with on-primary text (50 tall). Secondary = sel fill, ink text, no border. Destructive confirm = neg text on neg-soft. Disabled = 45% opacity; the disabled Add group FAB turns `raised` with `muted` text. FAB = ink capsule (plus icon + label) floating 16 from the right, above the tab bar.
- **Header:** eyebrow (13, muted), title (24, 500, -0.01em) with the currency as plain mono text, member stack + sub line. Solid bg, no bottom border. Connection status is a dot and a word, no pill: Live (pos), Reconnecting and Syncing (warn), Offline (neg), plus ` · N to sync` while the offline queue has items. The dot never pulses. `Couldn't sync` tag = neg text on neg-soft, radius 8.
- **Tab bar:** a floating glass capsule, 12 from the sides and 14 from the bottom (plus the safe area). Icons 22, labels 10. Active = ink icon and label on a sel capsule that slides between tabs with a spring; inactive = muted. Badges = cobalt with white mono number. Screen content gets bottom padding so the last row can scroll clear of it.
- **Rows and captions:** captions above the amount are small sentence-case labels (`You owe`, `You lent`, `Settled`) coloured with the amount. Pending sync = small warn text on warn-soft, radius 8.
- **Chips and segmented control:** chip = sel capsule; selected chip = ink with bg-coloured text. Segmented control = sel capsule track, selected segment = card capsule with a soft shadow that slides with a spring.
- **Inputs:** card fill with the soft shadow, radius 16, 50 tall; focus = 2px cobalt ring.
- **Group card:** the open group gets a 2px cobalt outline and an `Open` label in accent-text. Unread counts on Chat are cobalt badges.
- **Settle up:** a payment that involves you gets a 2px ink outline. "Waiting for confirmation" stays a dashed line-strong card (radius 22).
- **Balances chart:** 10px capsule track on raised with a centre line; pos bars grow right, neg bars grow left, width = |net| / max|net| × 50%, springing out from the centre. Paid / Share / Settled / Opening meta in 12px mono muted.
- **Chat:** bubbles radius 20 with the tail corner at 6. Mine = ink fill with on-primary text; theirs = card with the soft shadow. Send = ink circle (raised and muted when disabled). Pending bubble at 65% opacity. Day separators are centred muted text. An expense posted in chat shows as a small card.
- **AI layer (Phase 2):** the AI gets no look of its own. No sparkles, gradients or glows; this overrides the sparkle icon and avatar named in guide 10.5. SplitLive's avatar is the app mark (ink rounded square, radius 7), so it never reads as a person. A suggestion card is a dashed line-strong card, radius 22 (a draft, like "Waiting for confirmation"). It holds:
  - mark + `SplitLive · time`
  - the 10.5 question
  - the split bar plus allocate shares as avatar + mono amount
  - Add (primary sm) + Dismiss (secondary sm) for the payer, only Dismiss for an author who is not the payer, `Waiting for Name` for others

  Resolved cards collapse to one sel-filled row: `Added by Name` with a check icon, or muted Dismissed / Expired at 60%. Assistant bubble = theirs style with every amount in mono and the footer `Numbers from this group's ledger`. "SplitLive is thinking" goes in the typing slot, with no animated dots. The Edit group `AI suggestions` row is a card with a 44×26 switch (on = ink track; the white knob springs across).
- **Responsive on every device** (NativeWind):
  - Works from small phones (320 wide) to tablets and Expo web: layouts use flex, `flex-1`, `w-full`, `min-w-0` and `shrink`, never fixed screen widths or heights; long names truncate (`numberOfLines`) instead of pushing amounts off screen.
  - On wide screens content sits in a centred column (`w-full max-w-[560px] self-center`, sheets too); use `sm:`/`md:` variants only for that kind of change.
  - Safe areas via `react-native-safe-area-context` (notch, home bar, tab bar offset). Text scales with the phone's font size, so text rows use `min-h` not fixed `h`. Portrait only (app.json).
  - Check each screen on Expo web at 320, 375, 430 and 768 wide before calling it done.
- **Every screen has all its states.** Each list, card and form ships with its empty, loading, error and offline versions in the markup (rule 8), not only the happy path:
  - **Empty:** a short title + one line from section 10 (e.g. `No groups yet`), plus the next-step button where the prototype has one. Never a blank screen.
  - **Loading:** skeleton rows in `raised` shaped like the real content (no spinners on lists, no looping shimmer); small spinner only inside a pressed button, which stays disabled.
  - **Field errors:** the message under the field in `neg` 13px, the input gets a 2px `neg` ring instead of cobalt; status lines turn `neg` when invalid, `pos` when valid.
  - **Request errors:** a banner (toast) with a plain sentence; screen-level failures (403, 404, server down, no network on first load) show a centred card with a short title, one line and `Try again`. Never show raw errors, stack traces or server details.
- **Toast/banner:** looks like a push notification: a card (radius 22) with the floating shadow, avatar or icon on the left. It springs down from the top, can be swiped up to dismiss (following the finger) and leaves the way it came.
- **Icons:** `lucide-react-native` (approved), 18 in rows and buttons, 22 in tabs, stroke 1.5, coloured with their text role, never their own colour. Tabs: receipt, bar chart, arrows left-right, users, user-plus.
- **Avatar sizes:** 24 (sm), 36 (default), 48 (lg, chat header), ~84 (xl, account). Stacks overlap by 6 with a 2px bg-coloured ring; overflow shows `+N`. Header stack max 5, group card max 4, chat header max 3.
- **Motion (apple-design rules):**
  - **Springs, not timing curves,** so every motion can be grabbed and reversed. Use Reanimated `withSpring` with `dampingRatio` + `duration`:
    - default `dampingRatio: 1, duration: 350` (no bounce);
    - bounce (`dampingRatio: 0.8, duration: 300`) only when a gesture threw something, e.g. a sheet released with a flick.
  - **Response:** feedback on press-in, not release; press = scale 0.97 at once, springing back on release.
  - **Direct manipulation:** sheets, drawers and toasts follow the finger 1:1 (keep the grab offset). On release they continue at the finger's velocity, snap to the point nearest the projected landing spot, and rubber-band past the edges.
  - **Spatial consistency:** things leave the way they came, and menus and sheets grow from what opened them.
  - **Live updates:** new rows flash accent-soft and fade (~2.4s). A changed balance counts to its new value. Split bar segments and balance bars spring to new widths. The scan progress bar fills as items arrive.
  - **Feedback:** light haptics only on commits (expense added, payment confirmed, switch flipped), fired on the same frame as the visual.
  - **Restraint:** no looping or pulsing motion.
  - **Accessibility:** with reduce motion, use short cross-fades instead of slides and springs.
- **Landing:** flat bg, no glows or tilted cards. Wordmark (a small ink rounded-square mark + "SplitLive"), headline, body, one money card from the seed data (Time Out Market dinner, split bar + four friends' shares), then Sign up (primary) and Log in (secondary).

## 10. Exact behaviour and wording (from the HTML prototype)

Use this wording in the app unless we decide otherwise. Dates and times use `en-GB` format: day labels `Today`, `Yesterday`, else `Mon 3 Oct`; times `HH:MM`.

**Amount input parsing** (port `normNum` / `parseCents`): trims spaces; accepts `12.5`, `12,5`, `1,234.56`, `1.234,56`, `1,234`; max 2 decimals; returns integer cents or invalid. Percent input (`parseBp`): up to 3 integer digits + 2 decimals, stored as basis points (100% = 10000).

**Header by tab**
- Group tabs: eyebrow `Group`, title = group name + currency tag, member stack, sub `4 members · €825.95 spent · 2 invited`.
- Groups tab: `Your groups` / `Groups` / `@username · N groups`. Friends tab: `Your network` / `Friends` / `@username · N friends`.
- No group: `No group yet` / `Create one in the Groups tab`.

**Expenses tab**
- Summary: `You are owed` / `You owe` / `You are all square` + amount, then `You paid X and your share is Y. The group spent Z.` + ` Your opening balance is ±W.` when set.
- Row: payer avatar, title, sub `Hamza paid €380.00 · 7 items · 14:05`, optional `Pending sync` tag. Settlement row: swap icon, `Bilal paid Hamza`, sub `Settlement · HH:MM`, caption `settled` / `you paid` / `you got` (green).
- Empty: `No expenses yet` — `Tap Add expense to log the first one.` No groups: `You are not in a group yet` — `Add friends first, then create a group, invite them and pick a currency.` + `Go to Groups` button.
- Feed = expenses + settlements sorted newest first, grouped by day.

**Expense detail**: big amount; `Paid by X · Mon 3 Oct, 14:05 · Equal split|Exact amounts|By percent|By shares`; Items block + `Tax, tip and other`; Split list (percent shows `· 30%`, shares shows `· 2 shares`); key/value list: Status (`synced`/`pending sync`/`couldn't sync` + reason), `Shares add up to X of Y`, Source `receipt scan` (if scanned), Added by, Idempotency key. Delete note when not allowed: `Only Sara, who added it and owns the group, can delete this expense.` or `Only X, who added it, or Y, the group owner, can delete this expense.` Offline: delete still works; the expense hides at once and is deleted on reconnect, or comes back with a banner if the server refuses.

**Destructive actions**: deleting an expense and removing a friend take one tap (or a swipe on the row), then hide the item at once and show a banner with `Undo` for 5s: `Expense deleted` — `<desc> · <amount>` · `Removed from friends` — `<Name>. Groups you share are not affected.` The request is only sent when the 5s pass without Undo (Undo just cancels it on the phone, no server call). An expense delete waits in the persisted queue, so it survives an app restart and works offline; removing a friend still needs a connection (section 4). If the server refuses, the item comes back with a banner. **Deleting a group is the only two-tap action** (`Tap again to delete the group and its N expenses`, resets after 3s), because it removes everyone's history and cannot be undone. No confirm dialogs.

**Add expense details**
- Sheet subtitle: `<Group> · <CUR>. Any member can add expenses.` Total field shows the currency symbol; description label `What was it for`, placeholder `Dinner, taxi, groceries`.
- Draft defaults: payer = you, Equal with all members ticked, Percent prefilled with an equal split of 100% via `allocate` (e.g. 33.34/33.33/33.33), Shares = 1 each. Split rows show each person's computed share live; Percent shows a preview even when not at 100%.
- Items: rows with no name and no price are ignored; a zero price is ignored; unnamed priced item becomes `Item N`. Enter in the last price field adds a new row. Enter in Total jumps to Description.
- Total modes: typing in Total → manual; clearing it and leaving the field → auto. Hints: `Type a total, or add items and it fills in.` · `Total follows your N items` · `Matches your items` (manual equals items) · difference text + `Use items total` link. Items header shows `N items · €X`.
- Offline status: `You are offline. This expense will sync when you reconnect.` (Add expense stays enabled when the form is valid.)
- On save: close sheet, switch to Expenses tab, add optimistic row (highlighted), banner `Expense added` — `<desc> · <amount>`, scroll to top.

**Receipt scan UI**: scan card `Scan a receipt` — `Take a photo and the items fill in`. Phases and progress: `Uploading the photo` (10%) → `Reading the receipt` (30%) → `Found N of M items` (30–95%) → `Read M items from <Merchant>` (100%) with `Check the items below. You can edit any of them.` Scanning switches the total to auto, removes empty item rows first, appends scanned items (Scan again appends more), converts prices to the group currency, fills description with merchant only if empty, and marks the draft as scanned. Offline: banner `Receipt reading needs a connection` — `Add items by hand, or try again when you are back online.`

**Balances tab**: title `Balances`, sub `Net position after recorded payments. Bars share one scale.` Current members sorted by net (most owed first). Bar width = |net| / max|net| × 50% from the centre. Meta line: `Paid X`, `Share Y`, `Settled paid|got Z` (only if non-zero), `Opening ±W` (only if set). Footer: `Check: balances sum to €0.00` (sum includes former members).

**Settle up tab** (sections in this order)
1. Summary: `6 pairwise debts reduce to 3 payments. A payment only counts once the person receiving it confirms.` (pairwise count includes opening balances).
2. `Waiting for you`: `Hamza says they paid you. Confirm only if the money has arrived.` → `Confirm received` / `Not received`.
3. `Waiting for confirmation` (dashed card): `You said you paid Hamza. Waiting for Hamza to confirm. Balances change only after that.` + `Cancel request` for the payer.
4. `Suggested payments`: `You pay Hamza.` + `I paid Hamza` (amount = suggested amount); if a request is already out, disabled `Waiting for Hamza to confirm`. If you're the recipient: `Hamza says when they have paid. You then confirm that it arrived.` (or `Confirm it in the box above.`). Others: `Only Bilal and Sara can settle this one.`
5. `Show the maths`: one line each — `You owe the most (€166.60) and Hamza is owed the most (€170.05), so you pay Hamza €166.60.`
- Only one pending request per (payer, recipient) pair. Empty: `Everyone is settled up` — `New expenses will bring suggested payments back here.`
- Settle up badge = suggested payments + incoming requests not already in the suggestions.
- Banners: `Sent for confirmation` — `Hamza has to confirm before balances change.` · `Payment confirmed` — `Omar paid you PKR 3,266.66. Balances updated.` · `Marked as not received` · `Request cancelled` — `Nothing changed in the balances.` · payer side: `Hamza confirmed your payment` / `Hamza says it has not arrived`.

**Groups tab**
- Intro `Each group has its own members and currency. Tap a group to open it.` Sections `Invitations` then `Your groups`.
- Invitation card: `Omar invited you` + currency tag, `<Group>. You only join if you accept.`, optional `Opening balance set by Omar: you owe Omar AED 25.00`, `Accept` / `Decline`. Accepting adds the group at the top and shows `You joined <Group>` — `Created by Omar. Tap to open.`
- Group card: name, currency tag, `Open` tag on the active group, caption `you are owed` / `you owe` / `settled up` with amount (or `—`), avatar stack (4), `N members · M invited`; footer `Created by you|Created by Sara`, `Chat` (+ unread), `Edit group` | `View details`.
- Tapping a group sets it active and opens the Expenses tab (socket leaves old group room, joins new).
- Empty: `No groups yet` — `Add some friends, then tap Add group to create your first one.`

**Add / Edit / View group sheet**
- Subtitles: add `Pick a name, a currency and which friends to invite.` · edit `Only you can change this group.` · view `Created by Sara. Only they can edit it. Everyone in it can add expenses.` Default currency for a new group: EUR. Name placeholder `Lisbon Trip, Flat 4B`; invite placeholder `search your friends`.
- Note under invite box: `You can only invite your friends. They join when they accept. Removing someone needs no approval.` Suggestions: up to 6 friends not already in/invited, filtered by username or name; `No friend matches that.` / `All your friends are already in this group.` / `You have no friends yet.` + `Add friends first` link.
- Invite errors: `No user with the username @x. Check the spelling.` · `@x is already in this group.` · `@x has already been invited.` · `@x is not your friend yet. Add them in Friends first.`
- Members list label `Members (N) · M invited`; creator shows `Creator` tag and no controls; others get remove x + opening controls (`Owes you` / `You owe` + amount); invitees show `To be invited` (new, not saved) or `Waiting to accept` + cancel x. View mode shows `Opening balance: Omar owes you PKR 5,000.00` read-only.
- Status line: `Give the group a name` · `Invite at least one friend` · `Check the opening balance for X` (red) · `No changes to save` · `Ready to create` / `Changes ready to save` (green) · offline `You are offline. Reconnect to save group changes.` · view `Only Sara can change this group.`
- Removal errors: `A group needs at least two people, counting invited ones.` · `Hamza is owed €170.05. Settle up before removing.` / `Omar owes PKR 5,000.00. Settle up before removing.`
- Currency change preview box: `Existing amounts will be converted` — `1 EUR = 0.8600 GBP. 8 expenses and 1 payment convert. Total spent €825.95 becomes £710.33.` Rate shown with 4 decimals if < 10, else 2. Switching currency in the form also converts the opening amounts typed in the boxes.
- On save (edit): removed members who have history become former members; pending payments involving removed members are dropped; former members' opening balances are kept (converted on currency change); banner `Group updated` — notes like `renamed, 2 people invited, 1 member removed` or `Converted to GBP.` On create: banner `Group created` — `4 invitations were sent. Tap to open.`, switch to Groups tab. On delete: active group falls back to the first remaining group; banner `Group deleted`.
- Invite response banners for the owner: `Omar joined Weekend Camp` — `They accepted your invitation.` / `Omar declined Weekend Camp`.

**Friends tab**
- Intro: `Add the people you share costs with. Tap a friend to chat. Only your friends can be invited to your groups. Members of a group do not have to be friends with each other.`
- Add box `Add a friend` (`@` prefix, placeholder `username`); up to 5 suggestion chips (not friends, no open request either way), filtered as you type.
- Errors: `Type a username first.` · `That is your own username.` · `No user with the username @x. Check the spelling.` · `@x is already your friend.` · `You already sent a request to @x.` · `@x already sent you a request. Accept it below.`
- Sections: `Friend requests` (card: name, @username, `wants to be your friend. Accepting lets you invite each other to groups.`, Accept/Decline) → `Sent requests` (`Waiting to accept` + cancel x) → `Your friends (N)`.
- Friend row: avatar, full name, @username, preview (`You: …` for own last message, `Say hello` if none, bold when unread), cobalt unread badge, `Remove`.
- Banners: `Friend request sent` — `<Name> has to accept it.` · `You and Hamza are friends` — `You can invite them to a group.` · `Hamza is now your friend` · `Removed from friends` — `<Name>. Groups you share are not affected.` (with `Undo`, 5s)
- Empty: `No friends yet` — `Search for a username above. Once they accept, you can invite them to a group.`

**Chat details**
- Chat keys: `u:<username>` (friend), `g:<groupId>` (group). If the friendship/membership no longer exists, the open chat closes; opening shows `Chat is not available` — `You can chat with friends and with members of your groups.`
- Message runs: a new run starts when the sender changes, the gap is > 5 minutes, or the day changes. Day separators as centred muted text. Time (and `Sending…`/`Sent` for own) under the last bubble of a run.
- Placeholder `Message <FirstName>` or `Message <Group name>`; offline placeholder unchanged. Offline banner `You are offline. Messages will send when you reconnect.`; reconnecting banner `Reconnecting…` (amber). Empty `No messages yet. Say hello to <Name>.`
- Opening a chat clears its unread count and focuses the composer. Incoming message in another chat: unread +1 and banner `<Name>` (or `<Name> in <Group>`) with the text; tapping opens that chat.
- Group drawer balance text `Your balance in this group, after all expenses and payments.`; friend drawer `Friends since 3 Oct 2026`, `Groups in common` (or `None yet`).

**Auth details**
- Landing copy: headline `Keep a running tab with your friends`, body `Trips, flats and team lunches. Everyone sees each expense the moment it is added, and nobody has to chase anybody.`
- Login: `Welcome back` / `Log in to see your groups.`; errors `Enter a valid email address.`, `Enter your password.`. Sign up: `Create your account` / `It takes a minute. No card needed.`; empty username → `Choose a username.` Username hint when empty: `3 to 20 characters: letters, numbers or underscore.` Email is lowercased; email regex `^[^\s@]+@[^\s@]+\.[^\s@]{2,}$`. Enter in any auth field submits.
- Google new user screen: `One more step` / `Pick a username so friends can find you.`, shows Google name + email, username prefilled with the lowercased first name (add 2, 3… if taken), `Use a different Google account`.
- Offline on auth screens: `You are offline. Reconnect to log in.` / `…to create your account.`
- Banners: login `Welcome back, <First>` — `Here are your groups.` · sign up `Welcome to SplitLive, <First>` — `Add friends first, then create a group.` · Google `Signed in with Google` · logout `Logged out` — `See you soon.` (logout needs a connection).

**Account / avatar**: sheet title `Account`, subtitle `Signed in` / `Signed in with Google`; shows email, friends count, groups count. Avatar upload rules: image types only (`That is not a picture` — `Choose a JPG, PNG or WebP image.`), max 8 MB (`Picture is too large` — `Choose one under 8 MB.`), centre-crop to 256×256 JPEG. Banners `Profile picture updated` — `Your friends and group members see it now.` · `Picture removed` — `Your letter avatar is back.`

**Banners (toasts)**: one at a time, auto-hide ~5s. Tap actions: open an expense (switching group if needed), open a group, open Settle up for a group, open a chat, switch tab, or just dismiss.

**Connection behaviour**: on disconnect nothing is rolled back; a `pending` expense or `sending` message stays in the queue. Banner `You are offline` — `You can keep adding expenses and messages. They sync when you reconnect.` Tapping an online-only control → `You are offline` — `Reconnect to <action>. This needs a connection.` On reconnect: `Reconnecting…`, catch-up, replay the queue, then `Back online` — `3 changes synced · 2 updates while you were away` / `Everything is up to date`. If anything was refused: `1 change couldn't sync` — `Tap to see why.` (opens the item). Header while the queue has items: `Offline · 3 to sync`, then `Syncing` (warn) during replay.

**Seed data for dev**: users (username → full name): abdur Abdur Rehman, hamza Hamza Raza, sara Sara Khan, bilal Bilal Ahmed, zainab Zainab Noor, omar Omar Farooq, ayesha Ayesha Siddiqui, daniyal Daniyal Shah, maria Maria Costa, tariq Tariq Mahmood. Demo login `abdur@example.com` / `demo1234`. Abdur's friends: hamza, sara, bilal, omar, ayesha (zainab is in Flat 4B but not his friend). Seed a few chat messages in Lisbon Trip, Lahore Weekend and with Hamza/Sara.

## 11. Testing (must exist)

- `allocate`: 100.00 / 3 → 33.34/33.33/33.33; property test: shares always sum to total.
- Exact not summing / percent not 100 → rejected with left/over amount.
- `simplify` on Lisbon seed data → the three payments above; at most (non-zero people − 1) payments.
- Currency EUR→GBP→EUR: shares sum to totals, balances sum to 0, drift ≤1 cent; opening balances convert.
- Items over total rejected; under total saved with difference.
- Permissions: non-owner edits group / sets opening balance → 403; non-recipient answers payment → 403; non-invitee answers invitation → 403; non-adder non-owner deletes expense → 403, owner → 204; pending invitee adds expense → 403; member adds → 201 with added_by.
- Payment: pending leaves balances; confirm creates settlement; reject/cancel create none.
- Invitee not owner's friend → 400. Removal with non-zero balance refused naming amount.
- Register: taken username/email, short password, mismatch → field errors; password never plain text. Wrong password vs wrong email → identical 401. Google token valid / wrong audience / expired.
- Friend request: self, duplicate, already friends, wrong user accepts → rejected/403.
- Idempotency: same POST twice with one key → one row; consumer gets same message twice → no change.
- Client: offline → online-only controls disabled and no request sent; queued actions are stored, survive an app restart, replay in order on reconnect with their original Idempotency-Key, and a server rejection shows `Couldn't sync` instead of vanishing. Server: replaying the same create twice → one row; a replayed write after removal from the group → 403. Vitest for the split module (results must match the Python tests to the cent); 2–3 end-to-end flows later.

**How the app is tested end to end**
- **Playwright on Expo web.** `npx expo start --web` serves the app through react-native-web on `localhost:8081`, and Playwright drives it like any web app. Run against the real Docker Compose backend with the seed data.
- Use several browser contexts in one test for the real-time flows. Examples: Abdur adds an expense and Hamza's screen shows it live; Abdur goes offline (`context.setOffline(true)`), adds expenses and chats, then comes back and they sync once with no duplicates; a payment requested by one user is confirmed by the other.
- Native modules missing on web get a small web fallback, chosen with a `.web.ts` file next to the native one. For example, the JWT store keeps tokens in memory on web instead of `expo-secure-store`. Keep fallbacks tiny and test-only in spirit; the phone is the real target.
- **Native-only checks are manual, per sprint**, on a phone or emulator. The checklist: receipt camera and upload, push notifications and deep links, secure token storage across restarts, haptics, glass, gesture feel (sheets, swipe, rubber-banding), offline via airplane mode, and reduce motion / reduce transparency. Maestro can automate this later if needed.
- Vitest covers logic only, and its split-module results must match the Python tests to the cent.


## 12. Build order (from the guide's one-week plan)

1. Models, email + Google auth, core REST endpoints, Docker Compose.
2. Split / settle / opening-balance / currency logic + tests; payment, invitation, friend-request state machines + permissions; Django Channels WebSockets incl. chat rooms.
3. RabbitMQ publishing + consumers, ledger, Celery + beat for the daily FX job, Sentry on the backend.
4. Expo app: auth screens, theme, avatars, Friends, Groups (add/edit/delete/invitations/opening balances), Expenses.
5. Add-expense form (items + 4 split types), chats (typing, unread), live balances, settle-up with confirmations, reconnect, optimistic updates, offline queue and sync.
6. Receipt scanning end to end (camera, upload, OCR worker, `receipt_parsed`), push + deep links.
7. CI/CD, Sentry on the app, EAS builds, tests, README with architecture diagram; then Terraform + Floci deploy.

## 13. LinkedIn content (building in public)

The user posts on LinkedIn about building SplitLive, for an audience of developers and founders: what they learned, system design, design patterns, problems senior engineers also hit and how they fixed them, and other strong stories from the build. Videos are made with **HyperFrames** (use the `hyperframes` skills); the user speaks the captions as a voiceover.

**Flag worthy moments as they happen.** At the end of a reply, add a short `LinkedIn idea:` note (2–3 lines: the hook, why it lands with developers or founders, the proof we have) when something is worth a post, for example:
- A real bug and its root cause (a race condition, a double charge stopped by an idempotency key, a cent lost in rounding).
- A design decision with a trade-off (Channels instead of Socket.io, queue instead of calling the model in the request, offline sync with server re-validation, no RAG for a structured ledger).
- A pattern applied to a real problem (largest-remainder `allocate`, greedy `simplify`, transactional outbox via `on_commit`, idempotent consumers, dead-letter queue, state machines, grounding check).
- A concept the user just learned that clicked, a measurable result (test count, eval precision, latency, cost), or a feature finished end to end.
Flag sparingly: only things with a clear lesson and real proof from this project. Never invent numbers, bugs or results.

**Nothing is made without approval.** The user decides whether a flagged idea becomes a video. Only after they approve:
1. Write the spoken captions in the user's voice: first person, plain words, short sentences, a hook in the first line, one idea per post, about 45–90 seconds spoken. No hype words, no emoji walls, no engagement bait.
2. Build the HyperFrames video to match the captions (diagrams, code, before/after, numbers), using the project's design system (section 9) so posts look like SplitLive.
3. Give the post text to go with it.

**Privacy:** no secrets, keys, tokens, real emails, `.env` values or private data in any caption, code shot or video. Use the seed data (Lisbon Trip) for examples.
