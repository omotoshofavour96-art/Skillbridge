// Generates src/data/videoEditingCourse.ts from the authored content parts.
// Video Editing & Post-Production — rebuilt as a full course (Round 29).
const fs = require('fs');
const { execSync } = require('child_process');

const load = async (p) => (await import(p))[Object.keys(await import(p))[0]];
(async () => {
  const lessons = [
    ...(await load('/home/user/tools/course-ve-1.mjs')),
    ...(await load('/home/user/tools/course-ve-2.mjs')),
    ...(await load('/home/user/tools/course-ve-3.mjs')),
  ];

  const RELATE = {
    've-101': 'Any job has a beginning, a middle and a hand-over. Skip the middle and the hand-over shows it.',
    've-102': 'A good tailor does not need every sewing machine in the shop. One that fits your hand is enough.',
    've-103': 'A trader who keeps records finds the missing money. An editor who keeps folders finds the missing clip.',
    've-104': 'Cook with small wood, serve on a big plate: light files to edit, heavy files to deliver.',
    've-105': 'You cannot cook in a market you have not arranged. Set the pots before the fire.',
    've-106': 'Too much soup spoils the rice. The first job of a cut is to remove.',
    've-107': 'A good conversation begins before the person sits down. Let the sound arrive first.',
    've-108': 'Do not describe the dance with your mouth. Show the dancing.',
    've-109': 'Every story is someone who wanted something and met a wall. Show the wall.',
    've-110': 'Drummers who hit every beat put people to sleep. Play the beats that matter.',
    've-111': 'The pause after the drum is part of the rhythm.',
    've-112': 'A flashy pattern on a plain cloth makes the cloth look cheap.',
    've-113': 'Wash before you iron. Correction before grading.',
    've-114': 'The scale does not argue. Your eyes do.',
    've-115': 'Different pots, same soup: the guest should taste one meal, not two cooks.',
    've-116': 'A filter is not a cook. It cannot turn a burnt pot into a meal.',
    've-117': 'No matter how fine the meat, if the rice is loud nobody hears the meat.',
    've-118': 'You can clean a room; you cannot unburn the stew. Know which you have.',
    've-119': 'Borrowing is fine. Borrowing without asking gets you disgraced in the market.',
    've-120': 'In a crowded room, you make space for the person speaking. Give the voice space.',
    've-121': 'A machine moves at one speed. A dancer moves well because of the pauses between.',
    've-122': 'Use pepper where the pepper belongs. Sprinkle it everywhere and nobody can taste the food.',
    've-123': 'A shadow on the wall tells you where the lamp is. Fix the light, not the picture.',
    've-124': 'A sign you make once can hang over ten doors.',
    've-125': 'Send the food in the plate the guest expects. Wrong plate, wrong impression.',
    've-126': 'Same palm nut, different bowls: each bowl needs its own grind.',
    've-127': 'If they cannot read it in one glance, they did not read it.',
    've-128': 'Name the price before the market closes. Silence always pays the client, not you.',
    've-129': 'Measure twice, cut once. The client who measures once pays you twice.',
    've-130': 'One finished job you can show beats ten promises in a notebook.',
    've-901': 'One delivered package on a client\u2019s phone beats a hard drive full of unfinished projects.',
  };

  const THUMB = [
    'https://images.pexels.com/photos/2510428/pexels-photo-2510428.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200',
    'https://images.pexels.com/photos/8108723/pexels-photo-8108723.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200',
    'https://images.pexels.com/photos/3379942/pexels-photo-3379942.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200',
    'https://images.pexels.com/photos/3062541/pexels-photo-3062541.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200',
  ];
  const ROLE = {
    'Think Media': 'Practical YouTube video production',
    'Tyler Stalman': 'Professional filmmaker and editor',
    'Alexander Behne': 'Editing workflow and organisation',
    'Olufemii': 'Codecs and post-production tutorials',
    'DJ Video Lab': 'DaVinci Resolve tutorials',
    'Film Editing Pro': 'Professional editing craft',
    'tutvid': 'Editing and motion graphics tutorials',
    'Katie Steckly': 'YouTube editing and b-roll craft',
    'Tim Runia': 'Filmmaking and story structure',
    'Serge Morgotch': 'Editing to music',
    'Austen Menges': 'Editing rhythm and pacing',
    'Herman Huang': 'Transitions and editing craft',
    'Film Riot': 'Filmmaking and colour education',
    'Darren Mostyn': 'Professional colourist',
    'Lizzie Peirce': 'Colour grading tutorials',
    'Jason Yadlovski': 'Audio for video editors',
    'Adobe Video': 'Official Adobe tutorials',
    'Joseph Martin': 'Royalty-free music licensing',
    'Curtis Judd': 'Production audio education',
    'Adobe Made Simple': 'Green screen and keying tutorials',
  };

  const q = (s) => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  const out = [];
  out.push('// Video Editing & Post-Production \u2014 rebuilt as a full course (Round 29).');
  out.push('// Every lesson carries a verified official YouTube video, except the capstone studio.');
  out.push("import { Lesson } from '../types';");
  out.push("import { avatarDataUri } from '../utils/avatar';");

  out.push('');
  out.push('export const VE_LESSONS: Lesson[] = [');

  lessons.forEach((l, idx) => {
    const thumb = THUMB[idx % THUMB.length];
    const video = l.video;
    const creator = video
      ? { name: video.channel, platform: 'YouTube', role: ROLE[video.channel] || 'Public educational channel', url: `https://www.youtube.com/watch?v=${video.id}`, licenseNote: `Official public YouTube upload \u00b7 rights stay with ${video.channel}` }
      : { name: 'SkillBridge mentor', platform: 'SkillBridge', role: 'Video editing mentor', url: 'https://skillbridge-sigma-three.vercel.app', licenseNote: 'Written for SkillBridge \u00b7 no third-party media' };

    out.push('  {');
    out.push(`    id: ${q(l.id)},`);
    out.push(`    pathwayId: 'video-editing',`);
    out.push(`    moduleId: ${q(l.moduleId)},`);
    out.push(`    title: ${q(l.title)},`);
    out.push(`    summary: ${q(l.summary)},`);
    out.push(`    durationMinutes: ${l.minutes},`);
    out.push(`    format: ${q(video ? 'Video class' : 'Studio walkthrough')},`);
    out.push('    creator: {');
    out.push(`      name: ${q(creator.name)}, platform: ${q(creator.platform)}, role: ${q(creator.role)},`);
    out.push(`      url: ${q(creator.url)},`);
    out.push(`      licenseNote: ${q(creator.licenseNote)},`);
    out.push(`      avatar: avatarDataUri(${q(creator.name)}),`);
    out.push('    },');
    out.push(`    thumbnail: ${q(thumb)},`);
    if (video) {
      out.push('    video: {');
      out.push(`      provider: 'youtube', id: ${q(video.id)}, title: ${q(video.title)}, channel: ${q(video.channel)},`);
      out.push(`      url: ${q('https://www.youtube.com/watch?v=' + video.id)},`);
      out.push(`      note: 'Official public upload \u2014 views and earnings stay with the creator.',`);
      out.push('    },');
    }
    out.push('    captionsAvailable: true,');
    out.push('    keyTakeaways: [');
    l.takeaways.forEach((t) => out.push(`      ${q(t)},`));
    out.push('    ],');
    out.push('    readingBody: [');
    l.body.forEach((b) => out.push(`      ${q(b)},`));
    out.push('    ],');
    out.push(`    relate: ${q(RELATE[l.id])},`);
    out.push('    transcript: [');
    l.cues.forEach((c, i) => {
      out.push('      {');
      out.push(`        id: 'c${i + 1}', time: ${q(c.time)}, seconds: ${c.seconds},`);
      out.push(`        text: { en: ${q(c.en)}, es: ${q(c.es)}, fr: ${q(c.fr)}, yo: ${q(c.yo)} },`);
      out.push('      },');
    });
    out.push('    ],');
    out.push('    quiz: [');
    l.quiz.forEach((qz, i) => {
      out.push('      {');
      out.push(`        id: ${q(l.id.replace('ve-', 've') + '-q' + (i + 1))}, prompt: ${q(qz.prompt)},`);
      out.push('        options: [');
      qz.options.forEach((o) => out.push(`          ${q(o)},`));
      out.push('        ],');
      out.push(`        correctIndex: ${qz.correctIndex}, explanation: ${q(qz.explanation)},`);
      out.push(`        revisionTopic: ${q(l.title.split('\u00b7 ')[1] || 'Review')}, revisionLessonId: ${q(l.id)}, revisionTimestamp: ${q(l.cues[Math.min(i, l.cues.length - 1)].time)},`);
      out.push('      },');
    });
    out.push('    ],');
    out.push('  },');
  });
  out.push('];');
  out.push('');
  fs.writeFileSync('/home/user/src/data/videoEditingCourse.ts', out.join('\n'));
  console.log('wrote src/data/videoEditingCourse.ts', lessons.length, 'lessons');
})();
