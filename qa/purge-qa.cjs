// Purges throw-away QA accounts through the public API: sign in as the test
// learner, then call delete_my_account() — the same RPC the app's own
// "Delete account" button uses. No service key, no database access needed.
// Usage: node qa/purge-qa.cjs email1@skillbridge.test email2@...
const fs = require('fs');
const env = Object.fromEntries(
  fs.readFileSync('.env', 'utf8').split('\n').filter((l) => l.includes('=') && !l.startsWith('#'))
    .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()])
);
const URL = env.VITE_SUPABASE_URL;
const KEY = env.VITE_SUPABASE_PUBLISHABLE_KEY;
(async () => {
  for (const email of process.argv.slice(2)) {
    const tok = await fetch(`${URL}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: { apikey: KEY, 'content-type': 'application/json' },
      body: JSON.stringify({ email, password: 'Bridge2026learn' }),
    });
    const session = await tok.json();
    if (!session.access_token) { console.log(`sign-in failed ${email}: ${session.error_description || session.msg || tok.status}`); continue; }
    const res = await fetch(`${URL}/rest/v1/rpc/delete_my_account`, {
      method: 'POST',
      headers: { apikey: KEY, authorization: `Bearer ${session.access_token}`, 'content-type': 'application/json' },
      body: '{}',
    });
    console.log(res.ok ? `deleted ${email}` : `DELETE FAILED ${email}: ${res.status} ${await res.text()}`);
  }
})();
