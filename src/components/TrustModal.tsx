import React, { useEffect } from 'react';
import { X, ShieldCheck, ScrollText, Accessibility, ClipboardCheck, Scale, Database } from 'lucide-react';

export type PolicyKey = 'terms' | 'privacy' | 'accessibility' | 'assessment' | 'content' | 'data';

interface TrustModalProps {
  policy: PolicyKey;
  onClose: () => void;
  onOpenPolicy?: (key: PolicyKey) => void;
  assessmentRules?: {
    passMarkPercent: number;
    maxRetries: number;
    cooldownMinutes: number;
    allowUntimedExams: boolean;
    requireMentorBeforePortfolio: boolean;
    requireCaptionsOnSubmission: boolean;
  };
}

const TITLES: Record<PolicyKey, string> = {
  terms: 'Terms of use',
  privacy: 'Privacy notice',
  accessibility: 'Accessibility statement',
  assessment: 'How assessment works',
  content: 'Content, credits & licensing',
  data: 'Your data in this build',
};

const SECTIONS: Record<
  PolicyKey,
  { heading: string; body: string[]; list?: string[] }[]
> = {
  terms: [
    {
      heading: '1. What SkillBridge is',
      body: [
        'SkillBridge is a free learning and portfolio platform. It curates lessons created by other educators and organisations, adds practice, assessment and feedback, and records evidence of what you have completed.',
        'Nothing on SkillBridge is sold. There are no subscriptions, advertising placements, paid boosts or upsells anywhere in the product.',
      ],
    },
    {
      heading: '2. Your account',
      body: [
        'You need an account to use the learning workspace. You are responsible for keeping your password private and for the accuracy of the name and email on your account.',
        'One account belongs to one person. In this build an administrator creates nothing on your behalf; the administrator access code is documented on the sign-up form so the moderation tools can be reviewed.',
      ],
      list: [
        'You must be able to form a binding agreement in your jurisdiction to create an account.',
        'Do not impersonate another person, educator or organisation.',
        'Do not upload work that you do not have the rights to share.',
      ],
    },
    {
      heading: '3. Learning content and third-party material',
      body: [
        'Lessons are curated from public sources and are credited with the creator, platform and a link to the original. SkillBridge does not re-host, rip or re-upload other people’s videos. Where embedding or linking is not permitted by a platform’s terms, the lesson links out instead.',
        'External views, likes or earnings on those platforms remain governed by each platform’s own rules. SkillBridge makes no promise about them.',
      ],
    },
    {
      heading: '4. Assessment and certificates',
      body: [
        'Quizzes, chapter exams and practical briefs are assessed by the platform and, for projects, by a mentor against a published rubric.',
        'Completion certificates are records of platform completion. They are not accredited qualifications, degrees or professional licences, and the certificate itself says so.',
      ],
    },
    {
      heading: '5. Community conduct',
      body: [
        'Study rooms and peer reviews exist so people can learn together. Feedback must be specific and constructive. Harassment, discrimination, spam, plagiarism and sharing other people’s private information are not allowed.',
        'Every post and submission can be reported. Reports go to the moderation queue with the reporter’s name withheld from the person reported.',
      ],
    },
    {
      heading: '6. Ending your account',
      body: [
        'You can delete your account from Account settings at any time. Your learning record, portfolio and submissions are removed with it. Certificates already shared with a verification code stop verifying once the account is deleted.',
      ],
    },
  ],
  privacy: [
    {
      heading: 'What we collect',
      body: [
        'Only what the product needs: your name, email address, a securely hashed password, the role you chose, and your learning record (lessons completed, quiz attempts, projects, feedback, preferences).',
        'There is no advertising identifier, no third-party analytics script, no tracking pixel and no profiling for marketing.',
      ],
    },
    {
      heading: 'Where it is stored',
      body: [
        'Your account is held in SkillBridge’s own database, hosted by Supabase in London (eu-west-2): email address, name, the role you chose, and your learning record. Passwords are hashed by Supabase Auth (bcrypt) and never reach the browser in readable form.',
        'Each device also keeps a local copy of your learning record so the workspace opens instantly and keeps working if your connection drops. Those copies are merged by timestamp the next time you sign in, so picking up a second device does not lose work.',
      ],
    },
    {
      heading: 'Who can see what',
      body: [
        'Your portfolio has three settings: private, viewable by link, or public inside SkillBridge. Only work you explicitly approve is ever publishable.',
        'Mentor feedback is visible to you and to the mentor who wrote it. Reports you file are visible to administrators with your identity shown only to them.',
      ],
    },
    {
      heading: 'External links',
      body: [
        'Opening a curator’s original lesson takes you to that platform, which then applies its own privacy policy and cookies. SkillBridge does not embed tracking that follows you across sites.',
      ],
    },
    {
      heading: 'Your choices',
      body: [
        'You can edit your name, headline and email, change your password, export a full copy of your data as JSON, or delete the account entirely from Account settings.',
      ],
    },
  ],
  accessibility: [
    {
      heading: 'Our commitment',
      body: [
        'SkillBridge targets WCAG 2.2 level AA. The palette in the product was chosen against that requirement: navy #173B70, teal #087F8C and text #172B4D all meet at least 4.5:1 contrast on the #F5F7FA and white surfaces used for body copy.',
        'Status is never communicated by colour alone — pass, error, lock and completion states always pair colour with an icon and a text label.',
      ],
    },
    {
      heading: 'What is in place',
      body: [],
      list: [
        'A visible, high-contrast focus ring on every interactive element, and a skip-to-content link on the workspace.',
        'Full keyboard operation for navigation, modals (Escape closes), quizzes, flashcards and forms.',
        'Semantic landmarks, one h1 per view, labelled form fields and aria-live announcements for toasts and errors.',
        'Captions and transcripts on lessons, with English, Spanish, French and Yorùbá translation tracks where the creator permits it.',
        'A low-bandwidth, text-first mode that drops heavy imagery and keeps the transcript and notes.',
        'Respect for prefers-reduced-motion for view transitions and flashcard flips.',
      ],
    },
    {
      heading: 'Known limitations',
      body: [
        'Synchronised captions are narrated text tracks in this build rather than burned-in video captions, because lessons link out to the original creators’ hosting.',
        'Automated accessibility testing covers colour contrast and focus order; manual screen-reader passes with NVDA and VoiceOver are the recommended next step before a public launch.',
      ],
    },
    {
      heading: 'Tell us about a barrier',
      body: [
        'If any part of SkillBridge blocks you, describe the page and what happened. Accessibility reports are treated as bugs, not feature requests, and are triaged in the same queue as content reports.',
      ],
    },
  ],
  assessment: [
    {
      heading: 'The learning cycle',
      body: [
        'Every core lesson follows the same loop: watch or read the class, take a short check for understanding, complete the chapter exam, apply the skill in a practical project, then receive feedback before the work is eligible for your portfolio.',
        'Completion is never awarded for pressing play. A lesson counts as complete only when its check for understanding is passed.',
      ],
    },
    {
      heading: 'Quick checks and exams',
      body: [
        'Quick checks are short, low-stakes and retryable. Every wrong answer comes with an explanation and a link back to the exact timestamp or paragraph in the lesson that addresses it.',
        'Chapter exams use the pass mark and retry limits published live in the Admin console. Where a cooldown applies, it exists to encourage a revision pass rather than rapid guessing.',
      ],
    },
    {
      heading: 'Practical projects',
      body: [
        'Projects are reviewed by a mentor against a four-part rubric: brief fit, craft and usability, accessibility, and clarity of documentation. Each criterion is scored out of five with a written note.',
        'A project only reaches your portfolio if a mentor recommends it and you then approve it yourself. You always make the final call, and can withdraw it again at any time.',
      ],
    },
    {
      heading: 'Certificates',
      body: [
        'A pathway certificate is issued when every core unit is complete, the final assessment is passed, and the capstone project has been reviewed. The certificate records your average score, logged hours, project count and a verification code.',
        'It is labelled a SkillBridge completion certificate — not an accredited qualification.',
      ],
    },
  ],
  content: [
    {
      heading: 'How lessons are curated',
      body: [
        'SkillBridge curates from official public sources: Figma Learn, Smashing Magazine, MDN Web Docs, W3C Web Accessibility Initiative, Google Fonts Knowledge, Interaction Design Foundation, the Data Visualization Society and comparable open libraries.',
        'Each lesson lists the creator, the platform it comes from and a link to the original page. Nothing is re-uploaded or mirrored.',
      ],
    },
    {
      heading: 'Rights and permissions',
      body: [
        'Lessons appear as official embeds or permitted links. Original lessons submitted by tutors are reviewed for accuracy, rights and suitability before publication, and the tutor confirms they hold the rights to the material.',
        'If you are a creator and want a listing changed or removed, the listing is taken down while the claim is checked.',
      ],
    },
    {
      heading: 'Credit is never optional',
      body: [
        'Attribution appears on the lesson card, inside the lesson player, and in the credit line beneath the transcript. Removing a credit line is treated as a content bug.',
      ],
    },
  ],
  data: [
    {
      heading: 'Where your account lives',
      body: [
        'Your account lives in SkillBridge’s own Supabase project (organisation “Skillbridge”, region eu-west-2 London): identity in Supabase Auth, roles and preferences in `profiles`, and your workspace snapshot in `learner_state`. Row-level security means a request can only ever read or write your own rows.',
        'Passwords are stored as bcrypt hashes by Supabase Auth. The browser holds only a short-lived access token plus a refresh token, and no password hash is ever sent to the app.',
      ],
    },
    {
      heading: 'What that means in practice',
      body: [],
      list: [
        'Your progress follows your account: sign in anywhere and it is there.',
        'Clearing site data removes only the local cache — signing in again restores everything from the server.',
        'Deleting your account in Account settings removes the auth record, profile and workspace in one step, permanently.',
        'You can export a JSON copy of everything at any time from Account settings.',
      ],
    },
    {
      heading: 'Moving to production',
      body: [
        'Email confirmation and password-recovery links are delivered by Supabase Auth. Two production steps remain on our side: switching email confirmation on with your real domain, and moving from browser-held tokens to server-side session cookies if your security review requires it.',
      ],
    },
  ],
};

