import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Compass,
  Eye,
  Gauge,
  Globe2,
  Heart,
  ShieldCheck,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import { AccountPreferences, AccountRole, ROLE_LABELS } from '../../auth/types';
import { Pathway } from '../../types';
import { BrandLogo } from '../BrandLogo';
import { avatarDataUri } from '../../utils/avatar';

interface OnboardingFlowProps {
  fullName: string;
  role: AccountRole;
  pathways: Pathway[];
  initial: AccountPreferences;
  onComplete: (preferences: AccountPreferences) => void;
}

const GOAL_OPTIONS = [
  'Get job-ready in a creative field',
  'Build a portfolio I am proud of',
  'Learn at my own pace after work',
  'Prepare for a career switch',
  'Refresh skills I already have',
  'Tutor other learners',
];

const STEPS = [
  { id: 1, title: 'Your goal', icon: Compass },
  { id: 2, title: 'Your rhythm', icon: Gauge },
  { id: 3, title: 'Comfort & privacy', icon: Heart },
];

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  fullName,
  role,
  pathways,
  initial,
  onComplete,
}) => {
  const [step, setStep] = useState(1);
  const [pathwayIds, setPathwayIds] = useState<string[]>(initial.pathwayIds);
  const [goals, setGoals] = useState<string[]>(initial.goals);
  const [sessionMinutes, setSessionMinutes] = useState(initial.sessionMinutes);
  const [pace, setPace] = useState(initial.pace);
  const [language, setLanguage] = useState(initial.language);
  const [portfolioVisibility, setPortfolioVisibility] = useState(initial.portfolioVisibility);
  const [lowBandwidthMode, setLowBandwidthMode] = useState(initial.lowBandwidthMode);
  const [breakReminders, setBreakReminders] = useState(initial.breakReminders);
  const [optInCompetitions, setOptInCompetitions] = useState(initial.optInCompetitions);
  const [touched, setTouched] = useState(false);

  const firstName = fullName.split(/\s+/)[0] || 'there';
  const avatar = useMemo(() => avatarDataUri(fullName), [fullName]);
  const selectedPathways = pathways.filter((p) => pathwayIds.includes(p.id));

  /** One pathway at a time: choosing a new one replaces the previous choice. */
  const choosePathway = (id: string) => {
    setTouched(true);
    setPathwayIds([id]);
  };

  const toggleGoal = (goal: string) => {
    setGoals((prev) => (prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]));
  };

  const canContinue = step !== 1 || pathwayIds.length > 0;

  const finish = () => {
    onComplete({
      goals,
      pathwayIds,
      sessionMinutes,
      pace,
      language,
      portfolioVisibility,
      lowBandwidthMode,
      breakReminders,
      optInCompetitions,
    });
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] px-4 sm:px-6 py-8 sm:py-12">
      <div className="mx-auto w-full max-w-3xl">
        <div className="flex items-center justify-between">
          <BrandLogo />
          <span className="rounded-full border border-[#DFE5EE] bg-white px-3 py-1 text-[11.5px] font-semibold text-[#475870]">
            Step {step} of 3 · about a minute
          </span>
        </div>

        {/* Progress */}
        <ol className="mt-6 grid grid-cols-3 gap-2" aria-label="Onboarding progress">
          {STEPS.map((item) => {
            const Icon = item.icon;
            const done = step > item.id;
            const active = step === item.id;
            return (
              <li key={item.id}>
                <div
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 ${
                    active
                      ? 'border-[#087F8C] bg-[#E6F4F5]'
                      : done
                      ? 'border-[#B9DFCA] bg-[#E7F4ED]'
                      : 'border-[#DFE5EE] bg-white'
                  }`}
                  aria-current={active ? 'step' : undefined}
                >
                  {done ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#16794A]" aria-hidden="true" />
                  ) : (
                    <Icon
                      className={`h-4 w-4 shrink-0 ${active ? 'text-[#06636D]' : 'text-[#5F7087]'}`}
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={`truncate text-[12px] font-semibold ${
                      active ? 'text-[#06636D]' : done ? 'text-[#115E38]' : 'text-[#475870]'
                    }`}
                  >
                    {item.title}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-5 rounded-2xl border border-[#DFE5EE] bg-white shadow-[0_18px_50px_-32px_rgba(23,59,112,0.35)] overflow-hidden">
          <div className="px-6 sm:px-8 pt-7">
            <div className="flex items-center gap-3">
              <img
                src={avatar}
                alt=""
                className="h-11 w-11 rounded-full border border-[#DFE5EE]"
                aria-hidden="true"
              />
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#087F8C]">
                  {ROLE_LABELS[role]} account · welcome
                </p>
                <h1 className="text-[21px] font-bold tracking-[-0.02em] text-[#172B4D]">
                  {step === 1 && `Hello ${firstName}. What are you working towards?`}
                  {step === 2 && 'How do you like to learn?'}
                  {step === 3 && 'A calm setup you control'}
                </h1>
              </div>
            </div>
            <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#475870]">
              {step === 1 &&
                'Pick the pathway you are starting with and, if you like, what you are hoping to achieve. One pathway at a time: everything you see in the app comes from it. You can swap later — nothing here is locked in.'}
              {step === 2 &&
                'Session length sets the study timer and how lessons are grouped. Difficulty adjusts guidance, not the standard you are assessed against.'}
              {step === 3 &&
                'SkillBridge is built for privacy by default. Choose how visible your portfolio is and how much media loads on slower connections.'}
            </p>
          </div>

          <div className="px-6 sm:px-8 py-6">
            {/* Step 1 */}
            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-[12.5px] font-bold uppercase tracking-[0.06em] text-[#5F7087] mb-2">
                    Choose your pathway
                  </h2>
                  <p className="mb-2.5 text-[12px] leading-relaxed text-[#5F7087]">
                    Your lessons, practice, study rooms and tutors all follow this one choice.
                  </p>
                  <div className="space-y-2.5">
                    {pathways.map((pathway) => {
                      const active = pathwayIds.includes(pathway.id);
                      return (
                        <label
                          key={pathway.id}
                          className={`flex items-start gap-3 rounded-xl border p-3.5 cursor-pointer transition-colors ${
                            active
                              ? 'border-[#087F8C] bg-[#E6F4F5]'
                              : 'border-[#DFE5EE] bg-white hover:border-[#B7C5D8]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="pathway"
                            checked={active}
                            onChange={() => choosePathway(pathway.id)}
                            className="mt-1 h-4 w-4 accent-[#087F8C]"
                          />
                          <span className="min-w-0">
                            <span className="flex flex-wrap items-center gap-2">
                              <span className="text-[13.5px] font-semibold text-[#172B4D]">{pathway.title}</span>
                              <span className="rounded-full bg-white border border-[#DFE5EE] px-2 py-0.5 text-[10.5px] font-semibold text-[#475870]">
                                {pathway.level}
                              </span>
                            </span>
                            <span className="mt-1 block text-[12px] leading-relaxed text-[#5F7087]">
                              {pathway.summary}
                            </span>
                            <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-[#5F7087]">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3 w-3" aria-hidden="true" />
                                {pathway.estimatedWeeks} weeks · {pathway.totalHours}h guided
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                                {pathway.prerequisites.length} prerequisites
                              </span>
                            </span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  {touched && pathwayIds.length === 0 && (
                    <p role="alert" className="mt-2 text-[12px] font-semibold text-[#9A1D13]">
                      Choose the pathway you want to start with.
                    </p>
                  )}
                </div>

                <div>
                  <h2 className="text-[12.5px] font-bold uppercase tracking-[0.06em] text-[#5F7087] mb-2">
                    What would make this worth your time? <span className="font-medium normal-case">(optional)</span>
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {GOAL_OPTIONS.map((goal) => {
                      const active = goals.includes(goal);
                      return (
                        <button
                          key={goal}
                          type="button"
                          onClick={() => toggleGoal(goal)}
                          aria-pressed={active}
                          className={`rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors ${
                            active
                              ? 'border-[#173B70] bg-[#EBF1F8] text-[#173B70]'
                              : 'border-[#DFE5EE] bg-white text-[#475870] hover:border-[#B7C5D8]'
                          }`}
                        >
                          {goal}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Step 2 */}
            {step === 2 && (
              <div className="space-y-6">
                <fieldset>
                  <legend className="text-[12.5px] font-bold uppercase tracking-[0.06em] text-[#5F7087] mb-2">
                    Typical session length
                  </legend>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {([
                      { value: 5, label: '5 min', detail: 'A quick refresh' },
                      { value: 15, label: '15 min', detail: 'Steady daily habit' },
                      { value: 30, label: '30 min', detail: 'A full lesson' },
                      { value: 60, label: '60 min', detail: 'Project studio' },
                    ] as { value: 5 | 15 | 30 | 60; label: string; detail: string }[]).map((option) => {
                      const active = sessionMinutes === option.value;
                      return (
                        <label
                          key={option.value}
                          className={`rounded-xl border px-3 py-3 cursor-pointer text-center transition-colors ${
                            active
                              ? 'border-[#087F8C] bg-[#E6F4F5]'
                              : 'border-[#DFE5EE] bg-white hover:border-[#B7C5D8]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="session"
                            className="sr-only"
                            checked={active}
                            onChange={() => setSessionMinutes(option.value)}
                          />
                          <span className="block text-[13.5px] font-bold text-[#172B4D]">{option.label}</span>
                          <span className="mt-0.5 block text-[11px] text-[#5F7087]">{option.detail}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="text-[12.5px] font-bold uppercase tracking-[0.06em] text-[#5F7087] mb-2">
                    How much guidance do you want?
                  </legend>
                  <div className="space-y-2.5">
                    {(
                      [
                        {
                          value: 'Beginner' as const,
                          title: 'Guided',
                          detail: 'Step-by-step prompts, more examples, hints before every check.',
                        },
                        {
                          value: 'Intermediate' as const,
                          title: 'Balanced',
                          detail: 'Core explanations plus independent practice between stages.',
                        },
                        {
                          value: 'Advanced' as const,
                          title: 'Independent',
                          detail: 'Brief context, harder challenges, faster paths to the project brief.',
                        },
                      ]
                    ).map((option) => {
                      const active = pace === option.value;
                      return (
                        <label
                          key={option.value}
                          className={`flex items-start gap-3 rounded-xl border px-3.5 py-2.5 cursor-pointer transition-colors ${
                            active
                              ? 'border-[#087F8C] bg-[#E6F4F5]'
                              : 'border-[#DFE5EE] bg-white hover:border-[#B7C5D8]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="pace"
                            checked={active}
                            onChange={() => setPace(option.value)}
                            className="mt-1 h-4 w-4 accent-[#087F8C]"
                          />
                          <span>
                            <span className="block text-[13px] font-semibold text-[#172B4D]">{option.title}</span>
                            <span className="block text-[11.5px] leading-relaxed text-[#5F7087]">{option.detail}</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-[11.5px] text-[#5F7087]">
                    Guidance level never changes the pass mark — assessment standards stay the same for everyone.
                  </p>
                </fieldset>

                <div>
                  <label
                    htmlFor="onboarding-language"
                    className="flex items-center gap-1.5 text-[12.5px] font-bold uppercase tracking-[0.06em] text-[#5F7087] mb-2"
                  >
                    <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Caption &amp; transcript language
                  </label>
                  <select
                    id="onboarding-language"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as AccountPreferences['language'])}
                    className="w-full rounded-xl border border-[#DFE5EE] bg-white px-3 py-2.5 text-[13.5px] text-[#172B4D]"
                  >
                    <option value="en">English</option>
                    <option value="es">Español (Spanish)</option>
                    <option value="fr">Français (French)</option>
                    <option value="yo">Yorùbá</option>
                  </select>
                  <p className="mt-1.5 text-[11.5px] text-[#5F7087]">
                    Translations appear where the creator permits them; the original language is always available.
                  </p>
                </div>
              </div>
            )}

            {/* Step 3 */}
            {step === 3 && (
              <div className="space-y-5">
                <fieldset>
                  <legend className="text-[12.5px] font-bold uppercase tracking-[0.06em] text-[#5F7087] mb-2">
                    Who can see your portfolio?
                  </legend>
                  <div className="grid sm:grid-cols-3 gap-2.5">
                    {(
                      [
                        { value: 'private' as const, title: 'Private', detail: 'Only you.' },
                        { value: 'link' as const, title: 'Link only', detail: 'Anyone with the link.' },
                        { value: 'public' as const, title: 'Public', detail: 'Listed in SkillBridge.' },
                      ]
                    ).map((option) => {
                      const active = portfolioVisibility === option.value;
                      return (
                        <label
                          key={option.value}
                          className={`rounded-xl border px-3 py-3 cursor-pointer transition-colors ${
                            active
                              ? 'border-[#087F8C] bg-[#E6F4F5]'
                              : 'border-[#DFE5EE] bg-white hover:border-[#B7C5D8]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="visibility"
                            checked={active}
                            onChange={() => setPortfolioVisibility(option.value)}
                            className="sr-only"
                          />
                          <span className="flex items-center gap-1.5 text-[13px] font-bold text-[#172B4D]">
                            <Eye className="h-3.5 w-3.5 text-[#087F8C]" aria-hidden="true" />
                            {option.title}
                          </span>
                          <span className="mt-0.5 block text-[11.5px] text-[#5F7087]">{option.detail}</span>
                        </label>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-[11.5px] text-[#5F7087]">
                    Approved work is publishable, never auto-published. You approve every project individually.
                  </p>
                </fieldset>

                <div className="space-y-2.5">
                  {[
                    {
                      checked: lowBandwidthMode,
                      onChange: setLowBandwidthMode,
                      icon: WifiOff,
                      title: 'Low-bandwidth text-first mode',
                      detail: 'Skips large images and keeps transcripts, notes and quizzes. Useful on metered mobile data.',
                    },
                    {
                      checked: breakReminders,
                      onChange: setBreakReminders,
                      icon: Clock,
                      title: 'Gentle break reminders',
                      detail: 'A calm nudge when your study timer ends. Never a penalty, never a lost streak.',
                    },
                    {
                      checked: optInCompetitions,
                      onChange: setOptInCompetitions,
                      icon: Sparkles,
                      title: 'Optional skill circles',
                      detail: 'Friendly, opt-in comparisons with other learners. Off by default and never turned on for you.',
                    },
                  ].map((option) => {
                    const Icon = option.icon;
                    return (
                      <label
                        key={option.title}
                        className="flex items-start gap-3 rounded-xl border border-[#DFE5EE] bg-white px-3.5 py-3 cursor-pointer hover:border-[#B7C5D8]"
                      >
                        <input
                          type="checkbox"
                          checked={option.checked}
                          onChange={(e) => option.onChange(e.target.checked)}
                          className="mt-1 h-4 w-4 rounded accent-[#087F8C]"
                        />
                        <span>
                          <span className="flex items-center gap-1.5 text-[13px] font-semibold text-[#172B4D]">
                            <Icon className="h-3.5 w-3.5 text-[#087F8C]" aria-hidden="true" />
                            {option.title}
                          </span>
                          <span className="mt-0.5 block text-[11.5px] leading-relaxed text-[#5F7087]">
                            {option.detail}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>

                <div className="rounded-xl border border-[#D6E1EE] bg-[#F7FAFD] p-4">
                  <h2 className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#173B70]">
                    Ready to start
                  </h2>
                  <ul className="mt-2 space-y-1 text-[12.5px] text-[#475870]">
                    <li>
                      <strong className="text-[#172B4D]">Pathways:</strong>{' '}
                      {selectedPathways.map((p) => p.title).join(' · ') || 'None selected'}
                    </li>
                    <li>
                      <strong className="text-[#172B4D]">Sessions:</strong> {sessionMinutes} minutes ·{' '}
                      {pace === 'Beginner' ? 'Guided' : pace === 'Intermediate' ? 'Balanced' : 'Independent'} ·{' '}
                      {language === 'en' ? 'English' : language === 'es' ? 'Spanish' : language === 'fr' ? 'French' : 'Yorùbá'}
                    </li>
                    <li>
                      <strong className="text-[#172B4D]">Portfolio:</strong>{' '}
                      {portfolioVisibility === 'link'
                        ? 'Visible to anyone with your link'
                        : portfolioVisibility === 'public'
                        ? 'Public inside SkillBridge'
                        : 'Private'}
                    </li>
                  </ul>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-[#EDF1F6] bg-[#FAFBFD] px-6 sm:px-8 py-4">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFE5EE] bg-white px-3.5 py-2 text-[13px] font-semibold text-[#475870] hover:border-[#B7C5D8] disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </button>
            <div className="flex items-center gap-2 text-[11.5px] text-[#5F7087]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#087F8C]" aria-hidden="true" />
              No card. No trial. No ads.
            </div>
            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(3, s + 1))}
                disabled={!canContinue}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#173B70] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#112C56] disabled:opacity-50"
              >
                Continue
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={finish}
                disabled={pathwayIds.length === 0}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#087F8C] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#06636D] disabled:opacity-50"
              >
                Enter SkillBridge
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <p className="mt-4 text-center text-[11.5px] text-[#5F7087]">
          Everything here can be changed later in Account settings · Pace &amp; accessibility.
        </p>
      </div>
    </div>
  );
};
