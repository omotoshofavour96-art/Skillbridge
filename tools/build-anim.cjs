// Generates src/data/animationCourse.ts from the authored content parts.
const fs = require('fs');
const { execSync } = require('child_process');

const load = async (p) => (await import(p))[Object.keys(await import(p))[0]];
(async () => {
  const lessons = [
    ...(await load('/home/user/tools/course-anim-1.mjs')),
    ...(await load('/home/user/tools/course-anim-2.mjs')),
    ...(await load('/home/user/tools/course-anim-3.mjs')),
  ];

  const RELATE = {
    'ani-101': 'Like a town crier with a megaphone: the message matters more than the voice.',
    'ani-102': 'Like a dancer bending the knees before a jump \u2014 preparation makes the leap believable.',
    'ani-103': 'Like a danfo pulling away from the bus stop: slow first, then gone.',
    'ani-104': 'Like choosing between a rented shop and a stall you own: pick what gets you trading this month.',
    'ani-105': 'Two keyframes are the two bus stops. Interpolation is the road between them.',
    'ani-106': 'Like a car with bad brakes \u2014 anything that stops instantly looks like it crashed.',
    'ani-107': 'Like reading a price tag: the graph shows exactly how fast and how slow the move was.',
    'ani-108': 'Like a fan strapped to a stool: bolt the parts together and move the stool once.',
    'ani-109': 'Like setting up your workbench before the job, not in the middle of it.',
    'ani-110': 'Like drawing a route on a map with a pen \u2014 trim paths draws it in front of the viewer.',
    'ani-111': 'Like lifting a curtain to reveal the goods behind it: the curtain moves, not the goods.',
    'ani-112': 'A headline is a bus conductor shouting the destination: quick, clear, then move on.',
    'ani-113': 'Like a shop sign flicking on in the morning \u2014 short, confident, and it holds so you can read it.',
    'ani-114': 'Like a chorus in a song: the words you remember arrive on the beat.',
    'ani-115': 'Like giving someone a recipe instead of a cooked meal \u2014 the phone cooks it fresh every time.',
    'ani-116': 'Like a builder measuring before buying cement: cheap now, expensive to skip.',
    'ani-117': 'Like a tailor\u2019s dress form: pose the frame, and the cloth follows.',
    'ani-118': 'Like walking with a load on your head \u2014 the hips do the work, not the feet.',
    'ani-119': 'Like bending a wire figure: it bends where the joints are, not everywhere.',
    'ani-120': 'Like paying for a real camera crew: worth it only when the depth is the story.',
    'ani-121': 'Like a knock before entering: the sound tells you what the movement is about to do.',
    'ani-122': 'Like adding salt \u2014 nobody tastes it, everybody notices when it is missing.',
    'ani-123': 'Like checking fabric in daylight before you sell it: the colour must survive the customer\u2019s eyes.',
    'ani-124': 'Like packing goods for the journey they will actually make, not for your shelf.',
    'ani-125': 'One cloth, five cuts \u2014 the same fabric dressed for different weather.',
    'ani-126': 'Like tailoring for the smallest customer first; the bigger ones are easy after that.',
    'ani-127': 'Like pricing a plate of food, not per minute of cooking.',
    'ani-128': 'Like collecting all the complaints before you start cooking again, not between plates.',
    'ani-129': 'You have fifteen seconds to convince a stranger you can be trusted with their brand.',
    'ani-130': 'Like a bus conductor you would hire again: he shows up, he is polite, he knows the route.',
    'ani-901': 'Your reel is the argument; this piece is the evidence.',
  };

  const THUMB = [
    'https://images.pexels.com/photos/34803986/pexels-photo-34803986.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200',
    'https://images.pexels.com/photos/3945683/pexels-photo-3945683.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200',
    'https://images.pexels.com/photos/8546554/pexels-photo-8546554.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200',
    'https://images.pexels.com/photos/7793644/pexels-photo-7793644.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200',
  ];
  const ROLE = {
    'School of Motion': 'Motion design school and podcast',
    'AlanBeckerTutorials': 'Professional animator teaching the principles',
    'TED-Ed': 'Educational animation channel',
    'Bring Your Own Laptop': 'Software teaching channel',
    'Motion Nations': 'After Effects tutorial series',
    'Animate with Dermot': 'Animation fundamentals channel',
    'Jake In Motion': 'After Effects craft tutorials',
    'Adobe Video': 'Official Adobe channel',
    'Ben Marriott': 'Motion design tutorials and craft',
    '7 Minute AE Tutorials': 'Short After Effects lessons',
    'Animation Explained': 'Animation technique breakdowns',
    'Minh Pham': 'Lottie and After Effects tutorials',
    'TipTut': 'Animation and motion courses',
    'Smertimba Graphics': 'Character animation tutorials',
    'Ryan King Art': 'Blender tutorials',
    'MoGraph Mentor': 'Motion design education',
    'Motion Science': 'Motion design craft channel',
    'Think Media': 'Video production and grading',
    'Guerrilla Filmmaking': 'Filmmaking and post tutorials',
    'SVGcinema': 'Web animation formats explained',
    'Videomaker': 'Video production publication',
    'Motion Hatch': 'Business of motion design',
    'The Futur': 'Design business education',
    'Michael Ponch': 'Motion design career advice',
  };

  const q = (s) => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  const out = [];
  out.push('// Animation \u2014 rebuilt as a full course (Round 27).');
  out.push('// Every lesson carries a verified official YouTube video, except the capstone studio.');
  out.push("import { Lesson } from '../types';");
  out.push("import { avatarDataUri } from '../utils/avatar';");

  out.push('');
  out.push('export const ANIM_LESSONS: Lesson[] = [');

  lessons.forEach((l, idx) => {
    const thumb = THUMB[idx % THUMB.length];
    const video = l.video;
    const creator = video
      ? { name: video.channel, platform: 'YouTube', role: ROLE[video.channel] || 'Public educational channel', url: `https://www.youtube.com/watch?v=${video.id}`, licenseNote: `Official public YouTube upload \u00b7 rights stay with ${video.channel}` }
      : { name: 'SkillBridge mentor', platform: 'SkillBridge', role: 'Mobile engineer', url: 'https://skillbridge-sigma-three.vercel.app', licenseNote: 'Written for SkillBridge \u00b7 no third-party media' };

    out.push('  {');
    out.push(`    id: ${q(l.id)},`);
    out.push(`    pathwayId: 'animation',`);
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
      out.push(`        id: ${q(l.id.replace('ani-', 'ani') + '-q' + (i + 1))}, prompt: ${q(qz.prompt)},`);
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
  fs.writeFileSync('/home/user/src/data/animationCourse.ts', out.join('\n'));
  console.log('wrote src/data/animationCourse.ts', lessons.length, 'lessons');
})();
