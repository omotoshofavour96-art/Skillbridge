# SkillBridge — free, human-centred learning & portfolio platform

Built from the `SKILLBRIDGE.pdf` builder brief: curated beginner-to-professional pathways, real
assessment, tutor feedback, and a portfolio that shows evidence of skill — free, no ads, no paywalls.

Nobody reaches the workspace without an account, and accounts now live in **SkillBridge's own Supabase
project** (not a shared or borrowed one), so signing in on a second device restores the same progress.

---

## 1. What is in place now

### Accounts & access (real backend)

* **Supabase Auth** for sign-up, sign-in, sign-out, email confirmation and password recovery. Passwords
  are hashed server-side (bcrypt) and never touch the browser; the client only holds a short-lived JWT
  and a refresh token.
* **SkillBridge's own project** — `skillbridge`, ref `dfjgmzoghykwlwandiie`, region `eu-west-2`
  (London), organisation *Skillbridge*. Nothing is shared with any other project.
* **Two account types are offered at sign-up** — Learner and Tutor. Learning access is always included;
  the tutor role unlocks the Tutor Studio. The administrator role exists in the database but is never
  offered, named or hinted at anywhere a learner can reach.
* **Roles are granted by the database, not the client.** `public.claim_role(role, code)` is the only
  function that can change roles; a trigger rejects any direct write to `profiles.roles`. Sign-up
  metadata can never bootstrap an administrator.
* **Administrator access code**: `SKILLBRIDGE-TEAM`, stored only as a SHA-256 hash in
  `app_settings` (readable solely by the function, never by the browser). Change it with one SQL
  statement — see §4.
* **Password policy** — 10+ characters, upper and lower case, a number, with a live strength meter on
  sign-up and on reset. Recovery is by emailed link (60-minute, single-use) that returns to the app.
* **Onboarding (3 steps)** after sign-up: goals + pathway choice → session length, guidance level and
  caption language → portfolio visibility, low-bandwidth mode, break reminders, optional skill circles.
* **Progress that follows the person** — the workspace snapshot is stored in `public.learner_state`
  (one row per account, row-level security locks it to its owner) and mirrored into a local cache for
  instant paint and offline reading. The top bar shows *Saved / Saving / Offline copy* so the state is
  never a mystery. If two devices have copies, the newer timestamp wins.
* **Account settings** — profile (name, headline, avatar), password change (re-authenticated with the
  current password), email change (confirmed by email), role grants, JSON data export and permanent
  account deletion (removes the auth user, profile and workspace in one transaction).
* **Role enforcement** — a learner cannot see the Tutor or Admin workspaces; the role guard redirects to
  a permitted view, and the permission matrix is published in the admin console.
* **Per-account data** — a new account starts genuinely empty (0 XP, no lessons, no badges, no
  certificates) instead of inheriting sample progress.

### Learning product (existing, now corrected)

* Four pathways with modules, skill trees, prerequisites, outcomes and credited lessons.
* Lesson player: transcript with cue-synced captions in English, Spanish, French and Yorùbá, quick
  checks with explanations and retry, final assessments, practical project submission.
* Practice & pace: flashcards, matching, missions, wellbeing controls.
* Study rooms: discussion, helpful votes, peer review against prompts, reporting.
* Portfolio: tutor rubric feedback, approval-before-publish, three visibility levels, external
  certificates with attribution, verified evidence log, completion certificates.
* Tutor Studio: free lesson submission with rights confirmation, review status, tutor rubric feedback,
  and one-to-one session requests.
* Admin & safety console: live pass rules, lesson review queue, moderation queue, permission matrix.

### Accuracy pass (this round)

* **Every external link verified** with live HTTP checks. Invented URLs are gone — the fake
  `penpot.app/community/...` project links and the `skillbridge.example` portfolio share domain were
  removed or replaced with real ones.
* **Credits now name the actual publisher** (Figma Learn, Smashing Magazine, Google Fonts Knowledge,
  Cooper Hewitt, MDN, W3C WAI, Interaction Design Foundation, Nielsen Norman Group, Data Visualization
  Society, Mode Analytics) instead of fictional people attached to real platforms. Publisher avatars
  are generated initials so no stock photo implies a real author.
* **Pathway effort figures are now honest** — module hours, total hours and weeks were recomputed from
  the content that actually exists (e.g. Frontend: 3 modules / 26 h / 6 weeks, not "48 h").
* **Four new lessons written** to stop pathways from being one-lesson shells: responsive CSS layouts,
  task-based usability testing, SQL foundations for analysts, and WCAG in practice (plus the existing
  final assessment).
* **Platform tags match credited creators**, so nothing claims a source that is not cited.
* **No hard-coded "today"** — dates come from `src/utils/dates.ts` (`Tuesday · 29 December 2026` is
  computed, submission and review dates are stamped at the moment they happen).
* **Badges are derived from your record**, not a static list, and locked badges are shown as "next in
  reach" rather than silently pre-earned.
* **Empty states written everywhere** (portfolio, review queues, moderation, evidence log) so a new
  account reads as honest rather than broken.
* **Form validation** on external certificate links and tutor lesson links — a URL must be a real
  `https://` address, and blank certificate links no longer fabricate `example.org`.

### Transparency documents in-app

