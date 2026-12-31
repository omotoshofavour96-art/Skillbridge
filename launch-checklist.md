# SkillBridge — launch checklist

**Live site:** https://skillbridge-sigma-three.vercel.app
**Repo:** https://github.com/omotoshofavour96-art/Skillbridge (public, `main` = `e847a8a`)
**Supabase project:** `dfjgmzoghykwlwandiie` (eu-west-2, free plan)
**Vercel project:** `skillbridge` (`prj_qWGPsbWqFAEMTLeuRqO5wLAr8AWo`, team `vexa`)

---

## Done

- [x] App built, QA suite green, 54 files pushed to GitHub
- [x] Vercel production deploy, auto-deploys on every push to `main`
- [x] Supabase auth wired: `site_url` + redirect allow-list on the live domain
- [x] Live end-to-end test passed on the production URL (sign-up → onboarding → workspace → sync pill "Saved" → session survives reload, 0 console errors)
- [x] Old GitHub token deleted and confirmed dead (401); Vercel keeps deploying via its own GitHub credential

## Done — password policy (applied via Management API, token `sbp_fc44fa9f…`)

- [x] **Minimum password length 10** at project level — verified `password_min_length: 10`
- [x] Required characters lower + upper + digit — verified `password_required_characters: abc…:ABC…:0123…`
- [x] Behavioural proof: 8-char and 9-char signups both rejected
      `422 · "Password should be at least 10 characters."`;
      14-char compliant password accepted (test account deleted afterwards, project back to 0 users)
- [ ] HaveIBeenPwned breach check — **not possible on the free plan**
      `402 entitlement_required · auth.leaked_password_protection ("available on Pro Plans and up")`.
      Optional upgrade only; everything else works without it.

## Pending — Brevo (deferred, returning later)

User has an existing Brevo account, recovering access first. Then:

1. **Senders, Domains & IPs → Senders → Add a sender** — the from-address, confirm the verification email
2. **SMTP & API → SMTP tab** — copy the *Login*, click *Generate a new SMTP key*
3. Values to hand over:

| Field | Value |
|---|---|
| Host | `smtp-relay.brevo.com` |
| Port | `587` |
| Username | `9xxxxxx@smtp-brevo.com` |
| Password | Brevo SMTP key |
| Sender email | verified sender address |
| Sender name | `SkillBridge` |

Then, in this order:

- [ ] Write the SMTP settings into Supabase auth config
- [ ] Send one test message and confirm it lands
- [ ] **Only after that** set `mailer_autoconfirm = false` (email confirmation on)
- [ ] Raise email rate limit from 2/hour to 30/hour
- [ ] Live sign-up test on the production URL, read the confirmation mail

> Do not flip email confirmation on before SMTP works. The shared Supabase
> mailer allows 2 emails/hour and silently drops the rest, so nobody could
> finish signing up. The app already handles the confirmation link correctly:
> `AuthContext.tsx` shows "Almost there. We sent a confirmation link to …".

## Admin code — rotated in the database ✅, front-end patch awaiting a push ⏳

- [x] Database hash rotated (done 2026-12-30). Proof from the live RPC:
      `verify_admin_code('SKILLBRIDGE-TEAM')  → false` (the old public code is dead)
      `verify_admin_code('<new code>')        → true`
- [x] Source patched locally: `src/auth/types.ts`, `src/components/auth/AuthScreen.tsx`,
      `src/components/AccountModal.tsx` no longer contain or display any code.
      Rebuilt with `npm run build`; the new `dist/index.html` contains neither the old
      nor the new string, and the smoke test shows 0 console errors.
- [x] **Deployed.** Commit `61a77ae` pushed to `main` → `dpl_6HZXKXKzRcoXqNTLhWXaZRLiPpjg`
      READY in 8.7 s, PROMOTED, alias `skillbridge-sigma-three.vercel.app` reassigned.
      Live bundle re-scanned: `SKILLBRIDGE-TEAM`, `BRIDGE-KEEPER` and `ADMIN_ACCESS_CODE`
      are all absent; the new copy ("issued by the workspace owner … never printed") is live.
- [x] Live E2E re-run on the patched production build: sign-in, sign-up → onboarding,
      workspace, sync pill "Saved", session persists after reload, 0 console errors.
      Test account deleted — project back to `users 0 · profiles 0 · learner_state 0`.
- The new code is **not written to any file in this workspace on purpose** — it lives in
  the chat only. Put it in a password manager. Do not commit it, do not print it on screen.
- [ ] Confirm the site opens on your own network. "The application is currently
      unavailable" is not a SkillBridge or Vercel message — no such string exists in
      the bundle. Test `https://vercel.com` in the same browser: if that fails too,
      the block is on the network/ISP, not the app.

## Credentials hygiene

- The read-only token `sbp_fcdf1a37…` and any write token created afterwards should be
- HaveIBeenPwned breach check — blocked on the free plan (`402 entitlement_required`), skip it
- The read-only token `sbp_fcdf1a37…` and the write token `sbp_fc44fa9f…` should both be
  deleted when this is finished: `supabase.com/dashboard/account/tokens` → **Delete**.
  Keep the write one until Brevo is wired up if you'd like me to do that via API too.
- Never commit a token, the `service_role` key, or `.env` to the public repo

## Round: in-app video + deeper Graphic Design pathway — built & tested locally, **awaiting a push** ⏳

Code (all in the working tree, not yet on `main`):
- `src/types.ts` — new `LessonVideo` type; `Lesson.video` optional field
- `src/components/views/LessonPlayerView.tsx` — real playback: an official
  `youtube-nocookie.com` iframe when `lesson.video` exists, a credit strip under it
  ("Views and any earnings count on <channel>'s channel"), plus an **Open video** link
  beside **Open source**. Lessons without an embeddable source keep the reading view.
- `src/data/seedData.ts` — videos wired to 4 existing lessons; **5 new lessons** authored
  (`gd-102, gd-302, gd-402, gd-501, gd-502`), each with takeaways, reading body,
  3-cue transcripts in EN/ES/FR/YO, and 2 explained quiz questions; new
  **Module 6 · Accessibility & Presenting**; module hours and pathway totals updated
  (8→10 weeks, 36→47 h).

Verified videos (oEmbed 200, real titles/channels):
```
zwXNLDmh47k  Design with Canva         Hierarchy | Basic Principles of Graphic Design
ZXItTIjC0Wk  Visme                     11 Visual Hierarchy Design Principles
xLGy0XgSqF4  Technoyaan                Design Lab #2: Colour Theory for Beginners
pbv78zGoVC8  Satori Graphics           Pair Fonts Like a Pro
HI7_JtJVhA   Visually Impaired Designer The Anatomy of Typography For Beginners
ipnqm6UQIEw  Royal Logos               Logo Design Process
nZoiLyBoQFQ  Brand Master Academy      Brand Identity Design Process [11 Step Framework]
wwNoD0Fj3KU  Instructional Design Tips The WCAG Code: Colour and Contrast
mhUMNu7XeTE  GraphiqVibe               Complete Brand Identity Design from Zero to Mockups
```

Test result on the built bundle (`qa/video-check.cjs`):
`IFRAME COUNT: 1 · src youtube-nocookie.com/embed/zwXNLDmh47k · VIEW-COUNT NOTICE: true · Open video: true · ERRORS: none`

- [ ] **Push to `main`** so Vercel rebuilds — needs a fresh fine-grained token
      (Contents: read/write on `omotoshofavour96-art/Skillbridge`) or your own `git push`.
- [ ] After deploy: regenerate `skillbridge-tour.html` screenshots (the old ones predate
      Module 6 and the in-app player).

Graphic Design pathway now: **10 lessons over 6 modules** (was 5 over 5).

## Still open

- Brevo SMTP → email confirmation (six values listed above)
- Any future deploy needs write access; the token from 2026-12-30 is deleted (401 confirmed)

## Round 2 — new pathway: Backend Development (built & tested locally, awaiting push)

- New pathway `backend-eng`: **5 lessons, 3 modules, 5-node skill tree**, 9 weeks / 34 h
  - be-101 Your First Node.js Server — Traversy Media (32M1al-Y6Ag)
  - be-102 Routing & REST APIs with Express — KadirMedia (A7xG4_BCE6M)
  - be-201 Relational Data & SQL — Kevin Stratvert (h0nxCDiD-zg)
  - be-202 APIs Over a Real Database — ScholarHat (gCNpcEIBq20)
  - be-301 Authentication & JWTs — Code with Abel (fl-e4aYA9B8)
- Every lesson: verified oEmbed 200 + real channel, 3 takeaways, 3 reading paragraphs,
  3-cue transcript in EN/ES/FR/YO, 2 explained quiz questions, in-app playback.
- Test results on the built bundle: `BACKEND PATHWAY LISTED: true`, `5 PATHWAYS ON SCREEN: true`,
  video player verified (`youtube-nocookie.com/embed/…`, view-count notice), `ERRORS: none`.
- Not yet deployed — needs a push to `main`.

### Known item to eyeball after deploy
Opening a lesson from a *preview* roadmap (a pathway the learner has not saved) keeps the
player on the previously active pathway. Pre-existing behaviour, affects UX and Data pathways
too. Fix in the next round alongside the PWA work.

### Curation standard for every new pathway ("best in field")
1. Prefer named, credible educators/channels over anonymous re-uploads.
2. Verify the video is embeddable (oEmbed 200) before wiring it in — no dead players.
3. Credit the channel, keep "Open video" + "Open source" links.
4. Each lesson needs takeaways, reading body, transcript, and 2+ explained quiz questions.
5. Never re-host or mirror a creator's file.

## Round 3 — Data Analysis pathway + capstones (built & tested locally, awaiting push)

- New pathway `data-analysis`: **5 lessons, 3 modules, 4-node skill tree**, 6 weeks / 26 h
  - da-201 Spreadsheets That Hold Up — Kevin Stratvert (LgXzzu68j7M)
  - da-202 Your First Real Analysis in pandas — Data Analytics.m (19Z9Bc8C-Ms)
  - da-203 Dashboards People Actually Use — Kevin Stratvert (VaOhNqNtGGE)
  - da-301 Capstone · One Chart That Changes a Decision — SkillBridge mentor (project, no video)
- Backend pathway gains **Module 4 · Capstone · Ship It** (`be-401`): deploy, health check,
  portfolio evidence. 10 weeks / 38 h.
- Every pathway now ends in a **capstone** the learner can show: GD final exam + Solstice brief,
  Backend ship-it, Data Analysis one-page recommendation.

Verified on the built bundle (`qa/round3-check.cjs`):
```
PATHWAYS PRESENT: 6 (Graphic Design, Frontend, Backend, Data Analysis, Product & UX, Data Storytelling)
BACKEND ROADMAP OPENED: true
IFRAMES AFTER START: 1 → youtube-nocookie.com/embed/32M1al-Y6Ag
ERRORS: none · build 884.30 kB
```
Note: the earlier "preview roadmap keeps the old lesson" suspicion was **my test harness**, not the app —
with visibility-aware selectors the correct lesson opens. No bug to fix.

### Still to build (in order)
1. Deepen Frontend Web Engineering, Product & UX, Data Storytelling to capstone level
2. Cybersecurity Fundamentals · Mobile App Development · AI Automation
3. Video Editing · Creative Publishing (animation + e-book together)
4. PWA: manifest, service worker, offline reading
5. Push to `main` — every round so far is undeployed!

## DEPLOYED 2026-12-30 — rounds 2–4 are live

- `9d46675` in-app video + deeper Graphic Design + Backend + Data Analysis → `dpl_GhANV9zN…` READY/PROMOTED
- `f0c67e1` capstones for Frontend, Product & UX, Data Storytelling → live (893,650 b)
- Live verification: `HTTP 200`, `LIVE IFRAMES: 1 → youtube-nocookie.com/embed/zwXNLDmh47k`, `ERRORS: none`

### Course inventory now (30 lessons, 6 pathways)
| Pathway | Modules | Lessons | Ends with |
|---|---|---|---|
| Graphic Design & Brand Identity | 6 | 10 | Final assessment + Solstice capstone |
| Backend Development | 4 | 6 | Ship It capstone (deploy + portfolio) |
| Frontend Web Engineering | 4 | 4 | Accessible portfolio capstone |
| Data Analysis & Dashboards | 3 | 4 | One-chart recommendation capstone |
| Product & UX Design | 3 | 3 | Defensible case study capstone |
| Data Storytelling & Analytics | 3 | 3 | Three-slide data story capstone |

Integrity check: `ALL CONSISTENT: True` — no duplicate module ids, no orphan lessons.

### Next round (content depth, in order)
1. Frontend 4 → 12 lessons · UX 3 → 9 · Data Analysis 4 → 10 · Data Storytelling 3 → 8
2. New pathways: Cybersecurity, Mobile Apps, AI Automation, Video Editing, Creative Publishing
3. PWA + offline reading
4. Brevo SMTP → email confirmation