const ICONS: Record<PolicyKey, React.FC<{ className?: string }>> = {
  terms: Scale,
  privacy: ShieldCheck,
  accessibility: Accessibility,
  assessment: ClipboardCheck,
  content: ScrollText,
  data: Database,
};

const LINK_ORDER: PolicyKey[] = ['terms', 'privacy', 'accessibility', 'assessment', 'content', 'data'];

export const TrustModal: React.FC<TrustModalProps> = ({ policy, onClose, onOpenPolicy, assessmentRules }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const Icon = ICONS[policy];
  const sections = SECTIONS[policy];
  const showRules = policy === 'assessment' && assessmentRules;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#172B4D]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={TITLES[policy]}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl bg-white border border-[#DFE5EE] shadow-2xl animate-view">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 px-6 py-4 bg-white border-b border-[#EDF1F6]">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#EBF1F8] border border-[#D6E1EE]">
              <Icon className="h-4.5 w-4.5 text-[#173B70]" />
            </span>
            <div>
              <h2 className="text-[16px] font-bold text-[#172B4D]">{TITLES[policy]}</h2>
              <p className="text-[11.5px] text-[#5F7087]">
                Written in plain language · Applies to this build of SkillBridge
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#5F7087] hover:bg-[#F5F7FA] hover:text-[#172B4D]"
            aria-label={`Close ${TITLES[policy]}`}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-5">
          {showRules && (
            <div className="rounded-xl border border-[#D6E1EE] bg-[#F7FAFD] p-4">
              <h3 className="text-[12.5px] font-bold uppercase tracking-[0.05em] text-[#173B70]">
                Live pass rules
              </h3>
              <dl className="mt-2.5 grid grid-cols-2 sm:grid-cols-3 gap-3 text-[12.5px]">
                {[
                  ['Pass mark', `${assessmentRules!.passMarkPercent}%`],
                  ['Retries allowed', `${assessmentRules!.maxRetries}`],
                  ['Cooldown', `${assessmentRules!.cooldownMinutes} min`],
                  ['Untimed exams', assessmentRules!.allowUntimedExams ? 'Allowed' : 'Timed only'],
                  [
                    'Mentor review',
                    assessmentRules!.requireMentorBeforePortfolio ? 'Required' : 'Optional',
                  ],
                  [
                    'Captions on submissions',
                    assessmentRules!.requireCaptionsOnSubmission ? 'Required' : 'Recommended',
                  ],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-[11px] uppercase tracking-[0.05em] text-[#5F7087]">{label}</dt>
                    <dd className="mt-0.5 font-semibold text-[#172B4D]">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {sections.map((section) => (
            <section key={section.heading} className="space-y-2">
              <h3 className="text-[13.5px] font-bold text-[#172B4D]">{section.heading}</h3>
              {section.body.map((para) => (
                <p key={para.slice(0, 40)} className="text-[13px] leading-relaxed text-[#475870]">
                  {para}
                </p>
              ))}
              {section.list && (
                <ul className="space-y-1.5 pt-0.5">
                  {section.list.map((item) => (
                    <li key={item} className="flex gap-2 text-[13px] leading-relaxed text-[#475870]">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#087F8C]" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          {onOpenPolicy && (
            <div className="border-t border-[#EDF1F6] pt-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#5F7087] mb-2">
                Related documents
              </p>
              <div className="flex flex-wrap gap-2">
                {LINK_ORDER.filter((key) => key !== policy).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onOpenPolicy(key)}
                    className="rounded-lg border border-[#DFE5EE] bg-white px-2.5 py-1.5 text-[12px] font-semibold text-[#475870] hover:border-[#B7C5D8] hover:text-[#173B70]"
                  >
                    {TITLES[key]}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="sticky bottom-0 border-t border-[#EDF1F6] bg-[#FAFBFD] px-6 py-3 text-[11.5px] text-[#5F7087]">
          Last reviewed {new Date().getFullYear()} · SkillBridge is free to use and free of advertising.
        </div>
      </div>
    </div>
  );
};
