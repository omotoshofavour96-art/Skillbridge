import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Users,
  Send,
  ThumbsUp,
  Flag,
  HeartHandshake,
  Plus,
  Loader2,
  ImagePlus,
  AlertCircle,
  CheckCircle2,
  X,
  Lock,
  Unlock,
  Pin,
  Trash2,
} from 'lucide-react';
import { AppState } from '../../types';
import { StatusBadge } from '../StatusBadge';
import {
  LiveFeedback,
  LiveMessage,
  LiveRoom,
  LiveWork,
  createRoom,
  deleteMessage,
  loadMessages,
  loadRooms,
  loadWork,
  markHelpful,
  postFeedback,
  postMessage,
  postWork,
  setRoomClosed,
  timeAgo,
} from '../../data/live';
import { fileToDataUri } from '../../utils/image';

/**
 * Study rooms and peer review.
 *
 * Every room, every message, every piece of work and every note of feedback on
 * this page was written by a signed-in learner and is stored in Postgres. The
 * app seeds nothing here: an empty pathway looks empty and says so.
 */

interface CommunityViewProps {
  state: AppState;
  onShowToast: (message: string) => void;
  onFlagItem: (item: {
    itemType: 'Discussion post' | 'Peer review';
    itemTitle: string;
    excerpt: string;
  }) => void;
}

