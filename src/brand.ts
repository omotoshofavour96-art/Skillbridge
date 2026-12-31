/**
 * The words that name SkillBridge's people and places live here, once.
 *
 * Two ideas are all a learner should ever meet: they learn, or someone tutors them.
 * The people who run the platform are never named in learner-facing copy — that is
 * why there is no fourth word here for "the people in charge".
 */
export const BRAND = {
  /** The person learning. */
  learner: 'Learner',
  /** The person who posts free lessons and can take a learner one-to-one. */
  tutor: 'Tutor',
  /** Internal only — never printed on a learner's screen. */
  admin: 'Administrator',
  /** The paid, optional one-to-one offering. */
  sessions: 'Tutor sessions',
  /** The tutor's own workspace. */
  studio: 'Tutor Studio',
  /** The name learners see when the platform itself has checked something. */
  team: 'SkillBridge team',
} as const;
