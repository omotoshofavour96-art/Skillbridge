import React, { useState } from 'react';
import {
  Users,
  Send,
  ThumbsUp,
  Flag,
  MessageSquare,
  CheckCircle2,
  HeartHandshake,
} from 'lucide-react';
import { AppState, DiscussionMessage, PeerReviewItem } from '../../types';
import { STUDY_ROOMS } from '../../data/seedData';
import { StatusBadge } from '../StatusBadge';

interface CommunityViewProps {
  state: AppState;
  onPostMessage: (roomId: string, body: string) => void;
  onHelpfulMessage: (msgId: string) => void;
  onSubmitPeerReview: (
    reviewId: string,
    payload: { strength: string; suggestion: string; question: string }
  ) => void;
  onFlagItem: (item: {
    itemType: 'Discussion post' | 'Peer review';
    itemTitle: string;
    excerpt: string;
  }) => void;
}

export const CommunityView: React.FC<CommunityViewProps> = ({
  state,
  onPostMessage,
  onHelpfulMessage,
  onSubmitPeerReview,
  onFlagItem,
}) => {
  const [activeRoomId, setActiveRoomId] = useState(STUDY_ROOMS[1].id);
  // Only the learner's own pathway is visible here — a cybersecurity learner
  // never reads a graphic-design critique, and vice versa.
  const enrolledTitles = state.pathways.filter((p) => p.enrolled).map((p) => p.title);
  const enrolledIds = new Set(state.pathways.filter((p) => p.enrolled).map((p) => p.id));
  const enrolledLabel = enrolledTitles[0] ?? 'your pathway';
  const [draft, setDraft] = useState('');
  const [selectedReviewId, setSelectedReviewId] = useState<string | null>(null);
  const [strength, setStrength] = useState('');
  const [suggestion, setSuggestion] = useState('');
  const [question, setQuestion] = useState('');

  const activeRoom = STUDY_ROOMS.find((r) => r.id === activeRoomId) || STUDY_ROOMS[0];
  const messages: DiscussionMessage[] = state.discussionMessages.filter(
    (m) => m.roomId === activeRoomId && (!m.pathwayId || enrolledIds.has(m.pathwayId))
  );
  const visibleReviews = state.peerReviews.filter((r) => enrolledTitles.includes(r.pathway));

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onPostMessage(activeRoomId, draft.trim());
    setDraft('');
  };

  const handlePeerSubmit = (e: React.FormEvent, item: PeerReviewItem) => {
    e.preventDefault();
    if (!strength.trim() || !suggestion.trim()) return;
    onSubmitPeerReview(item.id, {
      strength: strength.trim(),
      suggestion: suggestion.trim(),
      question: question.trim(),
    });
    setStrength('');
    setSuggestion('');
    setQuestion('');
    setSelectedReviewId(null);
  };

  return (
    <div className="space-y-7 animate-view">
      {/* Intro */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-[24px] sm:text-[28px] font-bold tracking-[-0.02em] text-[#172B4D]">
            Study rooms &amp; peer reviews
          </h2>
          <p className="mt-1 text-[14px] text-[#475870] max-w-2xl">
            Quiet company, honest critique circles, and kind community moderation. Every room follows a simple rule: help the work get clearer without tearing the maker down.
          </p>
        </div>
        <StatusBadge tone="success" icon="shield" label="Moderated · Safe space" />
      </section>

      {/* Rooms Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {STUDY_ROOMS.map((room) => {
          const active = room.id === activeRoomId;
          return (
            <button
              key={room.id}
              type="button"
              onClick={() => setActiveRoomId(room.id)}
              className={`rounded-2xl border overflow-hidden text-left transition-all ${
                active
                  ? 'border-[#173B70] bg-white shadow-md ring-2 ring-[#173B70]/10'
                  : 'border-[#DFE5EE] bg-white hover:border-[#B7C5D8]'
              }`}
            >
              {!state.lowBandwidthMode && (
                <div className="h-28 bg-[#EBF1F8] relative">
                  <img
                    src={room.coverImage}
                    alt={room.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#172B4D]/65 to-transparent" />
                  <span className="absolute bottom-2.5 left-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-[#173B70] tnum">
                    <Users className="h-3 w-3 text-[#087F8C]" />
                    {room.learnersNow} here now
                  </span>
                </div>
              )}
              <div className="p-4 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[14.5px] font-bold text-[#172B4D]">{room.title}</h3>
                  {active && <StatusBadge tone="teal" icon="check" label="Open" />}
                </div>
                <p className="text-[12px] text-[#5F7087]">{room.topic}</p>
                <div className="pt-1 text-[11.5px] font-medium text-[#173B70]">
                  Hosted by {room.hostName} · {room.nextSession}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Room Thread + Peer Review Studio */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Live Room Discussion */}
        <section className="xl:col-span-7 card-surface rounded-2xl overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-[#EDF1F6] bg-[#FAFBFD] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-[16px] font-bold text-[#172B4D]">{activeRoom.title}</h3>
              <p className="text-[12.5px] text-[#5F7087]">{activeRoom.description}</p>
            </div>
            <StatusBadge tone="navy" icon="none" label={activeRoom.pace} />
          </div>

          <div className="p-6 space-y-4 max-h-[420px] overflow-y-auto">
            {messages.length === 0 ? (
              <p className="text-[13.5px] text-[#5F7087]">Start the conversation with a quick check-in.</p>
            ) : (
              messages.map((msg) => (
                <article key={msg.id} className="rounded-xl border border-[#EDF1F6] bg-[#FAFBFD] p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={msg.avatar}
                        alt={msg.author}
                        className="h-8 w-8 rounded-full object-cover border border-[#DFE5EE] shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-[13px] font-bold text-[#172B4D] truncate">
                          {msg.author}
                        </div>
                        <div className="text-[11px] text-[#5F7087]">
                          {msg.roleLabel} · {msg.timestamp}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onFlagItem({
                          itemType: 'Discussion post',
                          itemTitle: `${msg.author} in ${activeRoom.title}`,
                          excerpt: msg.body,
                        })
                      }
                      className="rounded-lg p-1.5 text-[#5F7087] hover:bg-[#FDECEB] hover:text-[#B42318]"
                      title="Report message to moderators"
                      aria-label={`Report message from ${msg.author}`}
                    >
                      <Flag className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <p className="text-[13.5px] leading-relaxed text-[#172B4D]">{msg.body}</p>

                  <div className="flex items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => onHelpfulMessage(msg.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFE5EE] bg-white px-2.5 py-1 text-[11.5px] font-semibold text-[#475870] hover:border-[#087F8C] hover:text-[#06636D]"
                    >
                      <ThumbsUp className="h-3 w-3" />
                      Helpful ({msg.helpfulCount})
                    </button>
                    {msg.reported && (
                      <StatusBadge tone="error" icon="alert" label="Sent to moderators" />
                    )}
                  </div>
                </article>
              ))
            )}
          </div>

          <form onSubmit={handleSend} className="p-4 border-t border-[#EDF1F6] bg-white flex gap-2.5">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Share a quick check-in, question, or kind note…"
              aria-label="Write a message in the study room"
              className="flex-1 rounded-xl border border-[#DFE5EE] bg-[#F5F7FA] px-4 py-2.5 text-[13.5px] focus:bg-white focus:border-[#087F8C] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#173B70] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#112C56]"
            >
              <Send className="h-4 w-4" />
              Post
            </button>
          </form>
        </section>

        {/* Constructive Peer Review Queue */}
        <section className="xl:col-span-5 space-y-4">
          <div className="flex items-center gap-2">
            <HeartHandshake className="h-5 w-5 text-[#087F8C]" />
            <div>
              <h3 className="text-[16px] font-bold text-[#172B4D]">Constructive peer reviews</h3>
              <p className="text-[12px] text-[#5F7087]">1 strength · 1 practical suggestion · 1 question</p>
            </div>
          </div>

          {visibleReviews.length === 0 && (
            <div className="card-surface rounded-2xl p-6 text-center space-y-1.5">
              <p className="text-[13.5px] font-semibold text-[#172B4D]">
                Nothing waiting for review in {enrolledLabel} yet.
              </p>
              <p className="text-[12.5px] leading-relaxed text-[#5F7087]">
                Work only appears here from your own pathway. Publish a project and yours can be the
                first one the circle helps.
              </p>
            </div>
          )}

          {visibleReviews.map((pr) => {
            const open = selectedReviewId === pr.id;
            return (
              <article key={pr.id} className="card-surface rounded-2xl overflow-hidden">
                {!state.lowBandwidthMode && (
                  <div className="h-36 bg-[#EBF1F8]">
                    <img src={pr.image} alt={pr.projectTitle} className="h-full w-full object-cover" />
                  </div>
                )}
                <div className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-[15px] font-bold text-[#172B4D]">{pr.projectTitle}</h4>
                      <div className="text-[12px] text-[#5F7087]">
                        by {pr.learnerName} · {pr.pathway}
                      </div>
                    </div>
                    {pr.yourFeedback && (
                      <StatusBadge tone="success" icon="check" label="Reviewed" />
                    )}
                  </div>
                  <p className="text-[13px] text-[#475870] leading-relaxed">{pr.summary}</p>

                  {pr.yourFeedback && (
                    <div className="rounded-xl bg-[#E7F4ED]/65 border border-[#B9DFCA] p-3 text-[12.5px] space-y-1">
                      <div className="font-bold text-[#115E38] flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Your feedback ({pr.yourFeedback.submittedAt})
                      </div>
                      <p className="text-[#172B4D]"><strong>Strength:</strong> {pr.yourFeedback.strength}</p>
                      <p className="text-[#172B4D]"><strong>Suggestion:</strong> {pr.yourFeedback.suggestion}</p>
                    </div>
                  )}

                  {open ? (
                    <form onSubmit={(e) => handlePeerSubmit(e, pr)} className="space-y-3 pt-2 border-t border-[#EDF1F6]">
                      <div>
                        <label className="block text-[12px] font-semibold text-[#172B4D] mb-1">
                          1. What works well? *
                        </label>
                        <input
                          required
                          type="text"
                          value={strength}
                          onChange={(e) => setStrength(e.target.value)}
                          placeholder="The one thing that already works…"
                          className="w-full rounded-lg border border-[#DFE5EE] px-3 py-2 text-[13px]"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] font-semibold text-[#172B4D] mb-1">
                          2. One practical suggestion *
                        </label>
                        <input
                          required
                          type="text"
                          value={suggestion}
                          onChange={(e) => setSuggestion(e.target.value)}
                          placeholder="The one change that would make it clearer…"
                          className="w-full rounded-lg border border-[#DFE5EE] px-3 py-2 text-[13px]"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] font-semibold text-[#172B4D] mb-1">
                          3. Question for the creator (optional)
                        </label>
                        <input
                          type="text"
                          value={question}
                          onChange={(e) => setQuestion(e.target.value)}
                          placeholder="What would you like to understand about it?"
                          className="w-full rounded-lg border border-[#DFE5EE] px-3 py-2 text-[13px]"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedReviewId(null)}
                          className="rounded-lg border border-[#DFE5EE] px-3 py-1.5 text-[12.5px] font-semibold text-[#475870]"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="rounded-lg bg-[#087F8C] px-3.5 py-1.5 text-[12.5px] font-semibold text-white hover:bg-[#06636D]"
                        >
                          Post feedback
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[12px] text-[#5F7087] inline-flex items-center gap-1">
                        <MessageSquare className="h-3.5 w-3.5" /> {pr.feedbackCount} peer note{pr.feedbackCount === 1 ? '' : 's'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedReviewId(pr.id)}
                        className="rounded-xl border border-[#173B70] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#173B70] hover:bg-[#EBF1F8]"
                      >
                        {pr.yourFeedback ? 'Update note' : 'Write kind review'}
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      </div>
    </div>
  );
};
