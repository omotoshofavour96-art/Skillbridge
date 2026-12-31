import { Lesson, Pathway, TutorSubmission } from '../types';
import { avatarDataUri } from '../utils/avatar';

/**
 * Free lessons posted by tutors.
 *
 * A tutor submits a lesson from the Tutor & Mentor workspace; an administrator
 * reviews it; once approved it becomes a real, playable lesson credited to that
 * tutor. Nothing here bypasses review — the pipeline is submit → approve → publish.
 */

/** Pull the video id out of a YouTube / Vimeo link so the lesson plays in-app. */
export function embedFromUrl(url: string): { provider: 'youtube' | 'vimeo'; id: string } | null {
  const u = url.trim();
  if (!u) return null;
  const yt =
    u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/) ?? null;
  if (yt) return { provider: 'youtube', id: yt[1] };
  const vimeo = u.match(/vimeo\.com\/(?:video\/)?(\d{6,})/) ?? null;
  if (vimeo) return { provider: 'vimeo', id: vimeo[1] };
  return null;
}

const FALLBACK_THUMB =
  'https://images.pexels.com/photos/8108723/pexels-photo-8108723.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200';

function resolvePathway(sub: TutorSubmission, pathways: Pathway[]): Pathway | undefined {
  return (
    pathways.find((p) => p.title === sub.pathwayTitle) ??
    pathways.find((p) => p.title.toLowerCase().includes(sub.pathwayTitle.toLowerCase().split(' ')[0])) ??
    pathways[0]
  );
}

/** Convert one approved submission into a playable lesson. */
export function tutorLessonFrom(sub: TutorSubmission, pathways: Pathway[]): Lesson | null {
  if (sub.status !== 'approved') return null;
  const pathway = resolvePathway(sub, pathways);
  if (!pathway) return null;
  const moduleId =
    pathway.modules.find((m) => m.title.toLowerCase() === sub.moduleTitle.toLowerCase())?.id ??
    pathway.modules[0]?.id ??
    pathway.id;
  const embed = embedFromUrl(sub.sourceUrl);

  return {
    id: `tu-${sub.id}`,
    pathwayId: pathway.id,
    moduleId,
    title: sub.title,
    summary: sub.summary,
    durationMinutes: sub.durationMinutes,
    format: sub.format,
    creator: {
      name: sub.creatorName,
      platform: sub.platform || 'SkillBridge tutor',
      role: 'SkillBridge tutor · free community lesson',
      url: sub.sourceUrl || 'https://skillbridge-sigma-three.vercel.app',
      licenseNote: `Rights confirmed by ${sub.creatorName} before review · views stay with the creator`,
      avatar: avatarDataUri(sub.creatorName),
    },
    thumbnail: embed ? `https://i.ytimg.com/vi/${embed.id}/hqdefault.jpg` : FALLBACK_THUMB,
    video: embed
      ? {
          provider: embed.provider,
          id: embed.id,
          title: sub.title,
          channel: sub.creatorName,
          url: sub.sourceUrl,
          note: 'Posted by a SkillBridge tutor · views and earnings stay with the creator.',
        }
      : undefined,
    captionsAvailable: sub.hasCaptions,
    keyTakeaways: [],
    transcript: [],
    readingBody: [
      sub.summary,
      embed
        ? 'This lesson was posted by a SkillBridge tutor and approved by an administrator. Watch the video, then mark the lesson complete — the quiz is not attached to community lessons.'
        : 'This lesson was posted by a SkillBridge tutor and approved by an administrator. It is a guided reading: work through the notes below, then mark the lesson complete.',
    ],
    relate: 'A tutor who has done the work is showing you the shortcut they wish they had.',
    quiz: [],
  };
}

/** Every approved tutor lesson, in submission order (newest first). */
export function tutorLessonsFrom(submissions: TutorSubmission[], pathways: Pathway[]): Lesson[] {
  return submissions
    .map((sub) => tutorLessonFrom(sub, pathways))
    .filter((l): l is Lesson => Boolean(l));
}