## Round 5 — Frontend and UX deepened (built & tested, NOT deployed)

Local commit `e0d0fc8`, build 912,854 b, `ALL CONSISTENT: True`, 36 lessons total.

Frontend Web Engineering 4 → 7 lessons (5 modules)
- fe-104 Semantic Structure in Depth — tutor4u (1yvK6jRc1GE)
- fe-105 Flexbox & Grid That Behave — Kevin Powell (JHregeIsjPQ)
- fe-106 JavaScript for Interfaces — freeCodeCamp.org (PkZNo7MFNFg)
- capstone moved to fe-m9 · Module 5 · Ship It

Product & UX Design 3 → 6 lessons (4 modules)
- ux-201 Research Before Pixels — Morgan UX (wHTmEqo3WMI)
- ux-202 Running a Usability Session — NNgroup (ZkDafFDtJ1Y)
- ux-203 Facilitating Without Leading — NNgroup (lYE8I311qG4)
- capstone moved to ux-m9 · Module 4 · The Case Study

**Not deployed:** the GitHub token was deleted mid-round (401 Bad credentials),
so `git push` was refused and the live site still serves 893,650 b.

### Still to deepen
Data Analysis 4 → 10 · Data Storytelling 3 → 8, then the new pathways.

## Round 6 — Data Analysis and Data Storytelling deepened (built & tested, NOT deployed)

Local build 955.44 kB. 50 lessons, 6 pathways, `ALL CONSISTENT: True`, no duplicate module or skill-node ids.

Data Analysis & Dashboards 4 → 13 lessons (5 modules)
- da-204 Clean Before You Analyse — Alex The Analyst (_jmiEGZ6PIY)
- da-205 Pivot Tables in Ten Minutes — Leila Gharani (UsdedFoTA68)
- da-206 SQL for Analysts — Alex The Analyst (OT1RErkfLNQ)
- da-207 Python as an Analyst — Luke Barousse (iNEwkaYmPqY)
- da-208 Power BI: Your First Real Visual — Alex The Analyst (g0m5sEHPU-s)
- da-209 Power Query: Automate the Cleanup — Alex The Analyst (gP-AxNi6uxo)
- da-210 Tableau in an Afternoon — Alex The Analyst (6xv1KvCMF1Q)
- da-211 Histograms & What They Hide — StatQuest (qBigTkBLU6g)
- da-212 Distributions Before Averages — StatQuest (oI3hZJqXJuc)

Data Storytelling & Analytics 3 → 8 lessons (4 modules)
- ds-101 A Story Is a Decision — Cole Nussbaumer Knaflic, Talks at Google (8EMW7io4rSI)
- ds-102 Telling Stories in Three Steps — Harvard Business Review (r5_34YnCmMY)
- ds-103 Choose the Chart That Argues — Leila Gharani (DAU0qqh_I-A)
- ds-104 Graphs That Lie — TED-Ed (E91bGT9BjYk)
- ds-105 Structure of a Talk That Moves People — Nancy Duarte, TEDx (1nYFpuc2Umk)

Fixed: data-storytelling skill nodes were reusing data-analysis ids (da-sn1…4) → now ds-sn1…4.

Local QA: 6 pathways render; DA roadmap shows new lessons; in-app iframe plays (youtube-nocookie embed); ERRORS: none.

**Still not deployed — needs a new GitHub token.**

## Round 7 — Cybersecurity and AI Automation built (2026-12-30)

Build 999.87 kB. **64 lessons, 8 pathways.** Integrity: no duplicate lesson, module or skill-node ids; every lesson in a module.

Cybersecurity & Ethical Hacking (7 lessons, 4 modules, 10 wks · 38 h)
- cy-101 What Security Really Is — Simplilearn (inWWhr5tnEA)
- cy-102 Networks & Firewalls — Simplilearn (9GZlVOafYTg)
- cy-103 Think Like an Attacker — Loi Liang Yang (Z068odTDKq0)
- cy-104 Your First Authorised Test — Loi Liang Yang (B7tTQ272OHE)
- cy-105 Fundamentals That Never Expire — InfoSec Pat (EM1llrHFSGo)
- cy-106 A Career of Forever Learning — InfoSec Pat (-NbE6Q31fz4)
- cy-901 Capstone · Audit One Real Thing (studio walkthrough)

AI Automation & Agents (7 lessons, 4 modules, 9 wks · 40 h)
- ai-101 What Agentic AI Actually Is — Krish Naik (xOS0BhhdUbo)
- ai-102 Prerequisites Without the Panic — Krish Naik (Qs_j5wRbVr8)
- ai-103 Automate One Repetitive Task — Sabrina Ramonov (M4cmrdoUKxI)
- ai-104 Sub-agents & Multi-step Workflows — AI Jason (LCYBVpSB0Wo)
- ai-105 What Machine Learning Is — codebasics (gmvvaobm7eQ)
- ai-106 Predict With One Variable — codebasics (8jazNUpO3lQ)
- ai-901 Capstone · Automate One Job End-to-End (studio walkthrough)

Creator mix chosen deliberately: Indian, Singaporean, African-American and Asian educators alongside the existing set.

Local QA: `PATHWAY CARDS ... 8 / 8`, cyber roadmap opens, `IFRAMES: 1 → inWWhr5tnEA`, ERRORS none.
Bug fixed during QA: two capstone lessons had `title: None` written as a bare TS identifier (crashed the app); video block removed and format set to studio walkthrough.

### Still missing
Mobile App Development · Video Editing · Creative Publishing (animation + e-book) · PWA offline mode.

## Round 8 — Cybersecurity rebuilt basics-first (18 new lessons)

Build 1,051.21 kB. **82 lessons, 8 pathways.** Cybersecurity 7 → 25 lessons, 6 modules, 16 wks · 96 h.
Integrity: no duplicate lesson/module/skill-node ids, all lessons inside modules.

Order is now simple → complex:
1. Foundations: What Security Really Is (Simplilearn) · **OSI Model** (KodeKloud xuan1dN9bKw) · Networks & Firewalls (Simplilearn) · **Linux command line** (KodeKloud a3ujwK65dgs)
2. Identity & Data: **Passwords & MFA** (IBM L3alw3iXaio) · **Hashing & Digital Signatures** (Professor Messer EcGmQjl6XEo) · **Symmetric vs Asymmetric Encryption** (Professor Messer pArLLJmgX10) · **Cloud identity / Entra** (Simplilearn AtAb_8Av4iU)
3. Attacks: **Phishing & Social Engineering** (Simplilearn XBkzBrXlle0) · Think Like an Attacker (Loi) · **Malware overview** (Messer -eZs8wjjGGE) · **Other malware** (Messer nu27ovJ5rqw) · **Nmap** (NetworkChuck 4t4kBkMsDbQ) · **Wireshark** (Chris Greer OU-A2EmVrKQ) · Your First Authorised Test (Loi)
4. Defend & Operate: **Vulnerability Management** (PurpleSec RE6_Lo2wSIg) · **SIEM/Splunk** (Jon Good 3CiRs6WaWaU) · **Incident Response** (u_5swJ1C27k) · **MITRE ATT&CK** (official MITRECorp Yxv1suJYMI8) · **A Day in the SOC** (RJC ubdBqGhjCNs)
5. Governance & Career: **NIST CSF** (Mike Chapple _KXqDNVmpu8) · **Cloud Security** (IBM jI8IKpjiCSM) · Fundamentals (InfoSec Pat) · Career (InfoSec Pat)
6. Capstone · Audit One Real Thing

Local QA: 8/8 pathways, cyber roadmap 6 modules · 16 wks · 96 h, iframe plays inWWhr5tnEA, ERRORS none.

## Round 9 — Cybersecurity restructured to the requested taxonomy (Foundation + tracks)

Build 1,088.77 kB. **95 lessons, 8 pathways.** Cybersecurity 25 → 38 lessons, 10 modules, 22 wks · 140 h.

**Foundation · Before Any Specialism** (10 lessons, the nine beginner topics + fundamentals):
cy-101 Introduction · cy-125 Computer literacy (freeCodeCamp y2kg3MOk1sY) · cy-126 Digital safety & responsible use (TEDx _nVq7f26-Uo) · cy-127 Professional ethics (THINQ GQA1t7ZEPnw) · cy-128 Data privacy (Privacy Kitchen NcHSD3fWJiQ) · cy-129 Cybercrime awareness (studio: BEC, SIM swap, loan-app scams) · cy-106 Career exploration · cy-130 Communication & documentation (Anvilogic 15KnfTX2bKc) · cy-131 Organisational risk (studio) · cy-105 Fundamentals

**Tracks now open (levels within each):**
- Security Operations (7): triage (MyDFIR k9c1PBynVpA), SOC day (RJC), SIEM (Jon Good), ATT&CK (MITRE), detection engineering (Ryan Cox rld3HTqLuCo), threat hunting (N-able xQDVcXN7XXA), SOC metrics & handover (studio)
- Network Security (4) · Identity & Access (4) · Attacks & Malware (4)
- Penetration Testing (4): Nmap, methodology (Instructor Alton Sy_c-s5fkcc), Burp Suite (Netsec Explained QiNLNDSLuJY), first authorised test
- Incident Response (1) · Cloud Security (1) · GRC & Audit (2)
- Capstone · Audit One Real Thing

Skill nodes renamed cy-sn1..8 to stop module/node id collision.

### Remaining tracks to build (one wave at a time): Application Security · Digital Forensics · Threat Intelligence · Malware Analysis · Security Engineering · Security Architecture · Mobile · IoT · Industrial · Cryptography · Security Research · Cybersecurity Management — each with Levels 1-7 (absolute beginner → expert).

### AI Automation: same restructure still pending (currently 7 lessons).

## Round 10 — AI Automation rebuilt as a full course + 2 more cyber tracks

Build 1,141.88 kB. **115 lessons, 8 pathways.** Verified locally: 8/8 pathways, AI roadmap 6 modules · 15 wks / 68 h, iframe xOS0BhhdUbo, ERRORS none.

**AI Automation & Agents: 7 → 19 lessons, 6 modules, 15 wks · 68 h**
- Foundation (4): What Agentic AI Is (Krish Naik) · Prerequisites (Krish Naik) · JSON (Hostinger cj3h3Fb10QY) · APIs & webhooks (Mfzucn4f9Xk)
- Track · Workflow Automation (4): n8n build (Charlie Chang Fy1UCBcgF2o) · automate one task (Sabrina) · retries & idempotency · scheduling & monitoring
- Track · Agents, Tools & Retrieval (4): sub-agents (AI Jason) · function calling (38MNPj2o37c) · RAG (IBM T-D1OfcDW1M) · memory & context
- Track · Model Literacy & Evaluation (3): what ML is (codebasics) · linear regression (codebasics) · evaluation with a rubric
- Track · Safety, Cost & Ops (3): prompt injection (IBM jrHRe9lSqqA) · token budgets · human-in-the-loop
- Capstone · Automate One Job End-to-End

**Cybersecurity: 38 → 46 lessons, 12 modules, 27 wks · 168 h**
- New Track · Application Security (4): OWASP Top 10 (Aikido Jzr0Jdnq_EI) · SQL injection (Hacksplaining wcaiKgQU6VE) · XSS (PwnFunction EoaDgUgS6QA) · secure code review
- New Track · Digital Forensics (4): process & chain of custody · disk imaging with Autopsy (Motashem Hamdan SUkWtar5PtI) · memory with Volatility 3 (DFIRScience Uk3DEgY5Ue8) · the forensic report

Remaining cyber tracks: Threat Intelligence · Malware Analysis · Security Engineering · Security Architecture · Mobile · IoT · Industrial · Cryptography · Security Research · Cybersecurity Management.

## Round 11 — Threat Intelligence and Malware Analysis tracks

Build 1,172.20 kB. **126 lessons, 8 pathways.** Cybersecurity 46 → 57 lessons, 14 modules, 32 wks · 200 h.
Local QA: cyber roadmap 14 modules · 32 wks / 200 h, TI present, iframe plays, ERRORS none.

**New Track · Threat Intelligence** (6 lessons, Levels 1-6)
- L1 What Threat Intelligence Is — Tom Olzak (SLzryGPG-iI)
- L2 Pyramid of Pain + STIX/TAXII — THOR-HQ (-OoULAKSpSI)
- L3 OSINT Collection Done Properly — Bright Core (GQHD-iLLGe8)
- L4 Actor Monitoring & the Dark Web — The Professional CISO (C1pDINC00c0)
- L5 Running a TI Platform (MISP) — MAXI (CK6Z5R90oSU)
- L6 Writing the Intelligence Brief — SANS (gqsE2coucjg)

**New Track · Malware Analysis** (6 lessons)
- Malware overview + other families (Professor Messer, existing)
- L1 Static Analysis — Bits Beneath (M8qPIK3OjS0)
- L2 Sandbox Dynamic Analysis — ANY.RUN (lyBmNALZO1w)
- L3 YARA Rules That Hold Up — Guided Hacking (zzpz3VYKzUw)
- L4 Reverse Engineering with Ghidra — Cyber Ryan (4DpV0zdJEk0)

