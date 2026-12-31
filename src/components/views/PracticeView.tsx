import React, { useMemo, useState } from 'react';
import {
  RotateCw,
  CheckCircle2,
  HelpCircle,
  Shuffle,
  Award,
  SlidersHorizontal,
  Trophy,
  AlertCircle,
  Heart,
} from 'lucide-react';
import { AppState, Difficulty, SessionDuration } from '../../types';
import { PracticeBundle } from '../../data/practice';
import { StatusBadge } from '../StatusBadge';

interface PracticeViewProps {
  state: AppState;
  /** Built from the learner's own pathway — see data/practice.ts. */
  practice: PracticeBundle;
  onMasterFlashcard: (id: string) => void;
  onAwardXp: (amount: number, reason: string) => void;
  onUpdateWellbeing: (patch: {
    optInCompetitions?: boolean;
    preferredPace?: Difficulty;
    preferredSession?: SessionDuration;
    breakReminders?: boolean;
  }) => void;
}

export const PracticeView: React.FC<PracticeViewProps> = ({
  state,
  practice,
  onMasterFlashcard,
  onAwardXp,
  onUpdateWellbeing,
}) => {
  // Flashcards state
  const [deckFilter, setDeckFilter] = useState<string>('All');
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const decks = useMemo(
    () => Array.from(new Set(practice.cards.map((c) => c.deck))),
    [practice.cards]
  );
  const visibleCards = useMemo(
    () => practice.cards.filter((c) => deckFilter === 'All' || c.deck === deckFilter),
    [practice.cards, deckFilter]
  );
  const masteredHere = practice.cards.filter((c) =>
    state.flashcardMasteredIds.includes(c.id)
  ).length;
  const currentCard = visibleCards[cardIdx % Math.max(1, visibleCards.length)];

  // Matching game state
  const [selectedTermId, setSelectedTermId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongFlash, setWrongFlash] = useState<string | null>(null);
  const [moves, setMoves] = useState(0);
  const [shuffleSeed, setShuffleSeed] = useState(0);

  const shuffledDefs = useMemo(() => {
    const arr = [...practice.pairs];
    // Deterministic light shuffle based on seed
    return arr.sort((a, b) => {
      const ha = (a.id.charCodeAt(3) * 31 + shuffleSeed * 17) % 10;
      const hb = (b.id.charCodeAt(3) * 31 + shuffleSeed * 17) % 10;
      return ha - hb;
    });
  }, [practice.pairs, shuffleSeed]);

  const handlePickDefinition = (defId: string) => {
    if (!selectedTermId || matchedIds.includes(defId)) return;
    setMoves((m) => m + 1);
    if (selectedTermId === defId) {
      const next = [...matchedIds, defId];
      setMatchedIds(next);
      setSelectedTermId(null);
      if (next.length === practice.pairs.length) {
        onAwardXp(45, 'Completed concept matching puzzle');
      }
    } else {
      setWrongFlash(defId);
      window.setTimeout(() => setWrongFlash(null), 550);
    }
  };

  // Mystery challenge state
  const [mysteryChoice, setMysteryChoice] = useState<number | null>(null);

  return (
    <div className="space-y-7 animate-view">
      {/* Intro */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-[24px] sm:text-[28px] font-bold tracking-[-0.02em] text-[#172B4D]">
            Practice, puzzles &amp; gentle pacing
          </h2>
          <p className="mt-1 text-[14px] text-[#475870] max-w-2xl">
            Short, low-pressure exercises keep skills sharp between bigger projects. Competition is strictly opt-in, and rest days never penalize your progress.
          </p>
        </div>
        <StatusBadge
          tone="amber"
          icon="award"
          label={`${state.xp} XP · Level ${state.level}`}
        />
      </section>

      {/* Top Row: Flashcards + Matching Game */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Flashcards */}
        <section className="xl:col-span-6 card-surface rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-[16.5px] font-bold text-[#172B4D]">Concept flashcards</h3>
              <p className="text-[12.5px] text-[#5F7087]">
                {masteredHere} of {practice.cards.length} mastered · from {practice.sources.length}{' '}
                {practice.sources.length === 1 ? 'lesson' : 'lessons'} you have opened
              </p>
            </div>
            <select
              aria-label="Filter flashcard deck"
              value={deckFilter}
              onChange={(e) => {
                setDeckFilter(e.target.value as typeof deckFilter);
                setCardIdx(0);
                setFlipped(false);
                setShowHint(false);
              }}
              className="rounded-lg border border-[#DFE5EE] bg-[#F5F7FA] px-2.5 py-1.5 text-[12px] font-semibold text-[#173B70]"
            >
              <option value="All">All lessons</option>
              {decks.map((deck) => (
                <option key={deck} value={deck}>
                  {deck}
                </option>
              ))}
            </select>
          </div>

          {/* 3D Flip Card */}
          <div className="flashcard-scene">
            <div
              role="button"
              tabIndex={0}
              onClick={() => setFlipped((f) => !f)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setFlipped((f) => !f);
                }
              }}
              aria-label="Flip flashcard"
              className={`flashcard-inner relative h-56 w-full cursor-pointer ${
                flipped ? 'is-flipped' : ''
              }`}
            >
              {/* Front */}
              <div className="flashcard-face absolute inset-0 rounded-2xl border border-[#C9D8EC] bg-[#FAFBFD] p-6 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <StatusBadge tone="navy" icon="none" label={currentCard.deck} />
                  {state.flashcardMasteredIds.includes(currentCard.id) && (
                    <StatusBadge tone="success" icon="check" label="Mastered" />
                  )}
                </div>
                <div className="text-center">
                  <p className="text-[11.5px] uppercase tracking-[0.08em] text-[#5F7087] font-semibold mb-1.5">
                    Concept
                  </p>
                  <div className="font-serif text-[25px] font-semibold text-[#173B70]">
                    {currentCard.front}
                  </div>
                </div>
                <div className="text-center text-[12px] text-[#5F7087] inline-flex items-center justify-center gap-1.5">
                  <RotateCw className="h-3.5 w-3.5" /> Tap or press Enter to reveal answer
                </div>
              </div>

              {/* Back */}
              <div className="flashcard-face flashcard-back absolute inset-0 rounded-2xl border border-[#087F8C] bg-[#E6F4F5] p-6 flex flex-col justify-between">
                <div className="text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#06636D]">
                  Plain-English explanation
                </div>
                <p className="text-[15px] leading-relaxed text-[#172B4D] font-medium">
                  {currentCard.back}
                </p>
                <div className="text-[12px] text-[#06636D] font-semibold text-center">
                  Tap to flip back
                </div>
              </div>
            </div>
          </div>

          {showHint && !flipped && (
            <div className="rounded-xl bg-[#FEF6E1] border border-[#F0D38C] px-3.5 py-2.5 text-[12.5px] text-[#734A00]">
              Hint: {currentCard.hint}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFE5EE] bg-white px-3 py-2 text-[12.5px] font-semibold text-[#475870] hover:bg-[#F5F7FA]"
            >
              <HelpCircle className="h-4 w-4" />
              {showHint ? 'Hide hint' : 'Gentle hint'}
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setFlipped(false);
                  setShowHint(false);
                  setCardIdx((i) => i + 1);
                }}
                className="rounded-xl border border-[#DFE5EE] bg-white px-3.5 py-2 text-[12.5px] font-semibold text-[#172B4D] hover:bg-[#F5F7FA]"
              >
                Next card
              </button>
              <button
                type="button"
                onClick={() => {
                  onMasterFlashcard(currentCard.id);
                  setFlipped(false);
                  setShowHint(false);
                  setCardIdx((i) => i + 1);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#087F8C] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[#06636D]"
              >
                <CheckCircle2 className="h-4 w-4" />
                Got it!
              </button>
            </div>
          </div>
        </section>

        {/* Concept Matching Game */}
        <section className="xl:col-span-6 card-surface rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-[16.5px] font-bold text-[#172B4D]">Concept matching puzzle</h3>
              <p className="text-[12.5px] text-[#5F7087] tnum">
                {matchedIds.length}/{practice.pairs.length} paired · {moves} tries
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setMatchedIds([]);
                setSelectedTermId(null);
                setMoves(0);
                setShuffleSeed((s) => s + 1);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFE5EE] bg-[#F5F7FA] px-3 py-1.5 text-[12px] font-semibold text-[#173B70] hover:bg-[#EBF1F8]"
            >
              <Shuffle className="h-3.5 w-3.5" />
              Restart
            </button>
          </div>

          {matchedIds.length === practice.pairs.length && practice.pairs.length > 0 ? (
            <div className="rounded-2xl border border-[#B9DFCA] bg-[#E7F4ED] p-8 text-center space-y-2">
              <Award className="h-10 w-10 mx-auto text-[#16794A]" />
              <div className="text-[18px] font-bold text-[#115E38]">Every pair matched cleanly!</div>
              <p className="text-[13px] text-[#172B4D] tnum">
                Finished in {moves} tries. +45 XP added to your steady progress.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Terms */}
              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#5F7087]">
                  1. Pick a term
                </div>
                {practice.pairs.map((p) => {
                  const done = matchedIds.includes(p.id);
                  const active = selectedTermId === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      disabled={done}
                      onClick={() => setSelectedTermId(p.id)}
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-[13px] font-semibold transition-colors ${
                        done
                          ? 'border-[#B9DFCA] bg-[#E7F4ED] text-[#115E38]'
                          : active
                          ? 'border-[#173B70] bg-[#173B70] text-white'
                          : 'border-[#DFE5EE] bg-white text-[#172B4D] hover:border-[#087F8C]'
                      }`}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span>{p.term}</span>
                        {done && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Definitions */}
              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#5F7087]">
                  2. Match its meaning
                </div>
                {shuffledDefs.map((p) => {
                  const done = matchedIds.includes(p.id);
                  const wrong = wrongFlash === p.id;
                  return (
                    <button
                      key={`def-${p.id}`}
                      type="button"
                      disabled={done}
                      onClick={() => handlePickDefinition(p.id)}
                      className={`w-full rounded-xl border px-3.5 py-2 text-left text-[12px] leading-snug transition-colors ${
                        done
                          ? 'border-[#B9DFCA] bg-[#E7F4ED] text-[#115E38]'
                          : wrong
                          ? 'border-[#B42318] bg-[#FDECEB] text-[#9A1D13]'
                          : 'border-[#DFE5EE] bg-[#FAFBFD] text-[#475870] hover:border-[#087F8C] hover:text-[#172B4D]'
                      }`}
                    >
                      {p.definition}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* One real check, lifted from the lesson they just opened */}
      {practice.scenario && (
      <section className="card-surface rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <StatusBadge tone="amber" icon="award" label="Lesson check" />
            <h3 className="text-[18px] font-bold text-[#172B4D] mt-2">{practice.scenario.title}</h3>
            <p className="text-[12.5px] font-medium text-[#087F8C]">
              Straight from the lesson: {practice.scenario.client}
            </p>
          </div>
        </div>
        <p className="text-[14px] leading-relaxed text-[#475870] max-w-3xl">
          {practice.scenario.brief}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {practice.scenario.options.map((opt, idx) => {
            const picked = mysteryChoice === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setMysteryChoice(idx);
                  if (opt.correct && mysteryChoice === null) {
                    onAwardXp(30, 'Answered a real lesson check');
                  }
                }}
                className={`rounded-xl border p-4 text-left transition-colors flex flex-col gap-2 ${
                  picked
                    ? opt.correct
                      ? 'border-[#16794A] bg-[#E7F4ED]'
                      : 'border-[#B42318] bg-[#FDECEB]'
                    : 'border-[#DFE5EE] bg-[#FAFBFD] hover:border-[#173B70]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[13.5px] font-bold text-[#172B4D]">{opt.label}</span>
                  {picked && opt.correct && <CheckCircle2 className="h-4.5 w-4.5 text-[#16794A] shrink-0" />}
                  {picked && !opt.correct && <AlertCircle className="h-4.5 w-4.5 text-[#B42318] shrink-0" />}
                </div>
                {picked && (
                  <p className={`text-[12px] font-semibold pt-2 border-t border-black/10 ${opt.correct ? 'text-[#115E38]' : 'text-[#9A1D13]'}`}>
                    {opt.feedback}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </section>
      )}

      {/* Bottom row: Optional Skill Circle + Wellbeing & Difficulty Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Your own record — real numbers, nobody else invented beside you */}
        <section className="lg:col-span-7 card-surface rounded-2xl p-6 space-y-4">
          <div className="flex items-start gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E6F4F5] text-[#06636D]">
              <Trophy className="h-4.5 w-4.5" />
            </div>
            <div>
              <h3 className="text-[16px] font-bold text-[#172B4D]">Your own record</h3>
              <p className="text-[12px] text-[#5F7087]">
                Only your real activity — no invented classmates, no ranking.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
            <div className="rounded-xl bg-[#F5F7FA] border border-[#EDF1F6] p-3">
              <div className="tnum text-[19px] font-bold text-[#173B70]">
                {state.completedLessonIds.length}
              </div>
              <div className="text-[11px] font-medium text-[#5F7087]">Lessons done</div>
            </div>
            <div className="rounded-xl bg-[#F5F7FA] border border-[#EDF1F6] p-3">
              <div className="tnum text-[19px] font-bold text-[#173B70]">
                {Object.values(state.quizAttempts).filter((a) => a.passed).length}
              </div>
              <div className="text-[11px] font-medium text-[#5F7087]">Checks passed</div>
            </div>
            <div className="rounded-xl bg-[#F5F7FA] border border-[#EDF1F6] p-3">
              <div className="tnum text-[19px] font-bold text-[#173B70]">{masteredHere}</div>
              <div className="text-[11px] font-medium text-[#5F7087]">Cards mastered</div>
            </div>
            <div className="rounded-xl bg-[#F5F7FA] border border-[#EDF1F6] p-3">
              <div className="tnum text-[19px] font-bold text-[#173B70]">
                {Math.round(
                  Object.values(state.watchSeconds ?? {}).reduce((sum, s) => sum + s, 0) / 60
                )}
              </div>
              <div className="text-[11px] font-medium text-[#5F7087]">Minutes watched</div>
            </div>
          </div>

          <p className="text-[12px] leading-relaxed text-[#475870]">
            Everything above is drawn from lessons in your pathway that you have already opened. New
            lesson, new cards — nothing from a subject you are not studying.
          </p>
        </section>

        {/* Pace & Wellbeing Controls */}
        <section className="lg:col-span-5 card-surface rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4.5 w-4.5 text-[#087F8C]" />
            <h3 className="text-[16px] font-bold text-[#172B4D]">Balance &amp; pacing</h3>
          </div>

          <div className="space-y-3.5">
            <div>
              <label className="block text-[12.5px] font-semibold text-[#172B4D] mb-1">
                Difficulty comfort level
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['Beginner', 'Intermediate', 'Advanced'] as Difficulty[]).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => onUpdateWellbeing({ preferredPace: d })}
                    className={`rounded-lg border py-1.5 text-[12px] font-semibold transition-colors ${
                      state.preferredPace === d
                        ? 'bg-[#173B70] border-[#173B70] text-white'
                        : 'bg-white border-[#DFE5EE] text-[#475870] hover:bg-[#F5F7FA]'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[12.5px] font-semibold text-[#172B4D] mb-1">
                Preferred session block
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {([5, 15, 30, 60] as SessionDuration[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onUpdateWellbeing({ preferredSession: m })}
                    className={`tnum rounded-lg border py-1.5 text-[12px] font-semibold transition-colors ${
                      state.preferredSession === m
                        ? 'bg-[#087F8C] border-[#087F8C] text-white'
                        : 'bg-white border-[#DFE5EE] text-[#475870] hover:bg-[#F5F7FA]'
                    }`}
                  >
                    {m}m
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-start gap-2.5 pt-2 cursor-pointer border-t border-[#EDF1F6]">
              <input
                type="checkbox"
                checked={state.breakReminders}
                onChange={(e) => onUpdateWellbeing({ breakReminders: e.target.checked })}
                className="mt-0.5 h-4 w-4 accent-[#087F8C]"
              />
              <div className="text-[12.5px] text-[#475870]">
                <span className="font-semibold text-[#172B4D] inline-flex items-center gap-1">
                  <Heart className="h-3.5 w-3.5 text-[#087F8C]" /> Gentle break prompts
                </span>
                <p className="mt-0.5">Suggest a 5-minute stretch when my study timer wraps up.</p>
              </div>
            </label>
          </div>
        </section>
      </div>
    </div>
  );
};