export const CommunityView: React.FC<CommunityViewProps> = ({
  state,
  onShowToast,
  onFlagItem,
}) => {
  const myPathwayTitle =
    state.pathways.find((p) => p.enrolled)?.title ?? state.pathways[0]?.title ?? 'General';
  const enrolledTitles = useMemo(
    () => state.pathways.filter((p) => p.enrolled).map((p) => p.title),
    [state.pathways]
  );

  const [rooms, setRooms] = useState<LiveRoom[]>([]);
  const [roomsState, setRoomsState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [roomsError, setRoomsError] = useState('');
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);

  const [messages, setMessages] = useState<LiveMessage[]>([]);
  const [messagesState, setMessagesState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [roomBusy, setRoomBusy] = useState(false);

  const [work, setWork] = useState<LiveWork[]>([]);
  const [workState, setWorkState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [workError, setWorkError] = useState('');

  const [roomFormOpen, setRoomFormOpen] = useState(false);
  const [roomTitle, setRoomTitle] = useState('');
  const [roomTopic, setRoomTopic] = useState('');
  const [roomDescription, setRoomDescription] = useState('');
  const [creatingRoom, setCreatingRoom] = useState(false);

  const [workFormOpen, setWorkFormOpen] = useState(false);
  const [workTitle, setWorkTitle] = useState('');
  const [workSummary, setWorkSummary] = useState('');
  const [workLink, setWorkLink] = useState('');
  const [workImage, setWorkImage] = useState('');
  const [postingWork, setPostingWork] = useState(false);

  const [openReviewId, setOpenReviewId] = useState<string | null>(null);
  const [strength, setStrength] = useState('');
  const [suggestion, setSuggestion] = useState('');
  const [question, setQuestion] = useState('');
  const [savingFeedback, setSavingFeedback] = useState(false);

  const inMyPathway = useCallback(
    (pathwayTitle: string) =>
      !pathwayTitle || enrolledTitles.includes(pathwayTitle) || pathwayTitle === 'General',
    [enrolledTitles]
  );

  const refreshRooms = useCallback(async () => {
    setRoomsState('loading');
    const result = await loadRooms();
    if (!result.ok) {
      setRoomsState('error');
      setRoomsError(result.error);
      return;
    }
    const mine = result.data.filter((room) => inMyPathway(room.pathwayTitle));
    setRooms(mine);
    setRoomsState('ready');
    setActiveRoomId((current) => current ?? mine[0]?.id ?? null);
  }, [inMyPathway]);

  const refreshWork = useCallback(async () => {
    setWorkState('loading');
    const result = await loadWork();
    if (!result.ok) {
      setWorkState('error');
      setWorkError(result.error);
      return;
    }
    setWork(result.data.filter((item) => inMyPathway(item.pathwayTitle)));
    setWorkState('ready');
  }, [inMyPathway]);

  useEffect(() => {
    void refreshRooms();
    void refreshWork();
  }, [refreshRooms, refreshWork]);

  useEffect(() => {
    if (!activeRoomId) {
      setMessages([]);
      setMessagesState('idle');
      return;
    }
    let alive = true;
    setMessagesState('loading');
    loadMessages(activeRoomId)
      .then((result) => {
        if (!alive) return;
        if (!result.ok) {
          setMessagesState('error');
          return;
        }
        setMessages(result.data);
        setMessagesState('ready');
      })
      .catch(() => alive && setMessagesState('error'));
    return () => {
      alive = false;
    };
  }, [activeRoomId]);

  const activeRoom = rooms.find((room) => room.id === activeRoomId) ?? null;

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomTitle.trim() || creatingRoom) return;
    setCreatingRoom(true);
    const result = await createRoom({
      title: roomTitle,
      topic: roomTopic,
      description: roomDescription,
      pathwayTitle: myPathwayTitle,
    });
    setCreatingRoom(false);
    if (!result.ok) {
      onShowToast(result.error);
      return;
    }
    setRooms((prev) => [result.data, ...prev]);
    setActiveRoomId(result.data.id);
    setRoomTitle('');
    setRoomTopic('');
    setRoomDescription('');
    setRoomFormOpen(false);
    onShowToast('Room opened — it is live for your pathway');
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || !activeRoomId || sending) return;
    if (activeRoom?.closed) {
      onShowToast('This room is closed to new posts by the learner who opened it.');
      return;
    }
    setSending(true);
    const result = await postMessage({
      roomId: activeRoomId,
      body: draft,
      roleLabel: `Learner · ${myPathwayTitle}`,
    });
    setSending(false);
    if (!result.ok) {
      onShowToast(result.error);
      return;
    }
    setMessages((prev) => [...prev, result.data]);
    setDraft('');
  };

  /** Only the learner who opened the room runs it. */
  const toggleRoomClosed = async () => {
    if (!activeRoom || roomBusy) return;
    setRoomBusy(true);
    const next = !activeRoom.closed;
    const result = await setRoomClosed(activeRoom.id, next);
    setRoomBusy(false);
    if (!result.ok) {
      onShowToast(result.error);
      return;
    }
    setRooms((prev) => prev.map((r) => (r.id === activeRoom.id ? { ...r, closed: next } : r)));
    onShowToast(next ? 'Room closed — the thread stays readable, new posts stop' : 'Room reopened');
  };

  const removeMessage = async (message: LiveMessage) => {
    const result = await deleteMessage(message.id);
    if (!result.ok) {
      onShowToast(result.error);
      return;
    }
    setMessages((prev) => prev.filter((m) => m.id !== message.id));
    if (pinnedId === message.id) setPinnedId(null);
    onShowToast('Post removed from the room');
  };

  const handleHelpful = async (message: LiveMessage) => {
    const next = message.helpfulCount + 1;
    setMessages((prev) =>
      prev.map((m) => (m.id === message.id ? { ...m, helpfulCount: next } : m))
    );
    await markHelpful(message.id, next);
  };

  const handleImage = async (file: File | undefined) => {
    if (!file) return;
    try {
      const uri = await fileToDataUri(file);
      setWorkImage(uri);
    } catch {
      onShowToast('That image could not be read. Try a JPG or PNG.');
    }
  };

  const handlePostWork = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workTitle.trim() || postingWork) return;
    setPostingWork(true);
    const result = await postWork({
      pathwayTitle: myPathwayTitle,
      title: workTitle,
      summary: workSummary,
      image: workImage,
      link: workLink,
    });
    setPostingWork(false);
    if (!result.ok) {
      onShowToast(result.error);
      return;
    }
    setWork((prev) => [result.data, ...prev]);
    setWorkTitle('');
    setWorkSummary('');
    setWorkLink('');
    setWorkImage('');
    setWorkFormOpen(false);
    onShowToast('Posted for peer review — real learners can now see it');
  };

  const submitFeedback = async (item: LiveWork) => {
    if (!strength.trim() || !suggestion.trim() || savingFeedback) return;
    setSavingFeedback(true);
    const result = await postFeedback({
      workId: item.id,
      strength,
      suggestion,
      question,
    });
    setSavingFeedback(false);
    if (!result.ok) {
      onShowToast(result.error);
      return;
    }
    const saved: LiveFeedback = result.data;
    setWork((prev) =>
      prev.map((w) => (w.id === item.id ? { ...w, feedback: [...w.feedback, saved] } : w))
    );
    setStrength('');
    setSuggestion('');
    setQuestion('');
    setOpenReviewId(null);
    onShowToast('Feedback shared with the maker');
  };

  return (
    <div className="space-y-7 animate-view">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-[24px] sm:text-[28px] font-bold tracking-[-0.02em] text-[#172B4D]">
            Study rooms &amp; peer reviews
          </h2>
          <p className="mt-1 text-[14px] text-[#475870] max-w-2xl">
            Rooms are opened by learners and threads are written by learners. Nothing here is
            pre-filled by SkillBridge — if your pathway is quiet, you are the one who starts it.
          </p>
        </div>
        <StatusBadge tone="success" icon="shield" label="Moderated · your pathway only" />
      </section>

      {/* Rooms */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-[#087F8C]" />
              <h3 className="text-[16px] font-bold text-[#172B4D]">
                Rooms in {myPathwayTitle}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setRoomFormOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#173B70] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[#112C56]"
            >
              {roomFormOpen ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              {roomFormOpen ? 'Cancel' : 'Open a room'}
            </button>
          </div>

          {roomFormOpen && (
            <form onSubmit={handleCreateRoom} className="card-surface rounded-2xl p-5 space-y-3">
              <p className="text-[12.5px] text-[#5F7087]">
                You are opening this room as {state.learnerName} in {myPathwayTitle}.
              </p>
              <input
                required
                value={roomTitle}
                onChange={(e) => setRoomTitle(e.target.value)}
                placeholder="Room name — e.g. Sunday night packet-capture practice"
                className="w-full rounded-xl border border-[#DFE5EE] px-3.5 py-2.5 text-[13.5px]"
              />
              <input
                value={roomTopic}
                onChange={(e) => setRoomTopic(e.target.value)}
                placeholder="What you will work on together (one line)"
                className="w-full rounded-xl border border-[#DFE5EE] px-3.5 py-2.5 text-[13.5px]"
              />
              <textarea
                value={roomDescription}
                onChange={(e) => setRoomDescription(e.target.value)}
                placeholder="How the room runs — pace, when you meet, what people should bring"
                rows={3}
                className="w-full rounded-xl border border-[#DFE5EE] px-3.5 py-2.5 text-[13.5px]"
              />
              <button
                type="submit"
                disabled={creatingRoom || !roomTitle.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#087F8C] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#06636D] disabled:opacity-45"
              >
                {creatingRoom && <Loader2 className="h-4 w-4 animate-spin" />}
                Open the room
              </button>
            </form>
          )}

          {roomsState === 'loading' && (
            <div className="card-surface rounded-2xl p-6 flex items-center gap-2 text-[13px] text-[#5F7087]">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading rooms…
            </div>
          )}

          {roomsState === 'error' && (
            <div className="rounded-2xl border border-[#F0D38C] bg-[#FEF6E1] p-5 text-[13px] text-[#734A00]">
              <div className="flex items-center gap-2 font-bold">
                <AlertCircle className="h-4 w-4" /> Rooms could not load
              </div>
              <p className="mt-1">{roomsError}</p>
              <button
                type="button"
                onClick={() => void refreshRooms()}
                className="mt-2 rounded-lg bg-white px-3 py-1.5 text-[12.5px] font-semibold text-[#734A00]"
              >
                Try again
              </button>
            </div>
          )}

          {roomsState === 'ready' && rooms.length === 0 && (
            <div className="card-surface rounded-2xl p-7 text-center space-y-2">
              <Users className="mx-auto h-8 w-8 text-[#94A3B8]" />
              <p className="text-[14px] font-bold text-[#172B4D]">
                No rooms in {myPathwayTitle} yet.
              </p>
              <p className="text-[12.5px] text-[#5F7087] max-w-md mx-auto">
                Study rooms are opened by learners, not by us. Open the first one and it appears
                here for everyone on your pathway.
              </p>
            </div>
          )}

          {roomsState === 'ready' && rooms.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {rooms.map((room) => {
                const active = room.id === activeRoomId;
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => setActiveRoomId(room.id)}
                    className={`rounded-xl border px-3.5 py-2 text-left text-[12.5px] font-semibold transition-colors ${
                      active
                        ? 'border-[#173B70] bg-[#173B70] text-white'
                        : 'border-[#DFE5EE] bg-white text-[#172B4D] hover:border-[#087F8C]'
                    }`}
                  >
                    {room.title}
                    <span
                      className={`block text-[11px] font-medium ${
                        active ? 'text-white/70' : 'text-[#5F7087]'
                      }`}
                    >
                      opened by {room.authorName}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {activeRoom && (
            <section className="card-surface rounded-2xl overflow-hidden">
              <div className="p-5 border-b border-[#EDF1F6] space-y-1">
                <h4 className="text-[16px] font-bold text-[#172B4D]">{activeRoom.title}</h4>
                {activeRoom.topic && (
                  <p className="text-[12.5px] font-medium text-[#087F8C]">{activeRoom.topic}</p>
                )}
                {activeRoom.description && (
                  <p className="text-[12.5px] leading-relaxed text-[#475870]">
                    {activeRoom.description}
                  </p>
                )}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <p className="text-[11.5px] text-[#5F7087]">
                    {activeRoom.authorName} · {activeRoom.pathwayTitle} ·{' '}
                    {timeAgo(activeRoom.createdAt)}
                    {activeRoom.mine && (
                      <span className="ml-1.5 rounded bg-[#E6F4F5] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#06636D]">
                        you run this room
                      </span>
                    )}
                    {activeRoom.closed && (
                      <span className="ml-1.5 rounded bg-[#FEF6E1] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#734A00]">
                        closed
                      </span>
                    )}
                  </p>
                  {activeRoom.mine && (
                    <button
                      type="button"
                      onClick={() => void toggleRoomClosed()}
                      disabled={roomBusy}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFE5EE] bg-white px-2.5 py-1 text-[11.5px] font-semibold text-[#173B70] hover:bg-[#F5F7FA] disabled:opacity-50"
                    >
                      {activeRoom.closed ? (
                        <Unlock className="h-3.5 w-3.5" />
                      ) : (
                        <Lock className="h-3.5 w-3.5" />
                      )}
                      {activeRoom.closed ? 'Reopen room' : 'Close room'}
                    </button>
                  )}
                </div>
              </div>

              {pinnedId && messages.some((m) => m.id === pinnedId) && (
                <div className="mx-4 mt-4 rounded-xl border border-[#F0D38C] bg-[#FEF6E1] px-3.5 py-2.5">
                  <div className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wide text-[#734A00]">
                    <Pin className="h-3 w-3" /> Pinned by the room host
                  </div>
                  <p className="mt-1 text-[12.5px] text-[#172B4D]">
                    {messages.find((m) => m.id === pinnedId)?.body}
                  </p>
                </div>
              )}

              <div className="p-4 space-y-3 max-h-[420px] overflow-y-auto bg-[#FAFBFD]">
                {messagesState === 'loading' && (
                  <div className="flex items-center gap-2 text-[12.5px] text-[#5F7087]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading the thread…
                  </div>
                )}
                {messagesState === 'error' && (
                  <p className="text-[12.5px] font-semibold text-[#9A1D13]">
                    The thread could not load. Check your connection and reopen the room.
                  </p>
                )}
                {messagesState === 'ready' && messages.length === 0 && (
                  <p className="text-[12.5px] text-[#5F7087]">
                    Nothing said in this room yet. Say hello and the thread starts with you.
                  </p>
                )}
                {messages.map((msg) => (
                  <article
                    key={msg.id}
                    className="rounded-xl border border-[#EDF1F6] bg-white p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={msg.avatar}
                          alt={msg.authorName}
                          className="h-8 w-8 rounded-full object-cover border border-[#DFE5EE] shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-[13px] font-bold text-[#172B4D] truncate">
                            {msg.authorName}
                            {msg.mine && (
                              <span className="ml-1.5 rounded bg-[#E6F4F5] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#06636D]">
                                you
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-[#5F7087]">
                            {msg.roleLabel} · {timeAgo(msg.createdAt)}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onFlagItem({
                            itemType: 'Discussion post',
                            itemTitle: `${msg.authorName} in ${activeRoom.title}`,
                            excerpt: msg.body,
                          })
                        }
                        className="rounded-lg p-1.5 text-[#5F7087] hover:bg-[#FDECEB] hover:text-[#B42318]"
                        aria-label={`Report message from ${msg.authorName}`}
                      >
                        <Flag className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="text-[13.5px] leading-relaxed text-[#172B4D]">{msg.body}</p>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleHelpful(msg)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFE5EE] bg-white px-2.5 py-1 text-[11.5px] font-semibold text-[#475870] hover:border-[#087F8C] hover:text-[#06636D]"
                      >
                        <ThumbsUp className="h-3 w-3" /> Helpful ({msg.helpfulCount})
                      </button>
                      {(activeRoom.mine || msg.mine) && (
                        <>
                          {activeRoom.mine && (
                            <button
                              type="button"
                              onClick={() => setPinnedId((current) => (current === msg.id ? null : msg.id))}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFE5EE] bg-white px-2.5 py-1 text-[11.5px] font-semibold text-[#173B70] hover:bg-[#F5F7FA]"
                            >
                              <Pin className="h-3 w-3" />
                              {pinnedId === msg.id ? 'Unpin' : 'Pin'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => void removeMessage(msg)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFE5EE] bg-white px-2.5 py-1 text-[11.5px] font-semibold text-[#9A1D13] hover:bg-[#FDECEB]"
                          >
                            <Trash2 className="h-3 w-3" /> Remove
                          </button>
                        </>
                      )}
                    </div>
                  </article>
                ))}
              </div>

              {activeRoom.closed ? (
                <div className="p-4 border-t border-[#EDF1F6] bg-[#FEF6E1] text-[12.5px] font-semibold text-[#734A00]">
                  This room is closed to new posts. The thread stays readable.
                </div>
              ) : (
              <form onSubmit={handleSend} className="p-4 border-t border-[#EDF1F6] flex gap-2.5">
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Write to the room…"
                  aria-label="Write a message in the study room"
                  className="flex-1 rounded-xl border border-[#DFE5EE] bg-[#F5F7FA] px-4 py-2.5 text-[13.5px] focus:bg-white focus:border-[#087F8C] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={sending || !draft.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#173B70] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#112C56] disabled:opacity-45"
                >
                  {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  Post
                </button>
              </form>
              )}
            </section>
          )}
        </div>

        {/* Peer review */}
        <div className="xl:col-span-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <HeartHandshake className="h-5 w-5 text-[#087F8C]" />
              <div>
                <h3 className="text-[16px] font-bold text-[#172B4D]">Peer review</h3>
                <p className="text-[12px] text-[#5F7087]">1 strength · 1 suggestion · 1 question</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setWorkFormOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFE5EE] bg-white px-3 py-2 text-[12.5px] font-semibold text-[#173B70] hover:bg-[#F5F7FA]"
            >
              {workFormOpen ? <X className="h-3.5 w-3.5" /> : <ImagePlus className="h-3.5 w-3.5" />}
              {workFormOpen ? 'Cancel' : 'Share work'}
            </button>
          </div>

          {workFormOpen && (
            <form onSubmit={handlePostWork} className="card-surface rounded-2xl p-5 space-y-3">
              <input
                required
                value={workTitle}
                onChange={(e) => setWorkTitle(e.target.value)}
                placeholder="What is the piece called?"
                className="w-full rounded-xl border border-[#DFE5EE] px-3.5 py-2.5 text-[13.5px]"
              />
              <textarea
                value={workSummary}
                onChange={(e) => setWorkSummary(e.target.value)}
                placeholder="What you were trying to solve, and what you want feedback on"
                rows={3}
                className="w-full rounded-xl border border-[#DFE5EE] px-3.5 py-2.5 text-[13.5px]"
              />
              <input
                value={workLink}
                onChange={(e) => setWorkLink(e.target.value)}
                placeholder="Optional link to the live work"
                className="w-full rounded-xl border border-[#DFE5EE] px-3.5 py-2.5 text-[13.5px]"
              />
              <label className="flex items-center gap-2.5 rounded-xl border border-dashed border-[#CBD5E1] bg-[#FAFBFD] px-3.5 py-3 text-[12.5px] font-semibold text-[#173B70] cursor-pointer">
                <ImagePlus className="h-4 w-4 text-[#087F8C]" />
                {workImage ? 'Replace the image' : 'Add a photo of the work'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => void handleImage(e.target.files?.[0])}
                />
              </label>
              {workImage && (
                <img
                  src={workImage}
                  alt="Your work"
                  className="h-32 w-full rounded-xl object-cover border border-[#DFE5EE]"
                />
              )}
              <button
                type="submit"
                disabled={postingWork || !workTitle.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#087F8C] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#06636D] disabled:opacity-45"
              >
                {postingWork && <Loader2 className="h-4 w-4 animate-spin" />}
                Post for review
              </button>
            </form>
          )}

          {workState === 'loading' && (
            <div className="card-surface rounded-2xl p-6 flex items-center gap-2 text-[13px] text-[#5F7087]">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading the review queue…
            </div>
          )}

          {workState === 'error' && (
            <div className="rounded-2xl border border-[#F0D38C] bg-[#FEF6E1] p-5 text-[13px] text-[#734A00]">
              <div className="flex items-center gap-2 font-bold">
                <AlertCircle className="h-4 w-4" /> Review queue could not load
              </div>
              <p className="mt-1">{workError}</p>
              <button
                type="button"
                onClick={() => void refreshWork()}
                className="mt-2 rounded-lg bg-white px-3 py-1.5 text-[12.5px] font-semibold text-[#734A00]"
              >
                Try again
              </button>
            </div>
          )}

          {workState === 'ready' && work.length === 0 && (
            <div className="card-surface rounded-2xl p-6 text-center space-y-1.5">
              <p className="text-[13.5px] font-semibold text-[#172B4D]">
                Nothing waiting for review in {myPathwayTitle}.
              </p>
              <p className="text-[12.5px] leading-relaxed text-[#5F7087]">
                Learners post their own work here. Share a piece and yours becomes the first thing
                the circle can help with.
              </p>
            </div>
          )}

          {workState === 'ready' &&
            work.map((item) => {
              const open = openReviewId === item.id;
              return (
                <article key={item.id} className="card-surface rounded-2xl overflow-hidden">
                  {item.image && (
                    <div className="h-40 bg-[#EBF1F8]">
                      <img src={item.image} alt={item.title} className="h-full w-full object-cover" />
                    </div>
                  )}
                  <div className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-[15px] font-bold text-[#172B4D]">{item.title}</h4>
                        <div className="text-[12px] text-[#5F7087]">
                          by {item.authorName}
                          {item.mine ? ' (you)' : ''} · {item.pathwayTitle} · {timeAgo(item.createdAt)}
                        </div>
                      </div>
                      <span className="rounded-full bg-[#EBF1F8] px-2 py-0.5 text-[11px] font-bold text-[#173B70]">
                        {item.feedback.length} note{item.feedback.length === 1 ? '' : 's'}
                      </span>
                    </div>
                    {item.summary && (
                      <p className="text-[13px] leading-relaxed text-[#475870]">{item.summary}</p>
                    )}
                    {item.link && (
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="text-[12px] font-semibold text-[#06636D] underline underline-offset-2"
                      >
                        Open the work
                      </a>
                    )}

                    {item.feedback.length > 0 && (
                      <ul className="space-y-2">
                        {item.feedback.map((note) => (
                          <li
                            key={note.id}
                            className="rounded-xl bg-[#E7F4ED]/60 border border-[#B9DFCA] p-3 text-[12.5px] text-[#172B4D]"
                          >
                            <div className="font-bold text-[#115E38] flex items-center gap-1.5">
                              <CheckCircle2 className="h-3.5 w-3.5" /> {note.authorName}
                            </div>
                            <p className="mt-1">
                              <strong>Works:</strong> {note.strength}
                            </p>
                            <p>
                              <strong>Try:</strong> {note.suggestion}
                            </p>
                            {note.question && (
                              <p>
                                <strong>Asked:</strong> {note.question}
                              </p>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}

                    {open ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          void submitFeedback(item);
                        }}
                        className="space-y-3 pt-2 border-t border-[#EDF1F6]"
                      >
                        <input
                          required
                          value={strength}
                          onChange={(e) => setStrength(e.target.value)}
                          placeholder="What already works?"
                          className="w-full rounded-lg border border-[#DFE5EE] px-3 py-2 text-[13px]"
                        />
                        <input
                          required
                          value={suggestion}
                          onChange={(e) => setSuggestion(e.target.value)}
                          placeholder="One change that would make it clearer"
                          className="w-full rounded-lg border border-[#DFE5EE] px-3 py-2 text-[13px]"
                        />
                        <input
                          value={question}
                          onChange={(e) => setQuestion(e.target.value)}
                          placeholder="A question for the maker (optional)"
                          className="w-full rounded-lg border border-[#DFE5EE] px-3 py-2 text-[13px]"
                        />
                        <div className="flex gap-2">
                          <button
                            type="submit"
                            disabled={savingFeedback || !strength.trim() || !suggestion.trim()}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#087F8C] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[#06636D] disabled:opacity-45"
                          >
                            {savingFeedback && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                            Send feedback
                          </button>
                          <button
                            type="button"
                            onClick={() => setOpenReviewId(null)}
                            className="rounded-lg border border-[#DFE5EE] px-3.5 py-2 text-[12.5px] font-semibold text-[#475870]"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setOpenReviewId(item.id);
                          setStrength('');
                          setSuggestion('');
                          setQuestion('');
                        }}
                        className="rounded-xl border border-[#DFE5EE] bg-white px-3.5 py-2 text-[12.5px] font-semibold text-[#173B70] hover:bg-[#F5F7FA]"
                      >
                        Leave feedback
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
        </div>
      </div>
    </div>
  );
};