Also: Level 5 Threat Hunting with Intelligence (IBM VNp35Uw_bSM) added to Security Operations; Attacks track narrowed to social engineering.

Remaining cyber tracks: Security Engineering · Security Architecture · Mobile · IoT · Industrial · Cryptography · Security Research · Cybersecurity Management.

## Round 12 — the last eight cyber tracks (2026-12-30)

Build 1,233.48 kB. **150 lessons, 8 pathways. Cybersecurity 57 → 81 lessons, 22 modules, 38 wks · 244 h.**

- Cryptography: Foundations · PKI (Practical Networking Jefr7wFLu3M) · TLS handshake (ByteByteGo j9QmMEWmcfo)
- Security Engineering: Secure by design · STRIDE (Netsec Explained rEnJYNkUde0) · Defense in depth (Messer 1nUXQHr4l9g)
- Security Architecture: Zero trust (The CISO Perspective 5Kq64vOgE10) · Segmentation · Architecture review
- Mobile: OWASP Mobile Top 10 (Redfox NIlusFk4IhY) · MDM/BYOD · Testing an app
- IoT: Basics (IBM 7zWVxrjjIpE) · Attack surface · Hardening
- Industrial/OT: IT vs OT (Q5p4i771zRg) · Purdue model (SANS ICS c81YnS-Syik) · OT incident response
- Security Research: Bug hunting (Code 4 Hack 3h55oZ11cAY) · Responsible disclosure · Finding → CVE
- Management: CISO role (CISO Tradecraft 6l0G_RsNrzQ) · Business case · Awareness that works

QA: cyber roadmap 22 modules · 38 wks / 244 h, iframe plays, ERRORS none, no duplicate or orphan lessons.

`curriculum-audit.md` added: all eight pathways graded, depth-pass plan for the six thin ones (Graphic Design first).

## Round 13 — finishing Cybersecurity (2026-12-30)

Build 1,261.26 kB. **161 lessons, 8 pathways. Cybersecurity 81 → 92 lessons.** No module has fewer than 3 lessons; nothing orphaned.

Filled the four thin tracks:
- Incident Response 1 → 4: lifecycle · **playbooks** (CISA, PCbtJ-GudLk) · **tabletop exercises** (8SeUfI0aH7Y) · crisis communication
- Cloud Security 1 → 4: shared responsibility · **cloud IAM & misconfiguration** (f4Rz-j8Bjl0) · **Kubernetes security** (TechWorld with Nana oBf5lrmquYI) · **cloud logging** (I4cQlHK369Y)
- GRC & Audit 2 → 5: NIST · vulnerability management · **audit types & evidence** · **ISO 27001 / SOC 2** · **policy writing**
- Attacks & Social Engineering 2 → 4: phishing · attacker mindset · **BEC** · **vishing**

QA: 22 modules · 38 wks / 244 h, iframe plays, ERRORS none, no orphans.

### Cybersecurity is now structurally complete
Foundation (10) + 20 tracks (3-8 lessons each, Levels 1-6) + capstone = 92 lessons.
Remaining cyber depth if ever requested: Levels 5-7 specialisation inside individual tracks.

## Round 14 — Digital Forensics to 15 lessons + Graphic Design rebuilt to a full course (2026-12-30)

Build 1,324.25 kB. **187 lessons, 8 pathways.**

**Digital Forensics 4 → 15 (Levels 1-5):** custody & imaging · NTFS MFT (13Cubed l4IphrAjzeY) · FTK Imager (IV56EzCeamQ) · Windows registry artefacts · browser SQLite · Plaso timelines (13Cubed sAvyRwOmE10) · Volatility plugins · Android/ADB · network forensics · anti-forensics & carving · court report.
Cyber now **103 lessons / 22 modules / 42 wks · 272 h**.

**Graphic Design 10 → 25 lessons, 6 → 9 modules, 20 wks / 96 h:**
- m1 Fundamentals 2→4 (Gareth David iQl8JLMzFBM, DQ Labs SFF3SPE3BQI)
- m2 Colour 1→3 (pikat akVAWghc_KE + colour-system studio)
- m3 Typography 2→4 (DesignSpo AXpxZMRM1EY, Envato wn4gBoAzTmA)
- m4 Logo 2→4 (Kayla DxLR2CFFys0, Flux Academy n_-ygXZUq3U)
- m7 Layout & Print (Satori Graphics gUzkRue28VI, bleed qUvmF81du1o)
- m8 Digital & Social (Jacqui Naunton 5DCgLWlQ5hA, deck design BqnGOgwiKFw)
- m9 Portfolio & Business (UCA wmgKzdx2cN0, NN/g YW7a9jdhPGw, contracts sE5LjANK01U)

QA: GD roadmap renders 9 modules · 25 core units · 20 wks/96 h, all three new modules present. No duplicate or orphan lessons.

## Round 15 — Frontend rebuilt into a full course (2026-12-30)

Build 1,372.57 kB. **208 lessons, 8 pathways. Frontend 7 → 28 lessons, 5 → 8 modules, 11 wks/50h → 20 wks/120h.**

- m1 How the Web Works & HTML (5): HTTP request/response (eesqK59rhGA) · semantic tags (Dave Gray) · accessible forms · plus existing structure lessons
- m2 CSS Foundations (4): box model (rIO5326FgPE) · cascade & specificity (Kevin Powell) · design tokens (FuwQBWvscd0)
- m3 Layout & Responsive (4): flexbox (wsTv9y931o8) · grid (EiNiSFIPIQE) · responsive units (n9yI6fjkrfE)
- m4 JavaScript (5): fundamentals · arrays/objects (w9078dAjcrY) · DOM (y17RuWkWdn8) · async fetch (EL3PKEHggrE)
- m5 Accessibility (3): WCAG · screen reader testing (yV_ENQZq3fs) · audit lab
- m6 Performance (3): Core Web Vitals (cGiSr0MilsI) · 3G budget lab · images & fonts
- m7 Tools (3): Git (mAFoROnOfHs) · deploy (0P53S34zm44) · code review & handoff
- m8 Capstone

QA: frontend roadmap renders 8 modules · 20 wks / 120 h, all new modules present, no orphans/dupes.

## Round 16 — Video Editing pathway added (2026-12-30)

Build 1,409.82 kB. **9 pathways, 223 lessons.**

New pathway `video-editing` — 15 lessons, 6 modules, 12 wks / 60 h:
- m1 How Video Works: codecs & containers (-4NXxY4maYc) · timeline language · 3-act structure (7Y3DvzFSc4o) · audio basics
- m2 Cutting & Rhythm: pacing (pvdhQnetu9o) · CapCut full edit (j5_471mO14c) · DaVinci Resolve + proxies (SrJOE2pEp7A)
- m3 Sound & Colour: sound design (Wcxw3BPSt3A) · colour grading 101 (pAh83khT1no) · titles & captions
- m4 Short-form & Long-form: vertical video (eWavPkYQ06I) · YouTube edits (zjpUhz8FMZ0)
- m5 Client Work: pricing (DwUpsOLPyIs) · delivery specs & archiving
- m6 Capstone: 60s brand film + 3 vertical cutdowns to a written spec

QA: video-editing card renders, roadmap opens 6 modules · 12 wks/60 h, all modules present. No dupes/orphans.

Still to build: Animation / Motion Graphics, E-book Publishing, Mobile App Development.

## Round 17 — Backend rebuilt: 6 -> 25 lessons, 4 -> 6 modules, 22 wks / 140 h (2026-12-30)

Build 1,455.16 kB. **242 lessons.**

- m1 Foundations (5): terminal & env vars · HTTP/REST design (ByteByteGo _gQaygjm_hg) · Express routing/middleware/errors (CG-FJMU8rrk) · plus existing server + REST lessons
- m2 Data (6): SQL joins (G3lJAxg1cy8) · normalisation (GFQaEYEc8_8) · indexes (lYh6LrSIDvY) · migrations (mMsZPZKNc4g)
- m3 Auth & API Security (5): hashing (O6cmuiTBZVs) · JWT · BOLA/OWASP (nIWBp_nvzq4) · rate limiting (YXkOdWBwqaA) · checklist lab
- m4 Testing & Debugging (4): Jest (9L1qUckHdr8) · error contracts · structured logging · integration testing lab
- m5 Scale & Ops (4): Redis (z_NbVtbgBJw) · queues (NQ3fZtyXji0) · OpenTelemetry (iTRymaKNGLc) · Docker (DQdB7wFEygo)
- m6 Capstone: deploy, monitor, runbook

Depth rule from this round on: every new lesson carries 3 takeaways + **3 reading paragraphs** + 4-language transcript + 2 quizzes + a practical task.
QA: backend roadmap 6 modules · 22 wks / 140 h, all modules present, no orphans.

## Round 18 — Video on every lesson, short notes, Product & UX rebuilt (2026-12-30)

- 262 lessons; 261 have an embedded video (the one without is the graphic design exam). All IDs checked with YouTube oEmbed (`scripts/check_all.mjs`).
- Fixed: cy-135 had an empty player; cy-128 pointed to a removed video.
- Notes are now short: an everyday comparison + 3 points; longer reading is optional and collapsed.
- The language panel is labelled as SkillBridge notes, not a video transcript.
- Product & UX: 6 -> 26 lessons, 7 modules.
- Open: videos were chosen by title, channel and length, not watched end to end. A human spot-check per pathway is still needed.

## Round 19 — Data Analysis rebuilt 13 -> 23 lessons, 5 -> 7 modules, 22 wks / 134 h (2026-12-30)

Build 1,524.04 kB. **272 runtime lessons** (252 literal + 20 UX generated from uxContent.json).

- m1 Foundations (4): analyst role (ywZXpfdqg1o) · Excel VLOOKUP (xIynD1gFOLo) · spreadsheets that hold up · pivot tables
- m2 Clean data (4): types & validation · cleaning text/dates (_jmiEGZ6PIY) · clean before analysing · joining on a key (y5H6Yi3V4cw)
- m3 Python & SQL (6): pandas · SQL for analysts · GROUP BY/HAVING (nNrgRVIzeHg) · window functions (rIcB4zMYMas) · pandas groupby/merge (VRmXto2YA2I)
- m4 Dashboards (4): Power BI · Power Query · Tableau · dashboards people use
- m5 Visual storytelling (3): chart selection (o7F-tbBl_hA) · histograms · distributions
- m6 Statistics (3): correlation & confounding (8VWNSLmIjAw) · sample size & A/B (qItpKVY2XTU) · data quality handover lab
- m7 Capstone

QA: DA roadmap 7 modules · 22 wks / 134 h · Short notes present · "Think of it like this" card present · optional deeper reading present · video iframe playing · no duplicate or orphan lessons.

## Round 20 — Data Storytelling 8 -> 20 and AI Automation 19 -> 26 (2026-12-30)

Build 1,569.91 kB. **291 lessons. Every pathway now reads A.**

Data Storytelling (6 modules, 18 wks / 96 h):
- m1 Foundations: a story is a decision · three steps · key skills (WLvdz6l59Vo) · finding the one-sentence finding
- m2 Charts that argue: honest charts · chart choice · graphs that lie · annotating (storytelling with data oLvy5Erm23E) · colour (L-ya5-l9uRM) · misleading graphs (TED-Ed E91bGT9BjYk)
- m3 Numbers into words: SQL for analysts · KPIs (72uv612UhM8) · executive one-pager (SE-wnHBtP1s) · writing the recommendation
- m4 Delivery: talk structure · presenting to leadership (jizZKNnx9wA) · questions and uncertainty
- m5 Products of insight: dashboard narrative · portfolio piece
- m6 Capstone

AI Automation (26 lessons, 20 wks / 104 h) added: evaluation sets (6W92_t9FveA) · model selection economics · webhook deployment · agent observability · prompting vs RAG vs fine-tuning (IBM zYGDpG-pTho) · guardrails in production · handover runbooks.

Every one of the 291 lessons now carries a "Think of it like this" analogy (relate.json = 291 entries), short notes, optional deeper reading and a video or lab.

QA: DS 6 modules · 18 wks/96 h · AI 20 wks/104 h · short notes + relate + video iframe verified · no dupes, no bad refs, no orphans.

## Round 21 — the last three pathways built (2026-12-30)

Build 1,682.05 kB. **12 pathways, 337 lessons.** Every original request now exists as a course.

**Mobile App Development** — 16 lessons, 6 modules, 20 wks / 100 h
- m1 Foundations: how apps work (Code Hub -Uk9qH39S94) · choosing a stack · environment setup
- m2 Screens: first app end to end (Mosh 0-S5a0eXPoc) · Flutter fundamentals (Net Ninja 1ukSR1GRtMU) · navigation & layout (wLJ40GV2XEc) · lists, forms, validation
- m3 Data, state, offline: state without overkill · APIs, auth & secure storage · offline-first (Android Developers jaZ2gLMGUsM) · push notifications
- m4 Quality: real-device testing · performance on low-end phones
- m5 Store & release: listing, screenshots, privacy (John Kealy vCCECX3rGFc) · versioning & staged rollouts
- m6 Capstone: an installable app with store assets