Footer and auth screen link to real, readable documents: Terms of use, Privacy notice, Accessibility
statement (WCAG 2.2 AA commitments and known limitations), How assessment works (with live pass rules),
Content & credits/licensing, and "Your data in this build".

---

## 2. Run it

```bash
npm install
cp .env.example .env      # then paste your own project URL + publishable key
npm run dev               # http://localhost:5173
npm run build             # single-file production bundle in dist/
```

Typecheck: `npx tsc --noEmit`.

`.env` is git-ignored. Only the project URL and the **publishable** key belong in a browser bundle —
never the `service_role` / secret key, which bypasses row-level security.

| Variable | Where it comes from |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase → Project settings → API → Project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase → Project settings → API → publishable key (`sb_publishable_…`) |

---

## 3. How the data works

```
auth.users            Supabase Auth: email, password hash, confirmation + recovery tokens
   │  trigger on insert
   ├─> public.profiles       name, headline, avatar, roles[], active_role, preferences,
   │                         onboarding_completed, accepted_terms_at
   └─> public.learner_state  the whole workspace snapshot (jsonb) + version + updated_at

public.app_settings   SHA-256 hash of the administrator access code (no policies: function-only)
Functions             handle_new_user(), claim_role(role, code), verify_admin_code(code),
                      protect_profile_roles(), delete_my_account(), touch_updated_at()
```

* **Row-level security on everything.** Every policy is `auth.uid() = id / user_id`, so an anonymous
  request gets zero rows and a signed-in person can only ever read or write their own record.
* **Verified behaviour** (see §5): a signed-in learner attempting `PATCH /profiles` with
  `roles = ['learner','admin']` is rejected with `Roles can only be changed with claim_role()`;
  `claim_role('admin', 'wrong')` is rejected; `claim_role('admin', 'SKILLBRIDGE-TEAM')` succeeds.
* **Offline first.** The local cache renders the workspace immediately; the server copy is reconciled
  on mount and written back after ~1 s of inactivity. The cache is never written before the server copy
  has been read, so a fresh device can never overwrite real progress.
* **Emails** — sign-up confirmation and reset links are sent by Supabase Auth. The project currently has
  *Confirm email* switched off and `site_url` set to `http://localhost:5173`, which is what makes local
  testing frictionless. **Before going live:** turn confirmation on, set `site_url` to the real domain
  and add it to the redirect allow-list.
* **The SQL lives in the repo** — `supabase/migrations/0001…0004` reproduce the exact schema,
  policies, triggers and functions. Apply them with the Supabase CLI (`supabase db push`) or paste them
  into the SQL editor in order.

### Backend checklist for production

1. Turn on email confirmation and set a real `site_url` + redirect allow-list.
2. Replace the default administrator code (§4).
3. Raise the project's minimum password length to 10 (Dashboard → Authentication → Providers) — the app
   already enforces it in the interface.
4. Add the same two environment variables in Vercel (or your host) and redeploy.

---

## 4. Administrator access

The code ships as `SKILLBRIDGE-TEAM` so the moderation tools can be reviewed end to end. Rotate it before
any real launch:

```sql
update public.app_settings
   set value = encode(digest('YOUR-NEW-CODE', 'sha256'), 'hex')
 where key = 'admin_access_code_sha256';
```

Administrator access is then granted at sign-up (with the code) or later from **Account settings →
Roles & access**.

## 5. Verification performed

Automated browser runs (Playwright — `qa/qa6.cjs` onboarding, `qa/qa9.cjs` sync + recovery,
`qa/qa10.cjs` error and administrator-code paths) against the live Supabase project, plus direct SQL/REST checks, confirmed:

* **Sign-up → onboarding → workspace** with a real account; the `profiles` and `learner_state` rows are
  created by the signup trigger, and onboarding choices (pathway, session length, portfolio visibility)
  are stored in `profiles.preferences`.
* **Session survives a reload**, sign-out returns to the gate, and a wrong password produces a human
  message ("That email and password combination does not match an account.").
* **Cross-device sync** — a setting changed on device A (low-bandwidth mode, then a completed mission
  worth 35 XP) appeared on a brand-new browser profile after signing in, in both directions.
* **Recovery screen** — arriving from a reset link shows "Choose a new password", with policy
  validation and a cancel path back to sign-in.
* **Role security** — direct `PATCH profiles {roles: [admin]}` → HTTP 403 from the trigger;
  `claim_role('admin','wrong')` → rejected; `claim_role('admin','SKILLBRIDGE-TEAM')` → granted;
  tutor self-grant and role switching both work; anonymous `GET /profiles` returns `[]`.
* **Administrator sign-up** — a wrong code is rejected *before* any account is created, so no orphaned
  half-registered user is left behind; the correct code produces `roles = ['admin','learner']`.
* Escape closes dialogs, account modal tabs work, data export triggers, zero console errors.

---

## 6. Next up

1. **Mobile / PWA feel** — installable app shell, offline lesson reading, low-bandwidth defaults
   (already chosen as the next build area).
2. **Deployment** — a Vercel project for the repo, with the two environment variables set there.
3. **Content** — keep curating verified public sources; no invented links or credits.
4. **Later** — cohorts and tutor applications, a public certificate-verification page.
