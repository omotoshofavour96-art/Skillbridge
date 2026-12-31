export type Role = 'learner' | 'tutor' | 'admin';

export type ViewId =
  | 'dashboard'
  | 'catalogue'
  | 'pathway'
  | 'lesson'
  | 'practice'
  | 'community'
  | 'portfolio'
  | 'mentorship'
  | 'tutor'
  | 'admin';

export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export type SessionDuration = 5 | 15 | 30 | 60;

export type LanguageCode = 'en' | 'es' | 'fr' | 'yo';

export interface CreatorCredit {
  name: string;
  platform: string;
  role: string;
  url: string;
  licenseNote: string;
  avatar?: string;
}

export interface TranscriptCue {
  id: string;
  time: string;
  seconds: number;
  text: Record<LanguageCode, string>;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  revisionTopic: string;
  revisionLessonId: string;
  revisionTimestamp: string;
}

/** An official, embeddable video supplied by the credited creator's own channel. */
export interface LessonVideo {
  provider: 'youtube' | 'vimeo';
  id: string;
  title: string;
  channel: string;
  url: string;
  /** Views are counted by the host platform, on the creator's own channel. */
  note?: string;
}

export interface Lesson {
  id: string;
  pathwayId: string;
  moduleId: string;
  title: string;
  summary: string;
  durationMinutes: number;
  format: 'Video class' | 'Guided reading' | 'Studio walkthrough' | 'Interactive lab';
  creator: CreatorCredit;
  thumbnail: string;
  keyTakeaways: string[];
  transcript: TranscriptCue[];
  captionsAvailable: boolean;
  /** When present, the lesson plays inside SkillBridge via the creator's official player. */
  video?: LessonVideo;
  quiz: QuizQuestion[];
  isExam?: boolean;
  examTitle?: string;
  examMinutes?: number;
  readingBody: string[];
  /** Short everyday comparison shown above the notes. */
  relate?: string;
}

export interface Module {
  id: string;
  title: string;
  stageLabel: string;
  description: string;
  estimatedHours: number;
  lessonIds: string[];
}

export interface SkillNode {
  id: string;
  label: string;
  stage: 'Foundations' | 'Craft' | 'Systems' | 'Capstone' | 'Practice' | 'Professional';
  level: number;
  x: number;
  y: number;
  prerequisiteIds: string[];
  lessonId?: string;
  status: 'completed' | 'in_progress' | 'available' | 'locked';
}

export interface Pathway {
  id: string;
  title: string;
  category: string;
  level: string;
  difficulty: Difficulty;
  summary: string;
  coverImage: string;
  estimatedWeeks: number;
  totalHours: number;
  prerequisites: string[];
  outcomes: string[];
  platforms: string[];
  modules: Module[];
  skillTree: SkillNode[];
  enrolled: boolean;
  lastLessonId?: string;
  capstoneProjectId?: string;
}

export interface Flashcard {
  id: string;
  deck: string;
  front: string;
  back: string;
  hint: string;
}

export interface MatchPair {
  id: string;
  term: string;
  definition: string;
  category: string;
}

export interface DailyMission {
  id: string;
  title: string;
  description: string;
  duration: string;
  xp: number;
  completed: boolean;
  targetView: ViewId;
}

export interface MysteryScenario {
  id: string;
  title: string;
  client: string;
  brief: string;
  options: {
    label: string;
    detail: string;
    correct: boolean;
    feedback: string;
  }[];
}

export interface DiscussionMessage {
  id: string;
  roomId: string;
  /** Which pathway the post belongs to. Absent means the room is pathway-neutral. */
  pathwayId?: string;
  author: string;
  roleLabel: string;
  avatar: string;
  timestamp: string;
  body: string;
  helpfulCount: number;
  reported?: boolean;
}

export interface StudyRoom {
  id: string;
  title: string;
  topic: string;
  description: string;
  coverImage: string;
  learnersNow: number;
  pace: string;
  hostName: string;
  nextSession: string;
}

export interface PeerReviewItem {
  id: string;
  learnerName: string;
  avatar: string;
  projectTitle: string;
  pathway: string;
  summary: string;
  image: string;
  feedbackCount: number;
  yourFeedback?: {
    strength: string;
    suggestion: string;
    question: string;
    submittedAt: string;
  };
}

export type ProjectStatus =
  | 'draft'
  | 'submitted'
  | 'mentor_reviewed'
  | 'portfolio_candidate'
  | 'published';

export interface RubricScore {
  criterion: string;
  score: number;
  max: number;
  note: string;
}

export interface ExperienceEntry {
  id: string;
  role: string;
  organisation: string;
  startLabel: string;
  endLabel: string;
  summary: string;
}

export interface PortfolioProject {
  id: string;
  title: string;
  clientLabel: string;
  pathwayId: string;
  pathwayTitle: string;
  learnerName: string;
  summary: string;
  deliverables: string[];
  submissionUrl: string;
  image: string;
  skills: string[];
  status: ProjectStatus;
  submittedAt: string;
  approvedForPortfolio: boolean;
  visibility: 'private' | 'link' | 'public';
  mentorName?: string;
  mentorAvatar?: string;
  mentorFeedback?: string;
  mentorReviewedAt?: string;
  rubric?: RubricScore[];
  swatches?: string[];
}

export interface ExternalCertificate {
  id: string;
  title: string;
  issuer: string;
  completedDate: string;
  credentialUrl: string;
  credentialId: string;
  skillTags: string[];
}

export interface CompletionCertificate {
  id: string;
  pathwayId: string;
  pathwayTitle: string;
  learnerName: string;
  issuedDate: string;
  verificationCode: string;
  averageScore: number;
  hoursLogged: number;
  projectsCompleted: number;
  earned: boolean;
}