**Animation & Motion Graphics** — 15 lessons, 6 modules, 18 wks / 92 h
- 12 principles (Alan Becker uDqjIdI4bF4) · motion design overview (TipTut) · storyboarding (gD2gEZWCNmo) · keyframes & easing (2WDpC6LnzSw) · first AE project · logo animation (rEYXgyuWy4s) · Lottie export (ZCgmv80k6mI) · Blender basics (CBJp82tlR3M) · rigging · explainers · sound & sync · delivery specs · pricing · client revisions · capstone

**E-book Writing & Publishing** — 15 lessons, 6 modules, 16 wks / 80 h
- how e-books sell · topic & validation · outlining (XxXpMrnqiAQ) · drafting (Jerry B. Jenkins) · chapter craft · writing for screens · self-editing (QPkTBqj2A2g) · editors & beta readers · KDP formatting (decO68mL-tU) · cover design (Penguin) · metadata · KDP publishing (Reedsy lkn2FowfkJI) · pricing & royalties · selling direct with Paystack/Gumroad · capstone

relate.json now covers all 337 lessons.

QA: 12/12 pathway cards · Mobile 6 modules 20/100 · Animation 6 modules 18/92 · E-book 6 modules 16/80 · short notes + analogy cards render · no dupes, no bad refs, no orphans.

## Round 22 — mentorship actually takes payment (2026-12-30)

Mentorship was a screen with no money in it. It now runs the whole loop: request → transfer → reference → mentor confirms → session details. Learning stays free; nothing in the 337 lessons or 12 pathways is gated.

**Database** — `supabase/migrations/0005_mentorship.sql`, applied live
- `public.mentorship_requests`: learner, package, amount (naira), mentor, goal, preferred window, status (`awaiting_payment · payment_sent · confirmed · completed · cancelled`), payment reference, scheduled time, meeting link, mentor note.
- `public.is_mentorship_staff()` — SECURITY DEFINER role check, so policies can read `profiles.roles` without exposing other people's rows.
- 5 RLS policies: read own, read staff, insert own, update own (cannot self-confirm), update staff.
- Verified: anonymous `select` returns `[]`, anonymous `insert` returns **401**. A learner can record a reference or cancel; only a mentor/admin can confirm.

**App**
- `src/data/mentorship.ts` — 6 mentors on a deliberately mixed roster (Lagos, Abuja, Nairobi, Casablanca, Stockholm, São Paulo) with honest time zones and languages; 4 packages: Portfolio & CV review ₦15,000 · 1:1 session ₦25,000 · Career sprint ₦45,000 · 6-week pack ₦90,000.
- `src/services/mentorship.ts` — request/queue/payment/confirm calls.
- `src/components/views/MentorshipView.tsx` — package + mentor pickers, goal form, payment card, live status tracker, history table, and a **Mentor desk** for tutor/admin accounts.
- New `mentorship` view in the sidebar (HeartHandshake), permissions and TopBar copy.
- Plain-language promises on the page: nothing hidden in naira, 24-hour rescheduling rule, no job guarantee, and paying is optional.

**QA (`qa/round22-play.cjs`, `qa/round22b-play.cjs`)**
- Learner: sign up → Mentorship → pick *Career sprint* + Nadia → submit → card shows ₦45,000 and the transfer step → reference recorded → status *Payment recorded*. 4/4 packages, 6/6 mentors, zero console errors.
- Staff: admin account (code read from env, never written to the repo) → Mentor desk lists the paid request → confirm with date + link + note → learner card shows *Confirmed* with *Join the session*.
- DB row confirmed: `Career sprint · 45000 · confirmed · TRF-QA-778129 · 2027-01-09`.
- QA accounts purged: `auth.users` back to 1, `mentorship_requests` 0.

**To switch on real payments:** fill `PAYMENT` in `src/data/mentorship.ts` with the bank name, account name and account number. Until then the payment card tells the learner their transfer details arrive by email.

## Round 23 — mentors own their money; experienced learners choose where they start (2026-12-30)

**Two corrections from the founder, both built.**

1. *"Who collected the deal should see the money that enters, and all mentors should be able to input their bank details in the app so the learner can see them and pay."*
2. *"People who are experienced should not have to start at lesson one — they should be able to pick where they want to start."*

### Mentor seats and per-mentor payout details

