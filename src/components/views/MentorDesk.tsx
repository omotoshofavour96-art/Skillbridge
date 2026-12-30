import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BadgeCheck,
  Banknote,
  CheckCircle2,
  Copy,
  Landmark,
  Loader2,
  Save,
  UserCheck,
  UserMinus,
  ShieldCheck,
  PauseCircle,} from 'lucide-react';
import { MentorPayout, MentorSeat } from '../../types';
import { MENTOR_BY_ID, MENTORS } from '../../data/mentorship';
import {
  assignMentorSeat,
  payoutIsUsable,
  releaseMentorSeat,
  saveMentorPayout, reviewMentorSeat } from '../../services/mentorship';
import { StatusBadge } from '../StatusBadge';

function naira(value: number): string {
  return `₦${value.toLocaleString('en-NG')}`;
}

/* ------------------------------------------------------------------ */
/* Payout details — filled in by the mentor who holds the seat         */
/* ------------------------------------------------------------------ */

export const PayoutForm: React.FC<{
  mentorId: string;
  payout: MentorPayout | null;
  onSaved: (payout: MentorPayout) => void;
  onShowToast: (message: string) => void;
}> = ({ mentorId, payout, onSaved, onShowToast }) => {
  const mentor = MENTOR_BY_ID[mentorId];
  const [bankName, setBankName] = useState(payout?.bank_name ?? '');
  const [accountName, setAccountName] = useState(payout?.account_name ?? '');
  const [accountNumber, setAccountNumber] = useState(payout?.account_number ?? '');
  const [note, setNote] = useState(payout?.payment_note ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  /** Fingerprint of the saved row, so a parent re-render alone never resets the form. */
  const savedSignature = [
    payout?.mentor_id ?? '',
    payout?.bank_name ?? '',
    payout?.account_name ?? '',
    payout?.account_number ?? '',
    payout?.payment_note ?? '',
  ].join('\u0000');

  const dirty =
    bankName.trim() !== (payout?.bank_name ?? '') ||
    accountName.trim() !== (payout?.account_name ?? '') ||
    accountNumber.replace(/\s+/g, '') !== (payout?.account_number ?? '') ||
    note.trim() !== (payout?.payment_note ?? '');

  // Never overwrite half-typed details with the saved values: a slow payout
  // fetch used to land after the mentor started typing and empty the fields.
  // `touched` flips the moment the mentor edits a field, so a late load of the
  // saved row fills an untouched form but never overwrites real typing. It is
  // deliberately not derived from `dirty`: on first load the saved row arrives
  // after the empty state, which reads as "dirty" and blocked the prefill.
  const touchedRef = useRef(false);

  useEffect(() => {
    if (touchedRef.current) return;
    setBankName(payout?.bank_name ?? '');
    setAccountName(payout?.account_name ?? '');
    setAccountNumber(payout?.account_number ?? '');
    setNote(payout?.payment_note ?? '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [savedSignature]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      const next = await saveMentorPayout(mentorId, {
        bankName,
        accountName,
        accountNumber,
        paymentNote: note,
      });
      onSaved(next);
      touchedRef.current = false;
      setSaved(true);
      onShowToast('Payout details saved. Learners who book you see them on their request card.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save those details. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-2xl border border-[#DFE6EF] bg-white p-5" id="payout-details">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-[15px] font-bold text-[#172B4D]">
            <Landmark className="h-4 w-4 text-[#173B70]" aria-hidden="true" />
            Your payout details
          </h3>
          <p className="mt-1 max-w-xl text-[12.5px] leading-relaxed text-[#475870]">
            This is the account learners pay into when they book you. Money goes straight to you — SkillBridge
            never holds it and takes no cut. Only the learner who books you, and a platform administrator, can
            see these details.
          </p>
          <p className="mt-1.5 max-w-xl rounded-xl bg-[#F5F7FA] p-2.5 text-[11.5px] leading-relaxed text-[#33445C]">
            The account name must be <strong className="font-bold">{mentor?.name ?? 'your own name'}</strong> — the
            app rejects anyone else&rsquo;s account. If you change the account later it goes back to review, and
            learners are not asked to pay until an administrator clears it. That protects you as much as them.
          </p>
        </div>
        {payoutIsUsable(payout) ? (
          <StatusBadge tone="success" icon="check" label="Learners can pay you" />
        ) : (
          <StatusBadge tone="amber" icon="clock" label="Not switched on yet" />
        )}
      </div>

      <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="payout-bank" className="block text-[12px] font-bold uppercase tracking-wide text-[#5F7087]">
            Bank
          </label>
          <input
            id="payout-bank"
            value={bankName}
            onChange={(e) => { touchedRef.current = true; setBankName(e.target.value); }}
            placeholder="e.g. Guaranty Trust Bank"
            className="mt-1 w-full rounded-xl border border-[#D9DEE6] bg-white px-3 py-2 text-[13.5px] text-[#172B4D] outline-none focus:border-[#173B70]"
          />
        </div>
        <div>
          <label htmlFor="payout-account-name" className="block text-[12px] font-bold uppercase tracking-wide text-[#5F7087]">
            Account name
          </label>
          <input
            id="payout-account-name"
            value={accountName}
            onChange={(e) => { touchedRef.current = true; setAccountName(e.target.value); }}
            placeholder="Exactly as your bank shows it"
            className="mt-1 w-full rounded-xl border border-[#D9DEE6] bg-white px-3 py-2 text-[13.5px] text-[#172B4D] outline-none focus:border-[#173B70]"
          />
        </div>
        <div>
          <label htmlFor="payout-account-number" className="block text-[12px] font-bold uppercase tracking-wide text-[#5F7087]">
            Account number
          </label>
          <input
            id="payout-account-number"
            value={accountNumber}
            onChange={(e) => { touchedRef.current = true; setAccountNumber(e.target.value.replace(/[^0-9]/g, '')); }}
            inputMode="numeric"
            placeholder="0123456789"
            className="tnum mt-1 w-full rounded-xl border border-[#D9DEE6] bg-white px-3 py-2 text-[13.5px] tracking-wide text-[#172B4D] outline-none focus:border-[#173B70]"
          />
        </div>
        <div>
          <label htmlFor="payout-note" className="block text-[12px] font-bold uppercase tracking-wide text-[#5F7087]">
            Note for the learner <span className="font-semibold normal-case tracking-normal">(optional)</span>
          </label>
          <input
            id="payout-note"
            value={note}
            onChange={(e) => { touchedRef.current = true; setNote(e.target.value); }}
            maxLength={200}
            placeholder="e.g. Use your SkillBridge email as the transfer narration."
            className="mt-1 w-full rounded-xl border border-[#D9DEE6] bg-white px-3 py-2 text-[13.5px] text-[#172B4D] outline-none focus:border-[#173B70]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <button
            type="submit"
            disabled={busy || !dirty}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#173B70] px-4 py-2.5 text-[13px] font-bold text-white disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save payout details
          </button>
          {saved && !dirty ? (
            <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#115E38]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Saved
            </span>
          ) : null}
          <p className="text-[11.5px] text-[#5F7087]">
            {mentor ? `${mentor.name} · ${mentor.city}` : mentorId}
          </p>
        </div>

        {error ? (
          <p role="alert" className="flex items-start gap-1.5 rounded-xl bg-[#FDECEB] p-3 text-[12.5px] font-semibold text-[#9A1D13] sm:col-span-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {error}
          </p>
        ) : null}
      </form>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* Money in — the mentor sees exactly what came to them                */
/* ------------------------------------------------------------------ */

export const MoneySummary: React.FC<{
  rows: { status: string; amount_ng: number }[];
  /** true for an administrator looking at every mentor combined */
  combined?: boolean;
}> = ({ rows, combined = false }) => {
  const sum = (statuses: string[]) =>
    rows.filter((r) => statuses.includes(r.status)).reduce((total, r) => total + r.amount_ng, 0);
  const count = (statuses: string[]) => rows.filter((r) => statuses.includes(r.status)).length;

  const paid = sum(['confirmed', 'completed']);
  const claimed = sum(['payment_sent']);
  const waiting = sum(['awaiting_payment']);

  const tiles = [
    {
      label: 'Money in',
      value: naira(paid),
      hint: combined ? 'confirmed across all mentors' : 'confirmed in your account',
      tone: 'text-[#115E38]',
    },
    {
      label: 'Check the transfer',
      value: naira(claimed),
      hint: `${count(['payment_sent'])} reference${count(['payment_sent']) === 1 ? '' : 's'} recorded by learners`,
      tone: 'text-[#06636D]',
    },
    {
      label: 'Not paid yet',
      value: naira(waiting),
      hint: `${count(['awaiting_payment'])} request${count(['awaiting_payment']) === 1 ? '' : 's'} still open`,
      tone: 'text-[#734A00]',
    },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {tiles.map((t) => (
        <div key={t.label} className="rounded-2xl border border-[#DFE6EF] bg-white p-4">
          <p className="text-[11.5px] font-bold uppercase tracking-wide text-[#5F7087]">{t.label}</p>
          <p className={`tnum mt-1 text-[22px] font-bold leading-tight ${t.tone}`}>{t.value}</p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-[#5F7087]">{t.hint}</p>
        </div>
      ))}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Administrator only: hand each seat to a real account                */
/* ------------------------------------------------------------------ */

export const SeatDirectory: React.FC<{
  seats: MentorSeat[];
  onChanged: () => void;
  onShowToast: (message: string) => void;
}> = ({ seats, onChanged, onShowToast }) => {
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const byId = new Map(seats.map((s) => [s.mentor_id, s]));

  const give = async (mentorId: string) => {
    const email = (drafts[mentorId] ?? '').trim();
    setBusy(mentorId);
    setError(null);
    try {
      await assignMentorSeat(mentorId, email);
      onShowToast(`Seat given. ${email} now sees only their own deals and can add payout details.`);
      setDrafts((prev) => ({ ...prev, [mentorId]: '' }));
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not give that seat. Try again.');
    } finally {
      setBusy(null);
    }
  };

  const review = async (mentorId: string, approve: boolean, suspend: boolean) => {
    setBusy(mentorId);
    setError(null);
    try {
      await reviewMentorSeat(mentorId, approve, suspend);
      onShowToast(
        suspend
          ? 'Seat paused. Learners can no longer be asked to pay this mentor.'
          : 'Payout details cleared for payment.'
      );
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update that seat.');
    } finally {
      setBusy(null);
    }
  };

  const release = async (mentorId: string) => {
    setBusy(mentorId);
    setError(null);
    try {
      await releaseMentorSeat(mentorId);
      onShowToast('Seat released. That account can no longer see or confirm deals.');
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not release that seat. Try again.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <section className="rounded-2xl border border-[#DFE6EF] bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-[15px] font-bold text-[#172B4D]">
            <UserCheck className="h-4 w-4 text-[#173B70]" aria-hidden="true" />
            Mentor seats
          </h3>
          <p className="mt-1 max-w-2xl text-[12.5px] leading-relaxed text-[#475870]">
            A seat belongs to the mentor’s own SkillBridge account. Ask the mentor to sign up, then paste the email
            they signed up with and give them the seat. They will then see their own deals, confirm payments, and
            enter the bank details learners pay into.
          </p>
        </div>
        <StatusBadge
          tone="navy"
          icon="shield"
          label={`${seats.filter((s) => s.claimed).length}/${seats.length} seated`}
        />
      </div>

      <ul className="mt-4 divide-y divide-[#EEF2F7] rounded-xl border border-[#EDF1F6]">
        {MENTORS.map((m) => {
          const seat = byId.get(m.id);
          const claimed = Boolean(seat?.claimed);
          return (
            <li key={m.id} className="flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <img src={m.avatar} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-[#EBF1F8]" />
                <div className="min-w-0">
                  <p className="text-[13.5px] font-bold text-[#172B4D]">{m.name}</p>
                  <p className="text-[11.5px] text-[#5F7087]">{m.city}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    {claimed ? (
                      <StatusBadge tone="success" icon="check" label={`Seated · ${seat?.claimed_email ?? 'account'}`} />
                    ) : (
                      <StatusBadge tone="neutral" icon="pause" label="Open seat" />
                    )}
                    {seat?.payout_ready ? (
                      <StatusBadge tone="teal" icon="award" label="Payout details added" />
                    ) : (
                      <StatusBadge tone="amber" icon="clock" label="No payout details yet" />
                    )}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                {claimed ? (
                  <>
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() => void release(m.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#F3C7C3] bg-white px-3 py-2 text-[12.5px] font-bold text-[#9A1D13] disabled:opacity-60"
                  >
                    {busy === m.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <UserMinus className="h-3.5 w-3.5" />}
                    Release
                  </button>
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() => void review(m.id, true, false)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#B9DFCA] bg-[#F2FAF6] px-3 py-2 text-[12.5px] font-bold text-[#115E38] disabled:opacity-60"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Clear payout
                  </button>
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() => void review(m.id, false, true)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#F0D38C] bg-[#FEF9EC] px-3 py-2 text-[12.5px] font-bold text-[#734A00] disabled:opacity-60"
                  >
                    <PauseCircle className="h-3.5 w-3.5" aria-hidden="true" /> Pause seat
                  </button>
                  </>
                ) : (
                  <>
                    <input
                      value={drafts[m.id] ?? ''}
                      onChange={(e) => setDrafts((prev) => ({ ...prev, [m.id]: e.target.value }))}
                      placeholder="mentor@email.com"
                      aria-label={`Email for ${m.name}`}
                      className="w-[190px] rounded-xl border border-[#D9DEE6] bg-white px-3 py-2 text-[13px] text-[#172B4D] outline-none focus:border-[#173B70]"
                    />
                    <button
                      type="button"
                      disabled={busy !== null || !(drafts[m.id] ?? '').trim()}
                      onClick={() => void give(m.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#173B70] px-3 py-2 text-[12.5px] font-bold text-white disabled:opacity-50"
                    >
                      {busy === m.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <BadgeCheck className="h-3.5 w-3.5" />}
                      Give seat
                    </button>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {error ? (
        <p role="alert" className="mt-3 flex items-start gap-1.5 rounded-xl bg-[#FDECEB] p-3 text-[12.5px] font-semibold text-[#9A1D13]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {error}
        </p>
      ) : null}
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* Bank details block shown to the learner on their request card       */
/* ------------------------------------------------------------------ */

export const PayoutDetails: React.FC<{
  payout: MentorPayout | null | undefined;
  mentorName: string;
  amountLabel?: string;
  onShowToast: (message: string) => void;
}> = ({ payout, mentorName, amountLabel, onShowToast }) => {
  const [copied, setCopied] = useState<string | null>(null);

  if (!payoutIsUsable(payout) || !payout) {
    return (
      <p className="mt-2 text-[13px] leading-relaxed text-[#4A3A16]">
        {mentorName.split(' ')[0]} has not added their payout details to SkillBridge yet. They will send the
        account to pay into by email — once you have paid, record your reference below so they can match it.
      </p>
    );
  }

  const copy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      onShowToast(`${label} copied.`);
      window.setTimeout(() => setCopied(null), 2500);
    } catch {
      onShowToast('Copy did not work in this browser — select the number and copy it by hand.');
    }
  };

  const rows: { label: string; value: string; strong?: boolean }[] = [
    { label: 'Bank', value: payout.bank_name },
    { label: 'Account name', value: payout.account_name },
    { label: 'Account number', value: payout.account_number, strong: true },
  ];

  return (
    <div className="mt-2">
      <p className="text-[13px] leading-relaxed text-[#4A3A16]">
        Pay {amountLabel ? <strong>{amountLabel}</strong> : 'the fee'} straight to {mentorName}:
      </p>
      <dl className="mt-2 grid gap-1.5 text-[13px] text-[#4A3A16]">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center justify-between gap-3 rounded-xl bg-white/70 px-3 py-2">
            <div className="min-w-0">
              <dt className="text-[11px] font-bold uppercase tracking-wide text-[#734A00]">{r.label}</dt>
              <dd className={`break-words ${r.strong ? 'tnum text-[15px] font-bold tracking-wide text-[#172B4D]' : 'font-semibold text-[#172B4D]'}`}>
                {r.value}
              </dd>
            </div>
            <button
              type="button"
              onClick={() => void copy(r.label, r.value)}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#E4D6A8] bg-white px-2 py-1 text-[11.5px] font-bold text-[#734A00]"
            >
              {copied === r.label ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied === r.label ? 'Copied' : 'Copy'}
            </button>
          </div>
        ))}
      </dl>
      {payout.payment_note ? (
        <p className="mt-2 text-[12.5px] leading-relaxed text-[#4A3A16]">{payout.payment_note}</p>
      ) : null}
      <p className="mt-2 flex items-start gap-1.5 text-[11.5px] leading-relaxed text-[#734A00]">
        <Banknote className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        This account belongs to your mentor, not to SkillBridge. Pay only the amount shown on this card.
      </p>
    </div>
  );
};
