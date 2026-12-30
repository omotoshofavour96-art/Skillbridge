import { MEDIA } from './seedData';
import { avatarDataUri } from '../utils/avatar';

/**
 * Mentorship is the only paid part of SkillBridge. Nothing in the learning
 * path — lessons, videos, projects, certificates — is ever behind a payment.
 *
 * Payment is deliberately manual for now: a learner submits a request, pays by
 * bank transfer, records the reference, and a mentor or admin confirms it from
 * their own signed-in account. No card details ever touch this app.
 */
export const PAYMENT = {
  /** Fill these three in when the mentorship account is ready to receive transfers. */
  bankName: '',
  accountName: '',
  accountNumber: '',
  /** Shown under the transfer details. Keep it short and honest. */
  note: 'Use your SkillBridge email as the transfer narration so your payment is easy to match.',
  confirmWindow: 'Requests are confirmed within 24 hours, Monday to Saturday.',
};

export const paymentDetailsReady = Boolean(PAYMENT.bankName && PAYMENT.accountNumber);

export interface MentorProfile {
  id: string;
  name: string;
  city: string;
  timezone: string;
  focus: string;
  pathways: string[];
  languages: string[];
  bio: string;
  avatar: string;
  availability: string;
}

export const MENTORS: MentorProfile[] = [
  {
    id: 'chidi',
    name: 'Chidi Nwosu',
    city: 'Lagos, Nigeria',
    timezone: 'WAT (UTC+1)',
    focus: 'Brand identity, print and portfolio craft',
    pathways: ['Graphic Design & Brand Identity', 'Video Editing & Post-Production'],
    languages: ['English', 'Igbo', 'Pidgin'],
    bio: 'Runs the weekly critique circle. Strong on identity systems, print specs and turning student work into portfolio pieces that survive review.',
    avatar: MEDIA.mentorChidi,
    availability: 'Tue–Sat · 16:00–20:00 WAT',
  },
  {
    id: 'hannah',
    name: 'Hannah Lindström',
    city: 'Stockholm, Sweden',
    timezone: 'CET (UTC+1)',
    focus: 'Design fundamentals, typography and kind critique',
    pathways: ['Graphic Design & Brand Identity', 'Product & UX Design'],
    languages: ['English', 'Swedish'],
    bio: 'Teaches the fundamentals track. Excellent with learners who freeze in front of a blank page and need a simple first decision.',
    avatar: MEDIA.mentorElena,
    availability: 'Mon–Thu · 09:00–13:00 CET',
  },
  {
    id: 'nadia',
    name: 'Nadia Benali',
    city: 'Casablanca, Morocco',
    timezone: 'WEST (UTC+1)',
    focus: 'UX case studies, interviews and portfolio storytelling',
    pathways: ['Product & UX Design', 'Data Storytelling & Analytics'],
    languages: ['English', 'French', 'Arabic'],
    bio: 'Hosts the Portfolio Evidence Lab. Reviews case studies the way a hiring manager does: problem, decisions, evidence, outcome.',
    avatar: MEDIA.mentorNadia,
    availability: 'Mon–Fri · 18:00–21:00 WEST',
  },
  {
    id: 'lucas',
    name: 'Lucas Ferreira',
    city: 'São Paulo, Brazil',
    timezone: 'BRT (UTC−3)',
    focus: 'Frontend engineering and switching careers into tech',
    pathways: ['Frontend Web Engineering', 'Mobile App Development'],
    languages: ['English', 'Portuguese', 'Spanish'],
    bio: 'Works with career switchers. Reviews code, pairs on a stuck feature and is blunt about what a junior portfolio needs to get a first interview.',
    avatar: MEDIA.mentorLucas,
    availability: 'Tue–Fri · 17:00–21:00 BRT',
  },
  {
    id: 'amaka',
    name: 'Amaka Eze',
    city: 'Abuja, Nigeria',
    timezone: 'WAT (UTC+1)',
    focus: 'Data analysis, dashboards and the Excel-to-SQL jump',
    pathways: ['Data Analysis & Dashboards', 'Data Storytelling & Analytics', 'AI Automation & Agents'],
    languages: ['English', 'Igbo', 'Pidgin'],
    bio: 'Mentors analysts inside Nigerian businesses. Focuses on the questions a hiring manager actually asks, plus portfolio dashboards that hold up in an interview.',
    avatar: avatarDataUri('Amaka Eze'),
    availability: 'Wed–Sat · 15:00–19:00 WAT',
  },
  {
    id: 'wanjiru',
    name: 'Wanjiru Kamau',
    city: 'Nairobi, Kenya',
    timezone: 'EAT (UTC+3)',
    focus: 'Backend, APIs and getting hired in African tech',
    pathways: ['Backend Development', 'Cybersecurity & Ethical Hacking'],
    languages: ['English', 'Swahili'],
    bio: 'Backend engineer and interviewer. Practices real interview questions with learners and reviews API projects for the things employers test first.',
    avatar: avatarDataUri('Wanjiru Kamau'),
    availability: 'Mon–Thu · 19:00–21:00 EAT',
  },
];