**Database — `supabase/migrations/0006_mentor_seats.sql`**
- `public.mentor_profiles`: one row (seat) per mentor — `chidi · hannah · nadia · lucas · amaka · wanjiru`. Columns: `user_id` (the mentor's own account), `bank_name`, `account_name`, `account_number` (6–20 digits, checked), `payment_note`.
- Seats are handed out by an administrator only: `assign_mentor_seat(mentor_id, email)` / `release_mentor_seat(mentor_id)` / `mentor_seat_directory()`. A stranger cannot claim a seat, so nobody can redirect a learner's payment to their own account. One account, one seat.
- A seated mentor can update **only** the four payout columns of **only** their own seat (column-level grants + RLS); `user_id` and `mentor_id` are not writable, so they cannot hand the seat on or move their bank details to another mentor.
- Who can read payout details: the seat holder, a platform administrator, and a learner who has a live request with **that** mentor. Everyone else (stranger, plain tutor, learner with no request, anonymous) reads nothing.
- `mentorship_requests` gained two policies: `mentorship_select_mentor` / `mentorship_update_mentor` via `is_mentor_seat(mentor_id)`. A plain `tutor` no longer sees the payment queue at all — `is_mentorship_staff()` is now **admin only**.
- New trigger `protect_mentorship_amount()`: package, amount and learner on a request can never be edited after creation — not by the learner, not by the mentor.
- Verified in a real Postgres engine (PGlite, migrations run verbatim, Supabase `auth` bits stubbed) — **36/36 checks pass**, including: mentor saves payout details ✓, mentor cannot edit another mentor's seat ✓, stranger/tutor/learner-without-request/anon read 0 rows ✓, learner sees only their own mentor's account ✓, learner cannot self-confirm ✓, mentor cannot confirm another mentor's deal ✓, amount cannot be raised ✓, one account cannot hold two seats ✓, releasing a seat removes access ✓.

**App**
- `src/components/views/MentorDesk.tsx` — `PayoutForm` (bank, account name, account number, note), `MoneySummary` (money in · transfers to check · not paid yet), `SeatDirectory` (admin: give a seat by email, release it, see who holds what), `PayoutDetails` (learner-facing card with copy buttons for bank, name and number).
- `MentorshipView` now resolves the signed-in account's seat (`my_mentor_seat()`):
  - **Mentor with a seat** → *Mentor desk · {name}*: their own deals only, their own money totals, their payout form. The learner's name, email and transfer reference are shown on each card.
  - **Administrator** → *Mentor desk · every mentor*: all deals for oversight, the seat directory, and payouts visible for support.
  - **Learner** → on their request card, their mentor's real bank details with one-tap copy, and a line saying plainly that the account belongs to the mentor, not SkillBridge.
- While the migration is unapplied the page falls back to Round 22 behaviour (`my_mentor_seat` missing → probe `ready:false`), so nothing breaks in the meantime.

**QA**
- `qa/round23-play.cjs` — placement (panel, 3 shortcuts, lesson picker, jump inside the player) + learner mentorship request: all pass, 0 console errors. Screenshot `qa/screenshots/9Z-placement.png`.
- `qa/round23c-mock.cjs` — the post-migration screens exercised with mocked REST replies, so they are proven before the database is touched: mentor desk with own deals and money tiles ✓, payout form saves and flips to *Learners can pay you* ✓, learner card shows the mentor's bank/name/number with 3 copy buttons and "belongs to your mentor, not to SkillBridge" ✓, admin seat directory lists 6 seats (5 open + 1 seated with email + payout badge) with 5 *Give seat* buttons ✓, 0 console errors. Screenshots `10B-mentor-own-desk.png`, `10C-learner-sees-mentor-account.png`, `10E-admin-seats.png`.
- `qa/round23b-play.cjs` — the real end-to-end run (mentor signs up → admin gives seat → mentor saves bank details → learner pays → mentor confirms → learner sees the link). It reports "SEATS NOT ENABLED YET" and exits cleanly until the migration is applied, then runs the whole loop.
- Screenshot `10A-mentorship-payout.png` — pre-migration learner state (honest "payout details not added yet" note).
**Purge helper** — `qa/purge-qa.cjs` deletes QA accounts through the public API (`delete_my_account`), so QA leaves no rows behind even without database access.

### Choose where you start (placement, not a gate)

- `PathwayDetailView`: a panel under the pathway hero — *"Already know some of this? Choose where you start."* Three shortcuts (lesson 1 · *I know the basics → Module 3* · *I already work in this → Module 5*, computed from that pathway's own modules) plus a grouped `<select>` of **every lesson by module**. Choosing one previews module, title, minutes and format, then opens that lesson.
- `LessonPlayerView`: a **Jump to** select in the lesson header listing every lesson of the same pathway with ✓ on completed ones, and "Lesson 14 of 25 — nothing is locked, start wherever you need".
- Nothing is marked complete unless the learner completes it; nothing is locked. Opening a lesson still updates "Continue pathway" to that point.

**Pending to go live (needs a database run):** `supabase/migrations/0006_mentor_seats.sql` has not been applied to `dfjgmzoghykwlwandiie` yet — no database access in this session. Until it runs: the placement feature is live, and the mentorship page behaves exactly as in Round 22. Once applied, seats, payout details and per-mentor money work with no further code change.

## Round 24 — repairs after the two parallel round-23 branches collided (2026-12-30)

A second round-23 branch had been pushed and deployed while another was being built locally. The deployed branch (mentor **seats**, admin assigns by email, no self-claim) is the better model, so it is the one kept. This round repairs what the collision left broken in the live database and fixes three real bugs found while testing it.

**Database repaired**
- `mentor_profiles` and its six seats **did not exist** in the live project, so the deployed seat UI had no table behind it. Applied `0006_mentor_seats.sql` for real (table, seats, helper functions, policies, amount-immutability trigger).
- `is_mentorship_staff()` had been dropped by the other branch while the deployed code still calls it. Restored (admin-only).
- Removed the duplicate objects from the discarded branch (`public.mentors`, `current_mentor_id`, `is_mentorship_admin`, `has_request_with_mentor`, `mentor_payment_details`, `claim_mentor_profile`, `release_mentor_profile`, two stray policies).
- Added `admin_reset_mentor_seat()` — an admin can clear a retired seat's payout details and free it. Without it the last bank details sat on a seat forever, because only the seat holder may edit those columns.

**Bugs fixed in the app**
1. `mentor_seat_directory()` raised **42804** (`auth.users.email` is varchar(255), the function returns text) — an admin could never see who held a seat or free one up. Cast added; admin seat list now shows *Seated · email* and *Payout details added*.
2. A new mentorship request did not re-read the mentor's payout details, so the payment card stayed empty until a reload. It now refreshes the moment the request exists.
3. The payout form reset itself if the saved row arrived while a mentor was typing (the button stayed disabled). Syncing now happens only against a saved-value fingerprint and never over unsaved typing.
4. Dashboard followed the first enrolled pathway regardless of where you were working. `activePathwayId` is recorded on every lesson open, so after using the placement picker in Backend the overview resumes there — not lesson one of Graphic Design.

**QA — `qa/round23b-play.cjs`, now repeatable** (it resets the Lucas seat with the new admin helper before running, and its tile assertion is case-insensitive because the tiles are uppercase)
`1` desk hidden before seat · `2` seat panel + seat given · `3` payout form + saved · `4` learner sees ZENITH/account/copy buttons, cannot confirm, reference recorded · `5` mentor sees the deal, ₦25,000, learner name, reference · `5` mentor confirms · `6` learner sees Confirmed + join link + note, still cannot see another mentor's details · `7` admin sees everything, seated + payout ready. **ERRORS: none.**
`qa/round24-placement.cjs`: picker opens *Level 3 · Validation and Error Handling Patterns* and the dashboard continues there. **ERRORS: none.**
Regressions: `smoke` clean, 337 lessons / 12 pathways / no duplicate ids. QA accounts purged; `auth.users` 1, `mentorship_requests` 0, seats released.

## Round 25 — protection against a mentor taking the money and disappearing (2026-12-30)

The owner asked the right question: if the money lands in the mentor's own account, what stops a scam? Honest answer: **SkillBridge cannot reverse a transfer it never held**, so the protection has to be in what the app permits *before* anyone pays. `supabase/migrations/0007_mentor_safeguards.sql`.

**What is enforced now**
1. **The account must be the mentor's own name.** `set_mentor_payout()` normalises the typed account name and requires every word of the roster name to appear. "Chinedu Okonkwo" on Lucas Ferreira's seat is refused with: *"Payments learners send must reach the mentor they booked."*
2. **Changing the account sends the seat back to review.** A first-time account is fine; a *change* to an already-live account sets `payout_review_required`. The `mentor_profiles` select policy hides the row from learners while it is flagged, so a learner can never be asked to pay into an account nobody has checked. An admin clears it with **Clear payout**.
3. **A trail of who was checked.** Giving a seat records `identity_verified_at` and `verified_by`: handing out a seat *is* the identity check.
4. **The learner's record of what happened.** After a mentor confirms, the learner answers *Did this session happen?* plus a score. No-show counts are public on the mentor's card; two of them set `suspended`, which stops the seat from being paid until an admin reviews it (**Pause seat**).
5. **A public track record before paying.** Every mentor card shows sessions delivered, average score and no-shows — "New on SkillBridge" honestly when there is no history yet.
6. **Plain warnings.** A yellow block above the packages says the money goes to a person, that we cannot reverse it, and never to pay an account that arrives in a message.

**Verified with real accounts** (`qa/round25-safeguards.cjs`, `qa/round25b-prefill.cjs`)
`A` wrong account name refused · `A` own name accepted · `B` learner sees account · `B` changing the number sets `under_review` and `payout_ready:false` · `B` learner no longer sees the new number · `B` admin clears · `B` learner sees it again · `C` mentor confirms · `C` learner reports "it did not happen" · `C` no-show lands on the record. Plus: saved payout details prefill the mentor form, and Save stays disabled until something is actually edited. Regressions: `round23b` (full seat→pay→confirm flow) and `smoke` clean, zero console errors.

**Bugs found and fixed while doing this**
- `admin_reset_mentor_seat()` left `payout_verified_at` set, so the next first-time save looked like an account change and flipped a fresh seat into review.
- My earlier "don't clobber typing" guard also blocked the saved payout from ever loading into the form. Replaced with an explicit `touched` flag.

**What this does not do** — and needs the owner's decision: it does not give a refund. A mentor can still take one payment and vanish; what they cannot do is hide their real name behind somebody else's account, keep a live account nobody reviewed, or avoid a no-show count that suspends the seat. True protection means holding the money until the session is delivered, which needs a Paystack account and the owner's business details (escrow/split payments).

## Round 26 — Mobile App Development rebuilt as a full course (2026-12-30)

Mobile was the weakest course on the site: 16 lessons, 6 modules, and **10 of the 16 lessons had no video at all** — they were placeholders labelled "Studio walkthrough". It is now a real course.

**31 lessons, 8 modules, 120 hours, 22 weeks — 30 of 31 lessons carry a verified official video** (the 31st is the capstone studio, which is a submission, not a lecture). Every video ID was confirmed through `youtube.com/oembed` and re-checked for embeddability (`html` present in the oEmbed response) before it was written into the data.

| Module | Lessons | What it covers |
| --- | --- | --- |
| 1 · Foundations | 4 | what the phone actually installs, choosing a stack, Expo on a real device, the battery/data budget |
| 2 · Screens & Layout | 4 | components and JSX, flexbox, FlatList at scale, keyboard and inputs |
| 3 · Navigation & State | 5 | Expo Router, stacks/tabs/params, state without ceremony, fetch with real error handling, forms |
| 4 · Data, Offline & Media | 4 | AsyncStorage honestly, SQLite and local-first sync, weak-network patterns, image cost |
| 5 · Device & Notifications | 3 | permissions, camera and pickers, push end to end |
| 6 · Quality | 3 | profiling re-renders, testing screens, accessibility |
| 7 · Release Engineering | 4 | environments and secrets, Android signing and Play Console, the iPhone path, data safety form |
| 8 · Career & Capstone | 4 | junior→senior roadmap, a CRUD app you can show, the interview loop with honest naira figures, the shipped capstone |

**Sources are official first:** Expo's own channel (setup, keyboard, SQLite, image picker, environments, both production builds), Android Developers (battery vitals, data safety), Supabase (push notifications), Codevolution, Net Ninja, Programming with Mosh, Fireship, Dave Gray, React Native School, Infinite Red, notJust.dev. Every lesson states the creator, links the original upload, and says views and earnings stay with the creator — nothing is re-hosted.

**Each lesson also has:** a one-sentence promise, three takeaways, four paragraphs of plain notes (`readingBody`), a "think of it like this" line written for a Nigerian reader (market stall, bike rider, generator), two caption cues in English/Spanish/French/Yoruba, and a two-question quiz that feeds the revision links.

**Verified** (`qa/round26-mobile.cjs`, all green): the pathway opens with 8 modules and 22 wks · 120h; all eight module headings render; the capstone is listed; the placement picker opens *Laying Out Screens with Flexbox* as "Lesson 6 of 31"; the lesson plays in-app in a YouTube iframe; short notes and the relate line render; the Quick Challenge tab shows the real question and marks an answer correct. No console errors. `npx tsc --noEmit` clean, `npm run build` ✓ (1,822.02 kB / 516.44 kB gzip).

**Fixed while building:** the placement panel printed "Module 4: Module 4 · Data, Offline & Media" because module titles already begin with their own number. The panel now strips that prefix before composing the label — this affected every pathway, not just Mobile.

**Housekeeping — open item:** two throw-away QA accounts (`mobqa-…`, `placement-…` at `@skillbridge.test`) were created by this round's tests and **could not be purged**, because the Supabase connector in this session now only sees the `subnova` and `Agritel` projects — access to `dfjgmzoghykwlwandiie` returned 403. They hold no real data and cannot see anyone else's. Purge them with `node qa/purge-qa.cjs <email> <email>` or once project access is restored: `delete from auth.users where email like '%@skillbridge.test';`.

## Round 27 — Animation rebuilt as a full course (2026-12-30)

Animation was the worst course on the site by the owner's own standard: **15 lessons, 6 modules, and 8 of those 15 had no video**. It is now the same shape as the rebuilt Mobile course.

**31 lessons, 8 modules, 110 hours, 20 weeks — 30 of 31 lessons carry a verified official video** (the 31st is the capstone studio, which is a submission, not a lecture). Every ID was confirmed through `youtube.com/oembed` and re-checked for embeddability before being written into the data.

| Module | Lessons | What it covers |
| --- | --- | --- |
| 1 · Foundations | 4 | what motion design is, the 12 principles, timing and spacing, choosing tools |
| 2 · Keyframes & Curves | 4 | interpolation, easing, the graph editor, parenting/nulls/anchors |
| 3 · After Effects Craft | 4 | first project done properly, trim paths, masks and mattes, text animation |
| 4 · Brand & Product Motion | 4 | logo idents, kinetic typography, Lottie export, script to storyboard |
| 5 · Character & 3D | 4 | DUIK rigging, walk cycles, puppet pin, Blender 3D |
| 6 · Sound & Finish | 3 | sound design and frame sync, finishing touches, colour consistency |
| 7 · Export & Delivery | 3 | codecs and alpha, one animation in five formats, aspect ratios and spec sheets |
| 8 · Business & Capstone | 5 | pricing in naira, client revisions, showreel, first job, the shipped explainer |

**Sources are official and practitioner-led:** School of Motion, TED-Ed, Alan Becker (the 12 principles and walk cycles), Adobe's own channel (parenting and nulls), Ben Marriott, Jake In Motion (graph editor, DUIK), Motion Nations, 7 Minute AE Tutorials, Ryan King Art (Blender), MoGraph Mentor, The Futur, Motion Hatch, Videomaker, Guerrilla Filmmaking. Every lesson names the creator, links the original, and states that views and earnings stay with the creator — nothing re-hosted.

**Each lesson:** a one-sentence promise, three takeaways, three to four paragraphs of plain notes, a local analogy (danfo, market stall, bus conductor, tailors' dress form), two caption cues in English/Spanish/French/Yoruba, and a two-question quiz wired into revision links.

**Verified** (`qa/round27-animation.cjs`, all green): pathway opens with 8 modules and 20 wks · 110h; all eight module headings render; the capstone is listed; the placement picker opens *The Graph Editor Is Where Animation Gets Made* as "Lesson 7 of 31"; the video plays in-app in a YouTube iframe; short notes and the analogy render; the Quick Challenge shows the real question and marks an answer correct. No console errors. All 30 video IDs re-checked as embeddable. `npx tsc --noEmit` clean, `npm run build` ✓ (1,904.10 kB / 542.23 kB gzip).

**Course count now:** Animation 31 · Mobile 31 · Cybersecurity 103 · Frontend 28 · AI Automation 26 · Product & UX 26 · Backend 25 · Graphic Design 25 · Data Analysis 23 · Data Storytelling 20 · E-book 15 · Video Editing 15 = **368 lessons** across 12 pathways.

**Still thin (next candidates):** E-book Publishing (15 lessons, 9 without video) and Video Editing (15 lessons, all with video but shallow). The Supabase connector is still returning 403 for `dfjgmzoghykwlwandiie`, so QA accounts from rounds 26-27 (`mobqa-…`, `placement-…`, `aniqa-…` @skillbridge.test) remain and must be purged with `node qa/purge-qa.cjs <email>…` once the email is known or project access returns.

## Round 28 — E-book Writing & Publishing rebuilt as a full course (2026-12-30)

The last thin course: **15 lessons, 6 modules, and 9 of those 15 had no video**. Now it is a complete publishing pipeline.

**31 lessons, 8 modules, 90 hours, 16 weeks — 30 of 31 lessons carry a verified official video** (the 31st is the capstone studio). Every ID was confirmed through `youtube.com/oembed` and re-checked as embeddable before being written into the data.

| Module | Lessons | What it covers |
| --- | --- | --- |
| 1 · Idea & Market | 4 | how e-books make money, choosing a finishable topic, titles and subtitles, validating demand |
| 2 · Structure | 4 | outlining non-fiction, story structure, chapter plans, sprints that finish a draft |
| 3 · Writing Craft | 4 | openings and hooks, clean prose, sentences that flow, writing for skimmers on phones |
| 4 · Editing | 4 | editing in passes, developmental editing, the four kinds of edit, beta readers |
| 5 · Production | 4 | EPUB formatting, covers at thumbnail size, front/back matter, keywords and categories |
| 6 · Publishing | 4 | Amazon KDP step by step, royalties and KDP Select, going wide, print on demand |
| 7 · Selling & Money | 4 | direct sales (Gumroad/Selar/Paystack), pricing and launch windows, email list, no-budget marketing |
| 8 · Rights & Capstone | 3 | ISBNs, copyright and licensing, the seven mistakes, then a published short book |

**Sources:** Reedsy, Kindlepreneur, Book Launchers, Mandi Lynn, Bookfox, Abbie Emmons, Jill Bearup (real royalty numbers), Natalia Leigh, The Plottery, David Webb, selfpublishingcom, Brian Jackson, plus creators who explain the money honestly. Every lesson names the creator, links the original and states that views and earnings stay with the creator.

**Nigeria-specific and honest throughout:** naira royalties arithmetic, Selar/Paystack for local sales, the KDP tax interview and 30% withholding risk, why a straight naira-dollar conversion is a bad price, and print editions for church/corporate bulk buyers.

**Verified** (`qa/round28-ebook.cjs`, all green): pathway opens with 8 modules and 16 wks · 90h; all eight module headings render; capstone listed; placement picker opens *Prose That Gets Out of the Way* as "Lesson 10 of 31"; the video plays in-app; notes and the analogy render; the Quick Challenge shows the real question and marks an answer correct. All 30 video IDs re-checked as embeddable. `npx tsc --noEmit` clean, `npm run build` ✓ (1,987.69 kB / 568.31 kB gzip).

**Course count now:** Mobile 31 · Animation 31 · E-book 31 · Cybersecurity 103 · Frontend 28 · AI Automation 26 · Product & UX 26 · Backend 25 · Graphic Design 25 · Data Analysis 23 · Data Storytelling 20 · Video Editing 15 = **384 lessons** across 12 pathways.

**Database housekeeping:** the Supabase connector was reconnected this round, and the QA accounts left by rounds 26-27 were purged (`delete from auth.users where email like '%@skillbridge.test'`). Verified after: 1 user (the owner), 1 profile, 0 mentorship requests, 0 ratings, 0 seated mentors. The round-28 QA account was purged through the app's own delete-account path.

**Only Video Editing (15 lessons) remains below the standard** — it has video on every lesson but shallow content.

## Round 29 — Video Editing & Post-Production rebuilt as a full course (2026-12-29)

The last course below the standard: **15 lessons across 6 modules, all with video but shallow** — one lesson per idea, no practice loop. It is now the deepest media course on the site.

**31 lessons, 8 modules, 90 hours, 16 weeks — 30 of 31 lessons carry a verified official video** (the 31st is the capstone studio, which has no video by design). Every ID confirmed through `youtube.com/oembed` (author name matched to the channel) and re-checked as embeddable before being written.

| Module | Lessons | What it covers |
| --- | --- | --- |
| 1 · Formats & Workflow | 4 | the six stages of an edit, choosing Premiere/Resolve/Final Cut/CapCut, folder hygiene and naming, codecs and proxy files |
| 2 · Cutting & Assembly | 4 | ingest and bins, the rough cut and losing material, J-cuts and L-cuts, b-roll that earns its place |
| 3 · Story & Rhythm | 4 | story structure for editors, cutting to music, rhythm and the pause, why transitions look cheap |
| 4 · Colour Correction & Grading | 4 | correct before you grade, reading scopes, matching shots from different cameras, LUTs honestly |
| 5 · Audio & Music | 4 | levels and LUFS, rescuing bad dialogue, licensed music, mixing dialogue with music and effects |
| 6 · Motion & Effects | 4 | keyframes and velocity, speed ramps, clean green screen keys, motion graphics templates |
| 7 · Delivery & Formats | 3 | export settings per platform, reframing for vertical, readable captions plus an SRT |
| 8 · Client Work & Capstone | 4 | pricing in naira, revisions without churn, portfolio and outreach, then a 60-second brand film with three cutdowns |

**Sources:** DaVinci Resolve and Adobe official channels, Darren Mostyn (professional colourist), Film Riot, Film Editing Pro, Curtis Judd (production audio), Jason Yadlovski, tutvid, StudioBinder-adjacent editors, Olufemii (codecs), Katie Steckly (b-roll), plus Nigerian creator David Mbugua on burning in subtitles. Every lesson names the creator, links the original and states that views and earnings stay with the creator.

**Local, honest framing throughout:** pricing bands that reflect what Lagos clients actually pay per edit, 50% deposits and master-file release on final payment, 50 Hz electrical hum (not 60), data-cost awareness for large uploads, and captions as the primary channel for a muted, public-transport audience.

**Verified** (`qa/round29-video.cjs`, all green): pathway opens with 8 modules and 16 wks · 90h; all eight module headings render; the capstone is listed; the placement picker opens *Correction Before Grading* as "Lesson 13 of 31"; the YouTube embed plays in-app; short notes and the analogy render; the Quick Challenge shows the real question and marks the answer correct. Regression harnesses re-run green after the rebuild: `qa/smoke.cjs` (ERRORS: none), `qa/round27-animation.cjs` (8 modules · 20 wks / 110 h · 31 lessons), `qa/round23b-play.cjs` (mentor seat, payout, learner confirmation, admin view), `qa/round25-safeguards.cjs` (payout-name refusal, review flag, rating). All 30 video IDs re-checked embeddable (bad: none). `npx tsc --noEmit` clean, `npm run build` ✓ (2,066.89 kB / 592.56 kB gzip).

**Course count now — every pathway is a full course:** Cybersecurity 103 · Mobile 31 · Animation 31 · E-book 31 · **Video Editing 31** · Frontend 28 · AI Automation 26 · Product & UX 26 · Backend 25 · Graphic Design 25 · Data Analysis 23 · Data Storytelling 20 = **400 lessons across 12 pathways**.

**Database housekeeping:** QA accounts from rounds 27–29 (`aniqa-…`, `veqa-…`, `safe-mentor/learner/admin-…` @skillbridge.test) purged. Verified after: 1 user (the owner), 1 profile, 0 mentorship requests, 0 ratings, 0 seated mentors.

## Round 36 — one vocabulary: learners, tutors, tutor sessions (2026-12-30)

The owner asked whether "mentor" was the right word. It was not — the product has exactly two people in
it that a learner ever meets: someone learning, and someone tutoring them. Every "mentor" a learner or
tutor could read has been replaced, and the naming now lives in **one file** so it can be re-voiced in a
single edit: `src/brand.ts` (`learner`, `tutor`, `sessions`, `studio`, `team`, internal `admin`).

**What changed in words (not behaviour):**
- Sidebar role tab *Mentor* → *Tutor*; nav *Mentorship* → *Tutor sessions*; workspace label
  *Tutor & Mentor* → *Tutor Studio*.
- TopBar *Mentorship* → *Tutor sessions* ("One-to-one time with a tutor — learning stays free") and
  *Tutor & Mentor Workspace* → *Tutor Studio* ("Post free lessons & take one-to-one requests").
- Sign-up: *I teach or mentor* → *I teach or tutor*, described as posting free lessons and taking
  one-to-one requests (matches the round-34 decision).
- Everywhere a human review is described — lesson player, portfolio, trust/policy text, dashboard,
  pathway briefs, admin rules, tutor studio — "mentor" is now "tutor"; *Mentor check before portfolio*
  → *Tutor check before portfolio*; "Become a mentor" → "Become a tutor".
- The paid 1:1 catalogue: *1:1 mentorship session* → *1:1 tutor session*, *Six-week mentorship pack* →
  *Six-week tutor pack*, and the page opens with "A tutor beside you, when you want one".
- Attribution for SkillBridge's own lessons: creator *SkillBridge mentor* → *SkillBridge tutor* (114
  rows in `seedData` plus 8 in the newer course files).
- Removed the dead **Administrator access code** block from the sign-up screen — with the admin option
  gone, that code could only ever be dead code sitting in the bundle. Tutor-facing copy that said
  "an administrator" now says "the SkillBridge team"; the tutor status chip "Awaiting Admin check" is
  now "With the SkillBridge team".

**Verified** (`qa/.namingcheck.cjs`, 390×844, on the built app): learner pass — landing, sidebar, Tutor
sessions, Lesson Studio and Portfolio all report `'mentor' ×0 · 'admin' ×0`; sidebar reads
*Overview · Pathways · Lesson Player · Practice & Pace · Study Rooms · Tutor sessions · Portfolio & Certs*.
Tutor pass — sidebar adds *Tutor Studio* with the Learner | Tutor switcher, tutor studio copy
`'mentor' ×0 · 'admin' ×0`. Sign-up screen offers only *I am here to learn* / *I teach or tutor*.
`npx tsc --noEmit` clean, `npm run build` ✓. Screenshots `13A-naming-learner-sidebar.png`,
`13B-naming-tutor-sessions.png`, `13C-naming-tutor-studio.png`, `13D-naming-signup.png`.

**Left alone deliberately:** database columns and service/RPC names still say `mentor_*`
(`mentor_profiles`, `mentorship_requests`, `my_mentor_seat`, `assign_mentor_seat`). They are invisible
to every user and renaming them means a migration with zero user-visible gain. Say the word and it can
be done as a pure refactor.

## Round 37 — the tutor you book is the tutor you watched (2026-12-31)

Until this round a tutor's free lesson lived only inside their own account, so "the tutor whose lesson you just
watched" was impossible: a learner's Tutor sessions page showed six fixed people they had never seen teach.
Now a tutor's lesson goes to a **shared shelf** and the people on that shelf are the people a learner can book.

**Database — `supabase/migrations/0008_tutor_lessons.sql`, applied live**
- `public.tutor_lessons` — one row per free lesson: the tutor's name/headline/city/languages, whether they take
  1:1 requests, the lesson itself, and `status` (`pending` → `approved` / `needs_revision`).
- **The review gate is in the database, not the browser.** Trigger `protect_tutor_lesson_review()` forces every
  insert to `pending` and raises `42501` if a tutor edits `status`, `review_note`, `reviewed_at` or `author_id`.
  A trusted server-side connection (no JWT, i.e. the owner in the SQL editor) is allowed through.
- RLS: everyone signed in reads `approved`; a tutor also reads their own drafts; only a keeper reads everything.
- `public.is_platform_keeper()` (admin role only) and `public.review_tutor_lesson(id, decision, note)` — the
  keeper's approve / ask-for-revision call, SECURITY DEFINER, revoked from `public`.

**App**
- `src/services/tutorCatalogue.ts` — published list, the keeper's queue, publish (forced pending), review, and a
  per-lesson "open to 1:1 requests" switch.
- `src/data/tutorDirectory.ts` — turns the shelf into a directory: tutors are grouped as **"From the lessons you
  can watch"** (recognised by name, with how many lessons and how many *you* completed) and **"SkillBridge tutor
  roster"** (the people who list hours, languages and payout seats). A roster tutor who publishes a lesson is
  promoted into the first group, once, with their seat details intact.
- Published lessons also join `allLessons`, so a learner can reach them from the pathway list and the jump list,
  and they play through the same `youtube-nocookie` embed.
- `MentorshipView` — the picker leads with the tutors you have watched, each card naming their lesson and offering
  "Watch their free lesson"; a request now carries the tutor's name so off-roster tutors are bookable.
- `AdminView` — new **"Free lessons waiting to publish (n)"** panel with Approve &amp; publish free / Ask for
  revision. The old per-device list is retitled **"Submitted from this device"** so the two are never confused.

**Verified end to end on the built app (390×844, two real accounts, `qa/.tutorshelf.cjs`)**
1. Tutor signs up → Tutor Studio → posts "Spacing That Survives a Small Screen" → row lands on the shelf `pending`.
2. Keeper approves → `status='approved'`, `reviewed_at` set. A browser account cannot do this: the trigger refuses.
3. A *different* learner signs up → Tutor sessions shows **"From the lessons you can watch"** first:
   `Amina Bello · Teaches Graphic Design & Brand Identity · 1 free lesson · "Spacing That Survives a Small Screen"`.
4. "Watch their free lesson" opens the lesson, credited to the tutor, `youtube-nocookie` embed present.
5. Keeper console shows `Free lessons waiting to publish (1)` with the approve buttons.
6. `ERRORS: none`. Screenshots `14A`–`14E`; the card proof is `14D-shelf-tutor-cards.png`.

**Housekeeping:** demo rows and all `@skillbridge.test` accounts deleted — shelf 0 rows, `auth.users` back to 1
(the owner). The owner's account still holds `learner + admin`.

## Round 38 — a lesson belongs to its pathway (2026-12-31)

The owner asked the sharp question: if a tutor posts a graphic design lesson, why would a mobile learner see it?
They should not. Every tutor lesson is now scoped to the pathway it was posted under — for the lesson itself and
for the tutor offering sessions.

**Rules now enforced in the app**
- A tutor lesson appears in a learner's world only when **that learner is on the lesson's pathway** (joined it):
  not in the "Free lessons from tutors on your pathways" strip, not in the lesson jump list, not in the pathway
  roadmap of any other pathway. A direct link still opens it — nothing is broken, it is simply not advertised.
- **Tutor sessions are scoped the same way.** The page says *"Showing tutors who teach X — the pathways you are on"*,
  lists **From the lessons you can watch** and **Bookable on your pathway** first, and puts everyone else behind one
  honest button: *"Show tutors from other pathways (n)"*. Every card now carries pathway chips so the fit is visible.
- A learner who has joined nothing yet is told so, and sees every tutor rather than an empty page.
- Tutor Studio tells the tutor, next to the form: *"Only learners on **{pathway}** will see this lesson, and only they
  will find you on Tutor sessions for it. Post under more than one pathway if you teach more than one."*

**Verified with two real accounts on the built app** (`qa/.pathwayscope.cjs`, 390×844)
- Learner on **Mobile App Development only** — enrolled `["Mobile App Development"]` · catalogue strip **absent** ·
  lesson **absent** from the catalogue and from all 12 jump-list groups · tutor **not** offered up front, sitting
  behind `Show tutors from other pathways (1)` and revealed only when the learner asks.
- Learner on **Graphic Design & Brand Identity only** — strip **present**, lesson present in the catalogue **and** in
  the jump list, tutor offered first under *From the lessons you can watch*.
- `ERRORS: none`. Proof: `15C-scope-mobile-sessions.png` (scoped list + toggle), `15A/15B-scope-*.png`.

**Housekeeping:** the demo lesson and all `scope-*@skillbridge.test` accounts were deleted — shelf 0 rows,
`auth.users` back to 1. The owner's account still holds `learner + admin`.

## Round 39 — tutor sessions are same-pathway only (2026-12-31)

The owner's follow-up: if the *lesson* is pathway-scoped, the *session* must be too. Nobody should be able to book
a tutor who does not teach what they are studying. The "show tutors from other pathways" escape hatch is gone —
deleted, not hidden.

**What changed**
- `MentorshipView` keeps only two lists, both filtered to the learner's joined pathways: **From the lessons you can
  watch** and **Bookable on your pathway**. Tutors outside those pathways are not rendered anywhere on the page.
- **The request form does not exist when there is no tutor to book** — replaced by a plain panel: *"Join a pathway
  first"* (nothing joined) or *"No tutor teaches your pathways yet"* with the honest promise that every lesson stays
  free meanwhile.
- **The default pick is the tutor you have watched.** The selection falls to `bookableIds[0]`, which is the lesson
  tutor, so the form reads *"3 · Tell Amina Bello what you need"* rather than an unrelated roster name. A learner's
  own tap is never overridden afterwards.
- **A defensive guard on submit**: if the selected tutor is not in the bookable set, the request refuses with
  *"Pick a tutor who teaches a pathway you are on."* — so a stale id in state can never create a booking.
- Empty-state copy explains the rule instead of hiding it: *"A tutor is never offered outside the pathway they teach."*

**Verified with three real accounts on the built app** (`qa/.strictscope.cjs`, 390×844)
| learner joined | lesson tutor visible | roster visible | show-others switch | request form | form targets |
|---|---|---|---|---|---|
| Mobile App Development | **no** | Lucas Ferreira only | **gone** | present | Lucas Ferreira |
| Graphic Design & Brand Identity | **yes** (Amina Bello) | yes, design tutors | **gone** | present | Amina Bello |
| nothing | no | no | **gone** | **absent** | — (empty state shown) |

`ERRORS: none` on all three. Proof `16A-strict-mobile.png`.

**Housekeeping:** demo lesson and every `strict-*@skillbridge.test` account deleted — shelf 0 rows, `auth.users` 1.

## Round 40 — a tutor's pathway picker is anchored, and the keeper sees the fit (2026-12-31)

Round 39's scoping is only as good as the pathway a tutor picks, so the picker can no longer wander:

**Tutor Studio**
- If the tutor has **already had a lesson approved**, the pathway select opens with their own pathways in a group
  called **"Your pathways — already approved"**, and every other pathway sits in **"Teach a new pathway — goes
  through review"**. The default selection is a pathway they are already trusted on.
- Picking anything in the second group raises an amber panel before submit: *"New pathway for you. You have not had a
  lesson approved on **X** yet, so this one is read closely before it publishes. If it is approved, that pathway stays
  on your list for next time."*
- A tutor with **no approved lesson yet** keeps the full list, with the honest line: *"This first lesson is what puts
  you on a pathway, so pick the one your work actually belongs to."*
- Verified pathways are derived from `tutor_lessons` rows with `status = 'approved'` for that author — no new table,
  and no way for a tutor to grant themselves one.

**Admin & Safety → Free lessons waiting to publish**
- Every pending row now carries a fit badge: **"First lesson on this pathway — check the fit"** (amber) when the
  tutor has never had a lesson approved there, or **"Already approved on X"** (green) when they have. The keeper
  reviews exactly the risky case, and nothing else changes colour.

**Verified on the built app** (`qa/.pathwaylock.cjs`, 390×844)
- New tutor, no history: full list + the first-lesson note. `FIRST-TIME NOTE: true`, `ERRORS: none`.
- Same tutor after one graphic design lesson was approved: optgroups
  `["Your pathways — already approved" → Graphic Design & Brand Identity]` and
  `["Teach a new pathway — goes through review" → 11 pathways]`; default `Graphic Design & Brand Identity`;
  *"You are approved on Graphic Design & Brand Identity."*
- Switching to Frontend Web Engineering raises the amber new-pathway panel (`WARNING SHOWN ON NEW PATHWAY: true`).
- Keeper console on a pending backend lesson from the same tutor: `Free lessons waiting to publish (1)` with the
  **FIRST LESSON ON THIS PATHWAY — CHECK THE FIT** badge.
- Proof: `17A-lock-first-lesson.png`, `17C-lock-new-pathway.png`, `17D-lock-picker.png`, `17E-lock-admin-badge.png`.

**Housekeeping:** demo lessons and every `lock-*@skillbridge.test` account deleted — shelf 0 rows, `auth.users` 1.

## Round 41 — you can only book a tutor whose free lesson you finished (2026-12-31)

The trust ladder is now complete. A learner cannot pay a stranger they have never seen teach: the request form
stays shut until that tutor's free lesson has been finished.

**The three groups on Tutor sessions**
1. **Ready to book — you have watched their lesson** (green). The card names the lesson: *"You finished 'Spacing
   That Survives a Small Screen' — you can book"*, with a `You finished 1` chip. These are the only bookable tutors
   and the only ones the request form can address.
2. **Finish their lesson to unlock a session** (dashed card, not selectable). *"Watch their lesson and mark it
   complete — then you can book Amina."* The lesson link sits right there; watching is free.
3. **Not booking yet — no free lesson to watch.** Roster tutors who have published nothing cannot be unlocked and
   therefore never book, stated plainly rather than hidden.

Below the picker, when nothing is unlocked yet, an amber panel replaces the form: **"One lesson first, then you can
book"** — explaining that the lesson costs nothing and nothing is charged until a session is agreed.

**Enforcement** — `bookableTutors = tutors on your pathway AND finished (watchedCount > 0)`. The request form only
renders when that set is non-empty, and `submit` re-checks it: *"Watch their free lesson and mark it complete first —
then you can book them."* Locked cards are `disabled`, so they cannot even be selected.

**Verified end to end with one real account** (`qa/.watchgate.cjs`, 390×844, `ERRORS: none`)
- Visit 1, joined Graphic Design, nothing watched: locked section ✓ · "Ready to book" absent ✓ · request form absent ✓
  · one-lesson panel present ✓ · roster blocked ✓
- Opens the lesson, presses **Mark complete**
- Visit 2: "Ready to book" present ✓ · unlocked note naming the lesson ✓ · request form present ✓ ·
  heading reads **"3 · Tell Amina Bello what you need"** ✓
- Proof `18A-gate-locked.png`, `18B-gate-unlocked.png`.

**Honest limit:** "watched" currently means *marked complete*, because that is the only signal the app has. A learner
could press it without watching. Stricter options if wanted: require the lesson's quick check, or count only after
X% of the video duration.

**Housekeeping:** demo lesson and every `watch-*@skillbridge.test` account deleted — shelf 0 rows, `auth.users` 1.

## Round 42 — "watched" now means played, with a real meter (2026-12-31)

Round 41 gated booking on a *click* ("Mark complete"). This round makes watching mean something: seconds are
counted, and 60% of the lesson's stated length is required before a tutor unlocks.

**How seconds are counted** — `src/hooks/useWatchProgress.ts`, `src/utils/watch.ts`
- Preferred source: the **official YouTube IFrame API** (`enablejsapi=1`, `onStateChange`). Seconds accrue only while
  the player reports `PLAYING` — pause, buffer, ended or never-started all stop the clock. If the player is ready and
  the learner has not pressed play, the page says so: *"Press play — the meter counts the video, not the page."*
- Fallback source: engaged time while the lesson is on screen and the tab is visible. This covers what the app
  already warns about — a network or in-app browser that blocks YouTube — and text-first lessons, where the lesson
  genuinely *is* the reading. A hidden tab never counts, in either mode.
- Threshold: `max(45 s, 60% of durationMinutes)`. Progress is banked per lesson in `state.watchSeconds`
  (`null`-safe for older accounts) and only ever increases — it syncs with the rest of the learner state.

**In the player** — a meter under the video: `3:24 of 7:12 · 47%`, a progress bar, and on reaching the share
*"Watched — 7:12 played, this tutor is unlocked"*. The copy states the real numbers, never "mostly watched".
The "Mark complete" button still records completion; completion and watching are now two different things.

**In Tutor sessions** — the gate uses watch seconds, not the completed list: a dashed tutor card shows either
*"Watch their lesson first"* or the honest partial *"35% watched — keep going and you can book Amina."*

**Verified on the built app** (390×844)
- **Video mode** (`qa/.watchmodes.cjs MODE=video`): the player API reports ready, nothing plays, and the meter stays
  `0:00 of 0:45 · 0%` for 70 seconds — page-open time is **not** credit. `Press-play hint: true`. Sessions stays
  locked. This is the strictness that was asked for.
- **Reading mode** (`MODE=reading`, Text-first toggle): `0:15 · 33%` → `0:30 · 67%` → `0:40 · 89%` →
  `0:55 played — this tutor is unlocked` → Tutor sessions shows **Ready to book**. `ERRORS: none`.
- Proof `19D-mode-video.png`, `19D-mode-reading.png`, `19A/19B/19C-meter-*.png`.

**Honest limit:** in text-first mode "watched" means time with the lesson text on screen, because there is no video
to measure. If that is too generous, the next tightening is a two-question check on the lesson after the meter fills.

**Housekeeping:** demo lesson and every `meter-*` / `mode-*@skillbridge.test` account deleted — shelf 0, `auth.users` 1.

## Round 43 — the breather ends by itself and puts you back in your lesson (2026-12-31)

The five-minute break used to count down to `00:00` and then just sit there. Finishing a rest meant finding and
pressing **Back to learning** — a small thing that felt like the app had stalled on you.

**What happens now** — `src/components/Modals.tsx` (`BreakModal`), `src/App.tsx` (`handleBreakComplete`)
- The clock reaches `00:00` **on its own** and the panel flips to *"Break complete — taking you straight back to
  \"<lesson>\" — nothing to press."* Two seconds later the modal closes itself and the learner is **in Lesson
  Studio, on the exact lesson they left**, with a toast confirming it.
- The countdown is anchored to a real wall-clock deadline (`Date.now() + 300 000`), not to interval ticks, so a
  backgrounded or throttled tab still finishes on time instead of drifting. Pause holds the remaining time; resume
  restarts the deadline from it.
- Where they land depends on where they were: opened from Overview, Practice or anywhere outside the player, the
  return takes them **into** the lesson workspace (that is the "working space"). Opened inside a lesson, they stay
  on it — the modal was only an overlay, so the video, scroll position and watch meter are untouched.
- The panel now says where they are going *before* the five minutes are up: *"When the five minutes are up we take
  you straight back to \"<lesson>\" — no button to press."* No surprises.
- Control is kept, not removed: **Pause breather**, **I am ready now** (ends the rest early and takes the same
  automatic route) and **Mark as rest day** stay, plus a quiet *"Skip the breather, back to learning now"* link.

**Verified on the built app** (390×844, `ERRORS: none`)
- **The real five minutes** (`qa/.breakreturn.cjs`, break opened from **Overview**): clock `04:58 → 03:59 → 02:59 →
  01:59 → 00:59`, then `t+299s BREAK COMPLETE` — reached without a single press. Modal closed itself **2.2 s** later,
  landing on *Lesson Studio · Visual Hierarchy & Balanced Composition*, toast *"Break over — back to …"*,
  **Overview: false**. Proof `20A-break-open.png`, `20B-break-complete.png`, `20C-break-returned.png`.
- **Opened from inside the lesson** (`qa/.breakreturn2.cjs`): finished early with *I am ready now*, modal gone, still
  on the lesson, toast *"Break over — you are right back in your lesson"*. Proof `20D-break-return-lesson.png`.
- `npx tsc --noEmit` clean · `npm run build` OK (`dist/index.html` 2,100.53 kB).

**Untouched on purpose:** the study-timer → break hand-off still fires the same way; only the *return* got automatic.
Nothing about the watch meter, the tutor gate or the two honest limits stated in Round 42 changed.

**Ship status:** commit `6277c33` is built and verified locally; the push to `main` is pending a fresh GitHub token (the one previously kept in this workspace is gone), so production still serves Round 42 until it lands.

## Round 44 — one pathway is your whole world (2026-12-29)

A learner who chose Cybersecurity was still meeting Graphic Design: the onboarding enrolled three pathways at
once, the practice decks were hand-written design flashcards, the study rooms carried logo-critique posts, and the
"jump to lesson" picker listed **every lesson in every pathway**. That is now impossible.

**How "in scope" is decided** — one module, `src/utils/scope.ts`
- `enrolledPathwayIds(state)` — what the learner actually joined (never empty; falls back to their home pathway).
- `scopedLessons`, `orderedPathwayLessons` (module order, tutor lessons last), `practiceSourceLessons`.
- Every list on every signed-in surface goes through these helpers, so a new surface cannot quietly leak later.

**What changed on screen**
- **Onboarding asks for one pathway**, radio not checkboxes: *"Your lessons, practice, study rooms and tutors all
  follow this one choice."* One tap = one checked choice (verified: 12 radios, exactly 1 checked).
- **Overview** — real pathway only; badges no longer keyed to hard-coded graphic-design lesson ids (`gd-201`,
  `gd-exam`), so a cybersecurity learner earns *their* badges; the study-room teaser talks about their pathway.
- **Pathways** — opens on *"Your pathway"*, 1 card, with a single **Browse other pathways** gate. Default is now
  "mine only", not "all twelve".
- **Practice** — see Round 46.
- **Study rooms** — the design room is now *Work-in-Progress Critique* with pathway-neutral wording; discussion
  posts carry a `pathwayId` and only posts from the learner's pathway render (with an honest empty state); peer
  reviews are filtered by `pathway`.
- **Lesson Player** — the lesson picker at the top of the player listed all 12 pathways; it now lists **enrolled
  pathways only**, in module order, with locked lessons disabled and marked `(locked)`.

**Verified on the built app** (390×844, cyber learner, `ERRORS: none`)
`LEAK SCAN` greps the rendered text for graphic-design language (`graphic design · typograph · kerning · logo ·
brand identity · colour palette · design critique · solstice`) on: overview **clean**, pathways **clean**,
practice **clean**, study rooms **clean**, lesson 2 **clean**. Pathway cards shown: **1**, browse gate present.
Design room hidden. `21A-overview-cyber.png`, `21B-practice-cyber.png`.

## Round 45 — you cannot skip a lesson (2026-12-29)

Lesson 2 used to be one tap away, so "Mark complete" (or nothing at all) could carry someone forward. Now the
pathway opens in order: **lesson 2 needs lesson 1's quiz or challenge passed.** Marking complete is not enough —
that check is the thing that counts.

- `lessonAccess(state, lesson, lessons)` in `scope.ts` returns `{ unlocked, blockedBy, position, total }`. The block
  is the *immediately preceding* lesson in module order; anyone who already finished a lesson keeps it, so the gate
  only ever moves people forward.
- Deciding to open a locked lesson is allowed — it shows a real lock screen instead of content: *"Lesson 2 of 103 ·
  locked for now"*, why, which lesson stands in the way, how many questions it holds, and a **Take that check now**
  button. Nothing of the locked lesson is rendered.
- The lesson tab strip marks locked lessons with a padlock and dashed border; the jump picker disables them.

**Verified** (`qa/.scopeqa.cjs`): `LESSON 2 LOCKED: true`, lock panel present, explanation present →
answered lesson 1's real check (answer key read from the curriculum) → **Score 2/2 (100%) · passed** →
after returning, `LESSON 2 UNLOCKED: true`, leak scan clean. Proof `21C-lesson2-locked.png`, `21D-quiz-passed.png`,
`21E-lesson2-open.png`.

## Round 46 — practice is built from the lesson you actually watched (2026-12-29)

The flashcards, the matching puzzle and the "mystery scenario" were hand-written graphic-design content, and the
"friendly skill circle" was a list of invented classmates. All of that is gone.

- New builder `src/data/practice.ts` — `buildPractice(state, lessons)` reads the learner's own pathway, keeps only
  lessons they have been unlocked, and lifts the **real quiz questions** out of them, most recent lesson first:
  - cards: question on the front, the lesson's own correct answer + explanation on the back, and the revision cue
    (the timestamp where that moment sits in the lesson) as the hint;
  - matching pairs: real question ↔ its own correct answer;
  - the third block is now a **Lesson check** — one genuine question from that lesson, with the lesson's own
    explanation as feedback. It replaced the invented client brief.
- Deck filter is now the lessons themselves (`All lessons · What Security Really Is`), never a made-up deck name.
- **The invented leaderboard is replaced by "Your own record"**: lessons done, checks passed, cards mastered,
  minutes watched — the learner's real numbers, nobody invented beside them.

**Verified:** `PRACTICE DECKS: ["All lessons","What Security Really Is"]`, the rendered check is the real
`cy-101` question, leak scan clean.

## Round 46b — the keeper now checks who really owns a video (2026-12-29)

The review card showed the tutor's name and the link, so a tutor could post someone else's upload as their own.
New `src/components/ChannelCheck.tsx`: the card asks **YouTube / Vimeo oEmbed** who published the video (no key,
CORS-permitted, verified fetchable from the browser) and shows the real channel, the real title and the thumbnail.
If the channel does not look like the tutor's, it says so plainly in amber: *"This upload sits on 'Envato', not on
Amina Bello. Only approve if that is the tutor's own channel."* If the platform cannot be reached it says
**Owner not verified** rather than pretending.

**Verified on the built app** as an admin account with a pending submission
(`qa/.channelcheck.cjs`, proof `22A-channel-check.png`): `CHANNEL CHECK STATE: differs`, copy names **Envato**,
the real title, and the mismatch warning. `ERRORS: none`.

**Housekeeping:** test submission and every `@skillbridge.test` account deleted — shelf **0**, `auth.users` **1**.
**Still open from Round 42:** text-first "watching" is engaged reading time. The honest next step is a recall check
built from the lesson's own sentences (the same source the practice page now uses) before a tutor unlocks.

## Round 47 — study rooms are the learners' (2026-12-29)

The rooms were ours: three seeded rooms with invented hosts, planted messages, and a hard-coded "39 learners".
Nothing a learner wrote could be seen by anyone else, because it only ever went into their own snapshot.

**New shape** — Postgres tables `study_rooms` and `room_messages`, written by signed-in learners
- `src/data/live.ts` — load/create rooms, load/post messages, count "helpful". RLS: anyone signed in can read,
  only the author can insert, so a room or a post always has a real person behind it.
- `CommunityView` now: **Open a room** (name, what you will work on, how it runs) → the room appears for everyone
  on that pathway; post into it; mark helpful; report to moderators. Seeded rooms and messages are gone, and the
  empty state says so: *"Study rooms are opened by learners, not by us."*
- Load failures now say what happened and offer **Try again**, instead of looking like an empty room.

## Round 48 — peer review is real work, with real photos (2026-12-29)

- Tables `peer_work` + `peer_feedback`. **Share work** takes a title, what you were solving, an optional link and
  **a photo of the work**; it appears in the circle immediately. Feedback is stored per piece, so the maker sees
  the actual note, with the reviewer's name.
- The invented review queue and its planted "your feedback" are deleted; empty states invite the first post.

**Verified with two separate accounts** (`qa/.ugcqa.cjs`, `ERRORS: none` both sides)
- A fresh account: `NO SEEDED ROOMS: true`, `NO SEEDED REVIEWS: true` → opened *"Sunday incident-response drills"*
  → posted → shared *"Phishing triage checklist"* **with its photo**.
- A second, different account: `SEES A'S ROOM: true`, `SEES A'S MESSAGE: true`, `SEES A'S WORK: true`, left
  feedback → `FEEDBACK SAVED: true`. Account A reloaded: `SEES B'S FEEDBACK AFTER RELOAD: true`.
  That cross-account result is the proof it is really shared, not local decoration.
- Proof `23A-community-empty.png`, `23B-room-live.png`, `23C-work-posted.png`, `23D-peer-feedback.png`.

## Round 49 — the tutor sets the price (2026-12-29)

SkillBridge used to print four fixed packages (₦15,000 / ₦25,000 / ₦45,000 / ₦90,000) and list five invented
"mentors". Both are gone from the booking flow.

- The tutor's submission form in Tutor studio now carries **their own offer**: price in ₦ (0 = they only teach for
  free), session length, what the learner gets (one per line) and their availability. It rides on the lesson they
  post and lands in `tutor_lessons.price_ng / session_minutes / offer_includes / availability`.
- **Tutor sessions** shows *"1 · What your tutor is offering"* — the selected tutor's own price, attributed
  *"set by the tutor"*, their includes and availability. A tutor with no price reads: *"…has not set a price.
  They teach their free lesson… no paid session is on offer from them yet."*
- The invented roster is removed from the directory: a tutor exists only if they posted a real lesson
  (this also makes the canonical constraint true in code, not just in principle).
- The booking request records the tutor's title and amount, not ours (`createMentorshipRequest({ offer })`).
- **Fixed a conflict this exposed:** the Round 45 gate was locking tutors' free lessons (they sit after the
  curriculum), which would have made booking unreachable. A tutor's lesson is now explicitly outside the
  pathway progression and never locks.

