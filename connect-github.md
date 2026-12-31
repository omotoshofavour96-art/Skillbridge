# Connecting GitHub back to this workspace — click by click

## 📱 On a phone? Read this section instead of the menus below

The **GitHub mobile app has no token settings at all** — that is why "Developer settings" is not there.
You need a browser (Safari, Chrome, Firefox), signed in to the same account.

Do not hunt for menus. Open these links directly — if you are signed out, GitHub bounces you to the
sign-in page and then straight back to the right screen:

- **Classic token (fewest taps on a phone):** https://github.com/settings/tokens/new
- **Fine-grained token (narrower, more screens):** https://github.com/settings/personal-access-tokens/new

**Classic token, phone steps:**

1. Open https://github.com/settings/tokens/new in your phone browser and sign in if asked.
2. **Note:** type `skillbridge-push`
3. **Expiration:** pick `7 days`
4. **Select scopes:** scroll the list and tick **`repo`** (or scroll further and tick only
   **`public_repo`** — enough, because this repo is public).
5. Scroll to the very bottom of the page, tap the green **Generate token**.
6. The next page shows the token once, starting `ghp_…`. Tap the **copy** icon beside it, then paste it
   into our chat as `here is the token: ghp_…`
7. Keep that tab open until I confirm the push landed, then come back and tap **Delete** on the token.

If a page looks broken or half-loaded on mobile, switch the browser to **Request desktop site** — GitHub's
settings pages occasionally drop buttons in the mobile layout.


**What is actually broken:** the workspace has no GitHub credential. That is the only missing link.
The repo URL is fine, GitHub answers, and Vercel is still connected to `main` — so the moment a push
lands, production rebuilds itself.

What I already fixed for you (no secrets involved):

```
origin → https://github.com/omotoshofavour96-art/Skillbridge.git
git ls-remote origin → main = 1ba75d8   (the live version, as expected)
local commit d72ae5f                     (Video Editing rebuild, not pushed)
```

Read access works because the repo is public. **Writing** is what needs a token.

---

## Path A — personal access token (2 minutes, what we did in earlier rounds)

You generate the token, paste it here once, I push, you delete the token. I never write it to a file.

### A1. Open the token page

1. Go to **https://github.com** and sign in as `omotoshofavour96-art`.
2. Click your **avatar circle** in the top-right corner.
3. Click **Settings** (bottom of the dropdown menu).
4. In the **left sidebar**, scroll all the way down and click **Developer settings**.
5. In the left sidebar of that page, click **Personal access tokens**, then click **Fine-grained tokens**.
   *(The older "Tokens (classic)" also works — see A1-alt below.)*

### A2. Create a fine-grained token (safer: one repo, contents only)

1. Click the button **Generate new token** (top right of the page).
2. A form opens. Fill it in exactly:
   - **Token name:** `skillbridge-push`
   - **Expiration:** `7 days` (choose the shortest that gets the job done)
   - **Resource owner:** `omotoshofavour96-art`
   - **Repository access:** choose **Only select repositories** → in the dropdown pick **Skillbridge**
   - **Permissions → Repository permissions:** click **Contents** and set it to **Read and write**.
     Leave every other permission on *No access*.
3. Scroll to the bottom of the form and click the green **Generate token** button.
4. The next screen shows the token once, starting with `github_pat_…`. Click the **copy** icon next to it.

> If GitHub asks you to confirm your password or a 2FA code on the way, enter it — that is normal for
> token creation and it is not stored anywhere by me.

### A1-alt. Or the classic token, if the fine-grained screen confuses you

Click **Personal access tokens** → **Tokens (classic)** → **Generate new token** →
**Generate new token (classic)**. Note `skillbridge-push`, Expiration `7 days`, tick **`repo`**
(or just **`public_repo`** — the repo is public, so this is enough), scroll down, click
**Generate token**, copy the `ghp_…` string.

### A3. Paste it here

Send it in a chat message, in this form:

```
here is the token: ghp_xxxxxxxxxxxxxxxxxxxx
```

That is all I need. I will then:

1. `git fetch` with the token first (so I never overwrite someone else's push),
2. push `d72ae5f` to `main`,
3. wait for Vercel, then check the live site for a unique Video Editing string and confirm the
   YouTube lesson actually plays in-app,
4. purge the QA account my live check creates,
5. tell you it is live and give you the screenshot.

### A4. Delete the token when I say it is live

1. Back at **https://github.com/settings/tokens** (fine-grained tokens land at
   https://github.com/settings/personal-access-tokens).
2. Find **`skillbridge-push`** in the list.
3. Click its name, then click **Delete** (top-right of that page) → **Delete** again to confirm.

Deleting it does not touch the deploy. The token only had permission to push code.

---

## Path B — you push it yourself (no token shared with anyone)

Choose this if you do not want a credential in a chat message at all, even briefly.

1. Download the changed files from this workspace (I can zip them for you — just ask).
2. Go to **https://github.com/omotoshofavour96-art/Skillbridge**.
3. For each file, navigate to its folder on GitHub, click **Add file → Upload files**, drag the file in,
   and click **Commit changes**. The 13 changed files are:

   ```
   src/data/videoEditingCourse.ts   (new)
   src/data/seedData.ts             (rewritten pathway + removals)
   src/data/relate.json
   qa/round29-video.cjs             (new)
   qa/smoke.cjs
   qa/round23b-play.cjs
   qa/round25-safeguards.cjs
   qa/round27-animation.cjs
   tools/build-ve.cjs               (new)
   tools/course-ve-1.mjs            (new)
   tools/course-ve-2.mjs            (new)
   tools/course-ve-3.mjs            (new)
   launch-checklist.md
   ```

4. Commit straight to `main` — Vercel picks it up on its own.
5. Tell me when it is done and I will verify the live site.

Caveat, stated honestly: uploading through the browser creates one commit per upload, so the history
looks messy. Path A keeps it as one clean commit, `"Rebuild Video Editing as a full course: 15 -> 31 lessons"`.

---

## What you do **not** need to touch

- **Vercel** — `prj_qWGPsbWqFAEMTLeuRqO5wLAr8AWo` is already linked to `main` and deploys on push
  (~50 seconds). No dashboard visit needed.
- **Supabase** — nothing to change this round. The QA accounts are already purged: 1 user, 1 profile,
  0 requests, 0 ratings.
- **Any `.env` or key file** — nothing new is needed, and no secret of any kind belongs in the repo.

## Why a token is needed at all

GitHub has no "trust this machine" handshake a script can complete — the browser OAuth flow needs you
in front of it. A scoped token is the narrowest thing that works: one repository, contents only, seven
days. That is why I ask for it scoped and short rather than a broad, long-lived one.

## If the push is rejected

That means someone (or the GitHub web editor) pushed something after `1ba75d8`. I will fetch, diff, and
rebase before pushing — I will never force-push over your work.
