import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { embedFromUrl } from '../data/community';

/**
 * Who does this video actually belong to?
 *
 * A tutor can paste any link. Before the keeper approves a lesson, we ask the
 * platform itself who published the video (YouTube / Vimeo oEmbed, which needs
 * no key and returns the real channel name and title). If the channel does not
 * look like the tutor's own, the card says so in plain words — the decision is
 * still the keeper's, but it is an informed one.
 */

type Check =
  | { status: 'loading' }
  | { status: 'unavailable'; reason: string }
  | { status: 'ready'; channel: string; title: string; thumbnail?: string };

const normalise = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const looksLikeTheirs = (channel: string, claimed: string) => {
  const c = normalise(channel);
  const t = normalise(claimed);
  if (!c || !t) return false;
  if (c.includes(t) || t.includes(c)) return true;
  const tokens = t.split(' ').filter((word) => word.length > 3);
  return tokens.some((word) => c.includes(word));
};

export const ChannelCheck: React.FC<{ sourceUrl: string; claimed: string }> = ({
  sourceUrl,
  claimed,
}) => {
  const [check, setCheck] = useState<Check>({ status: 'loading' });

  useEffect(() => {
    const embed = embedFromUrl(sourceUrl);
    if (!embed) {
      setCheck({ status: 'unavailable', reason: 'No YouTube or Vimeo link to verify.' });
      return;
    }
    const endpoint =
      embed.provider === 'youtube'
        ? `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(
            `https://www.youtube.com/watch?v=${embed.id}`
          )}`
        : `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(sourceUrl)}`;

    let alive = true;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 9000);

    fetch(endpoint, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((json: { author_name?: string; title?: string; thumbnail_url?: string }) => {
        if (!alive) return;
        if (!json?.author_name) {
          setCheck({ status: 'unavailable', reason: 'The platform did not name a channel.' });
          return;
        }
        setCheck({
          status: 'ready',
          channel: json.author_name,
          title: json.title ?? '',
          thumbnail: json.thumbnail_url,
        });
      })
      .catch(() => {
        if (alive) {
          setCheck({
            status: 'unavailable',
            reason: 'Could not reach the platform — open the source and check the channel by hand.',
          });
        }
      })
      .finally(() => window.clearTimeout(timer));

    return () => {
      alive = false;
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [sourceUrl]);

  if (check.status === 'loading') {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-[#DFE5EE] bg-[#FAFBFD] px-3 py-2 text-[11.5px] font-semibold text-[#5F7087]">
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        Asking the platform who published this video…
      </div>
    );
  }

  if (check.status === 'unavailable') {
    return (
      <div className="flex items-start gap-2 rounded-xl border border-[#F0D38C] bg-[#FEF6E1] px-3 py-2 text-[11.5px] text-[#734A00]">
        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>
          <strong className="font-bold">Owner not verified.</strong> {check.reason}
        </span>
      </div>
    );
  }

  const theirs = looksLikeTheirs(check.channel, claimed);
  return (
    <div
      className={`rounded-xl border px-3 py-2.5 ${
        theirs ? 'border-[#B9DFCA] bg-[#E7F4ED]' : 'border-[#F0D38C] bg-[#FEF6E1]'
      }`}
      data-channel-check={theirs ? 'matches' : 'differs'}
    >
      <div className="flex items-start gap-2.5">
        {check.thumbnail && (
          <img
            src={check.thumbnail}
            alt=""
            className="h-10 w-16 shrink-0 rounded-md object-cover border border-black/10"
          />
        )}
        <div className="min-w-0">
          <div className="text-[11px] font-bold uppercase tracking-[0.05em] text-[#5F7087]">
            Published by the platform account
          </div>
          <div className="text-[13px] font-bold text-[#172B4D] truncate">{check.channel}</div>
          {check.title && (
            <div className="text-[11.5px] text-[#475870] line-clamp-2">{check.title}</div>
          )}
          <div
            className={`mt-1.5 flex items-start gap-1.5 text-[11.5px] font-semibold ${
              theirs ? 'text-[#115E38]' : 'text-[#734A00]'
            }`}
          >
            {theirs ? (
              <>
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>Matches {claimed}. Safe to credit as their own upload.</span>
              </>
            ) : (
              <>
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  This upload sits on “{check.channel}”, not on {claimed}. Only approve if that is
                  the tutor’s own channel — otherwise they would be publishing someone else’s work
                  under their name.
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