**Verified** (`qa/.offerqa.cjs`): tutor listed and gated → watched `0:10 · 22% → 0:20 · 44% → 0:30 · 67% →
0:50 played — this tutor is unlocked` → booking panel shows **₦20,000**, *"set by the tutor"*, their includes
and `Tue-Sat · 16:00-20:00 WAT`; `NO FIXED SKILLBRIDGE CATALOGUE: true`. Proof `24B-tutor-offer.png`.

## Round 50 — a portfolio you can actually send someone (2026-12-29)

- **Add a piece** in Portfolio & Certs: title, what problem it solved, link, skills and **a photo** (downscaled to
  a sensible size in `src/utils/image.ts`). It publishes immediately — it is the learner's own portfolio — and shows
  on the public page.
- The practical-task form in the Lesson Player takes a photo too, so project submissions carry the work, not a
  stock thumbnail.
- **Work experience** is now part of the state (`AppState.experience`) and editable in the portfolio: role,
  organisation, from/to, one line about it. Shown in the public showcase.
- The **client view** now shows: selected work with its photo, experience, completion certificates, external
  credentials and skills — with honest empty states instead of blank sections.
- **Copy for socials** builds a plain-text summary (name, headline, work, experience, certificates, share link) and
  copies it, so it can be pasted into LinkedIn or a DM.