export interface MentorshipPackage {
  id: string;
  title: string;
  priceNg: number;
  priceLabel: string;
  duration: string;
  summary: string;
  includes: string[];
  bestFor: string;
  recommended?: boolean;
}

export const PACKAGES: MentorshipPackage[] = [
  {
    id: 'portfolio-review',
    title: 'Portfolio & CV review',
    priceNg: 15000,
    priceLabel: '₦15,000',
    duration: 'Written feedback within 48 hours',
    summary: 'Send two portfolio pieces and your CV. You get written feedback you can act on, plus one follow-up question thread.',
    includes: [
      'Line-by-line written feedback on two pieces',
      'CV and LinkedIn headline notes',
      'One follow-up message thread',
      'No call needed — good if your week is tight',
    ],
    bestFor: 'You are close to applying and need a second pair of eyes.',
  },
  {
    id: 'session-60',
    title: '1:1 mentorship session',
    priceNg: 25000,
    priceLabel: '₦25,000',
    duration: '60 minutes · video call',
    summary: 'One focused hour on the thing slowing you down, with a written action plan afterwards.',
    includes: [
      '60-minute video call with your chosen mentor',
      'Written action plan within 24 hours',
      'Recording on request',
      'One follow-up message',
    ],
    bestFor: 'You are stuck, or you want a decision checked before you commit weeks to it.',
    recommended: true,
  },
  {
    id: 'career-sprint',
    title: 'Career sprint',
    priceNg: 45000,
    priceLabel: '₦45,000',
    duration: '2 × 45 minutes · video calls',
    summary: 'For learners moving into a new role or freelancing: CV rewrite, portfolio order and interview practice.',
    includes: [
      'Two 45-minute sessions, one week apart',
      'CV rewritten with you, not for you',
      'Mock interview with real feedback',
      'Application shortlist for your market',
    ],
    bestFor: 'You are actively job-hunting or taking on your first paid clients.',
  },
  {
    id: 'pack-4',
    title: 'Six-week mentorship pack',
    priceNg: 90000,
    priceLabel: '₦90,000',
    duration: '4 × 60 minutes over 6 weeks',
    summary: 'A mentor alongside you for a whole pathway: roadmap, review, and accountability between sessions.',
    includes: [
      'Four 60-minute sessions over six weeks',
      'Personal roadmap built from your pathway',
      'Work review between sessions',
      'Async questions answered within two working days',
    ],
    bestFor: 'You want to finish a pathway with someone watching your work.',
  },
];

export const PACKAGE_BY_ID: Record<string, MentorshipPackage> = Object.fromEntries(
  PACKAGES.map((p) => [p.id, p])
);

export const MENTOR_BY_ID: Record<string, MentorProfile> = Object.fromEntries(
  MENTORS.map((m) => [m.id, m])
);