export interface TutorSubmission {
  id: string;
  title: string;
  pathwayTitle: string;
  moduleTitle: string;
  creatorName: string;
  platform: string;
  sourceUrl: string;
  durationMinutes: number;
  format: 'Video class' | 'Guided reading' | 'Studio walkthrough';
  summary: string;
  hasCaptions: boolean;
  rightsConfirmed: boolean;
  status: 'pending' | 'needs_revision' | 'approved';
  submittedAt: string;
  reviewNote?: string;
  /** The tutor's own one-to-one offer — they set the price, not SkillBridge. */
  priceNg?: number;
  sessionMinutes?: number;
  offerIncludes?: string[];
  availability?: string;
}

/**
 * A free lesson on the shared shelf (Supabase), not just in its author's account.
 * approved rows are what every learner sees, and the tutor on the row is the
 * person a learner can ask for a one-to-one session.
 */
export interface TutorLessonRow {
  id: string;
  author_id: string;
  tutor_name: string;
  tutor_headline: string;
  tutor_city: string;
  tutor_languages: string[];
  tutor_open_sessions: boolean;
  title: string;
  pathway_title: string;
  module_title: string;
  source_url: string;
  summary: string;
  duration_minutes: number;
  format: string;
  has_captions: boolean;
  status: 'pending' | 'needs_revision' | 'approved';
  review_note: string;
  created_at: string;
  reviewed_at: string | null;
  /** Set by the tutor when they post; null/0 means they only offer free lessons. */
  price_ng?: number | null;
  session_minutes?: number | null;
  offer_includes?: string[] | null;
  availability?: string | null;
}

export interface ModerationReport {
  id: string;
  itemType: 'Discussion post' | 'Lesson submission' | 'Peer review';
  itemTitle: string;
  reportedBy: string;
  reason: string;
  excerpt: string;
  createdAt: string;
  status: 'open' | 'resolved' | 'dismissed';
  resolutionNote?: string;
}

export interface AssessmentRules {
  passMarkPercent: number;
  maxRetries: number;
  cooldownMinutes: number;
  allowUntimedExams: boolean;
  requireMentorBeforePortfolio: boolean;
  requireCaptionsOnSubmission: boolean;
}

export interface BadgeItem {
  id: string;
  title: string;
  description: string;
  earned: boolean;
  earnedDate?: string;
  icon: 'compass' | 'palette' | 'check' | 'heart' | 'layers' | 'award';
}

export interface QuizAttempt {
  lessonId: string;
  score: number;
  total: number;
  passed: boolean;
  missedTopics: string[];
  attemptCount: number;
  completedAt: string;
}

export interface AppState {
  learnerName: string;
  learnerBio: string;
  learnerHeadline: string;
  learnerAvatar: string;
  role: Role;
  preferredPace: Difficulty;
  preferredSession: SessionDuration;
  preferredLanguage: LanguageCode;
  lowBandwidthMode: boolean;
  optInCompetitions: boolean;
  breakReminders: boolean;
  portfolioVisibility: 'private' | 'link' | 'public';
  xp: number;
  level: number;
  streakDays: number;
  restDaysProtected: number;
  completedLessonIds: string[];
  /**
   * Seconds genuinely played (or spent, when the player is blocked) per lesson.
   * A tutor can only be booked once this reaches WATCH_SHARE of the lesson.
   */
  watchSeconds: Record<string, number>;
  bookmarkedLessonIds: string[];
  quizAttempts: Record<string, QuizAttempt>;
  /** Lessons where the two-question recall check was answered correctly. */
  lessonChecks: Record<string, boolean>;
  flashcardMasteredIds: string[];
  missions: DailyMission[];
  pathways: Pathway[];
  projects: PortfolioProject[];
  /** Roles the learner has actually held — part of a portfolio a client reads. */
  experience: ExperienceEntry[];
  externalCerts: ExternalCertificate[];
  certificates: CompletionCertificate[];
  discussionMessages: DiscussionMessage[];
  peerReviews: PeerReviewItem[];
  tutorSubmissions: TutorSubmission[];
  reports: ModerationReport[];
  rules: AssessmentRules;
  /** The pathway the learner last touched — the dashboard follows this. */
  activePathwayId?: string;
  onboardingCompleted: boolean;
}


/* ------------------------------------------------------------------ */
/* Mentorship (the only paid part of SkillBridge)                      */
/* ------------------------------------------------------------------ */

export type MentorshipStatus =
  | 'awaiting_payment'
  | 'payment_sent'
  | 'confirmed'
  | 'completed'
  | 'cancelled';

export interface MentorshipRequest {
  id: string;
  learner_id: string;
  learner_name: string;
  learner_email: string;
  package_id: string;
  package_title: string;
  amount_ng: number;
  mentor_id: string;
  mentor_name: string;
  pathway_title: string;
  goal: string;
  preferred_window: string;
  status: MentorshipStatus;
  payment_reference: string | null;
  scheduled_for: string | null;
  meeting_link: string | null;
  mentor_note: string | null;
  created_at: string;
  updated_at: string;
}


export interface MentorPayout {
  mentor_id: string;
  bank_name: string;
  account_name: string;
  account_number: string;
  payment_note: string;
}

export interface MentorSeat {
  mentor_id: string;
  claimed: boolean;
  claimed_email: string | null;
  payout_ready: boolean;
}

/** What a learner is shown about a mentor before paying them anything. */
export interface MentorRecord {
  mentor_id: string;
  sessions_delivered: number;
  average_score: number | null;
  ratings_count: number;
  no_shows: number;
  seated: boolean;
  payout_ready: boolean;
  under_review: boolean;
  suspended: boolean;
}