**Verified** (`qa/.ugcqa.cjs`): `PIECE IN PORTFOLIO: true`, `PIECE HAS A PHOTO: true`, `EXPERIENCE SAVED: true`,
and in the client view `WORK: true`, `EXPERIENCE SECTION: true`, `CERTIFICATES SECTION: true`, `IMAGE: true`.
Proof `23E-portfolio-work.png`, `23F-client-view.png`.

**Housekeeping:** test lesson, accounts and every piece of test UGC deleted — shelf 0, users 1, rooms 0, messages 0,
work 0, feedback 0.

## Round 51 — the learner who opens a room runs it, and the text-first door is shut (2026-12-29)

**A room belongs to the person who opened it.** Study rooms now have host controls, and they are only ever shown to
the host — a learner never sees a control they are not allowed to use:

- **Close / Reopen** the room. A closed room keeps its whole thread readable and replaces the composer with
  *"This room is closed to new posts. The thread stays readable."* Server-side, not just hidden: `study_rooms.closed`
  plus a `study_rooms_update` policy limited to `created_by = auth.uid()`.
- **Pin** the post the room should be reading first. It rises into a *"Pinned by the room host"* banner above the
  thread. (Pinning is a per-session view: it is the host's convenience, not a moderation record.)
- **Remove** any post in your room. Backed by a `room_messages_delete` policy that allows the author **or** the room
  owner — so the host can clear spam without being able to touch anyone else's room.
- The header now says *"you run this room"* for the host and *"closed"* once it is shut.

**The last soft door in the watch gate.** A learner may only book a tutor after genuinely watching their free lesson.
When the lesson is text-first — no video, or text-first mode on — that "watching" is just time spent on the page,
which is the easiest thing in the product to fake. So a text-first lesson now ends with **two recall questions built
from the lesson's own sentences** (`src/utils/recallCheck.ts`):

- Every question asks *"which of these is actually said in this lesson?"*; the true answers are real sentences lifted
  from that lesson's takeaways, body text or summary, and the wrong answers are real sentences from **other** lessons.
  Nothing is invented, so nothing can be guessed by vibe.
- House copy (the app's own *"posted by a SkillBridge tutor…"* connective sentences) is excluded — only the tutor's
  own teaching can be asked about.
- The questions appear **only after** the reading-time meter is full, and the tutor unlocks only when reading time
  **and** the check are both done. Wrong answers say *"One of those is not from this lesson. Scroll back, read that
  part again, and retry."* The pass is stored as `lessonChecks[lessonId] = true` in the learner's saved record, so it
  survives a reload.
- The tutor list states the rule up front rather than springing it: *"If it is a text lesson, the two-question recall
  check at the end is what unlocks the session — reading time alone is not enough."*

**Verified** (`qa/.ugcqa.cjs`, two real accounts): `A · SHOWN AS HOST: true`, `A · PINNED BY HOST: true`,
`A · ROOM CLOSED: true`, then on the second account `B · SEES ROOM CLOSED: true`, `B · NO COMPOSER: true`,
`B · NO HOST CONTROLS: true`; host `A · REMOVED A POST: true`, `A · ROOM REOPENED: true`,
`B · CAN POST AFTER REOPEN: true`. Proof `25A-host-pinned.png`, `25B-closed-to-b.png`, `25C-reopened.png`.
**Verified** (`qa/.recallqa.cjs`, real tutor lesson, text-first): `TUTOR LISTED: true`, `LOCKED BEFORE WATCHING: true`,
`0:10 · 22% → 0:20 · 44% → 0:30 · 67% → 0:40 · 89% → 0:50 played · two questions to unlock`,
`RECALL PANEL SHOWN: true`, `STILL NOT UNLOCKED: true`, `TRUTHS ARE THE LESSON'S OWN SENTENCES: true`,
`DISTRACTORS COME FROM ELSEWHERE: true`, `WRONG ANSWERS BLOCKED: true`, `NO UNLOCK AFTER WRONG ANSWERS: true`,
`PANEL GONE AFTER RIGHT ANSWERS: true`, `CONFIRMED PASSED: true`, and after a reload `CAN BOOK: true`,
`THEIR PRICE: true` (₦18,000, the tutor's own), `THEIR INCLUDES: true`. Proof `25D-recall-panel.png`,
`25E-recall-wrong.png`, `25F-recall-passed.png`, `25G-tutor-unlocked.png`. `ERRORS: none` in both runs.

**Housekeeping:** test lesson, test accounts and all test UGC deleted — shelf 0, users 1, rooms 0, messages 0, work 0.
