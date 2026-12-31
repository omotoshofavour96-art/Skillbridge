// Generates src/data/mobileCourse.ts from the authored content parts.
const fs = require('fs');
const { execSync } = require('child_process');

const load = async (p) => (await import(p))[Object.keys(await import(p))[0]];
(async () => {
  const lessons = [
    ...(await load('/home/user/tools/course-mobile-1.mjs')),
    ...(await load('/home/user/tools/course-mobile-2.mjs')),
    ...(await load('/home/user/tools/course-mobile-3.mjs')),
  ];

  const RELATE = {
    'mob-101': 'Like a parcel delivered to your door: the app is the parcel, the phone is the house, permissions are the locked gates.',
    'mob-102': 'Like choosing a bus route for a daily commute: pick the one you can actually ride every day.',
    'mob-103': 'Like plugging a charger in before you decorate the room: boring setup first, beauty later.',
    'mob-104': 'Like a generator shared by a whole street \u2014 leave it running for yourself and everyone notices the fuel bill.',
    'mob-105': 'Like Lego: small named blocks that snap together, not one giant moulded piece.',
    'mob-106': 'Like arranging goods on a market table: some side by side, some stacked, with space so hands can reach.',
    'mob-107': 'Like a shop assistant fetching only the items you ask for, instead of carrying the whole store to the counter.',
    'mob-108': 'Like a hand covering the receipt while you sign \u2014 the keyboard hides exactly the thing you need to see.',
    'mob-109': 'Like a hostel with numbered rooms: the file name is the room number, and everyone can find it.',
    'mob-110': 'Like a house with corridors and doors: tabs are the rooms on this floor, the stack is the corridor behind them.',
    'mob-111': 'Like keeping one copy of a receipt. Two copies drift apart and then you argue about which is true.',
    'mob-112': 'Like sending a bike rider across Lagos: plan for the hold-up, not just the clear road.',
    'mob-113': 'Like a bank teller form: tell the customer exactly which line is wrong, not that "the form failed".',
    'mob-114': 'Like a notebook by the door \u2014 quick notes for the same day, not a filing cabinet, and never your ATM PIN.',
    'mob-115': 'Like a shop ledger kept on the shelf: the records live here, the head office gets a copy later.',
    'mob-116': 'Like a market trader who writes the order down when the network drops and delivers it the moment it returns.',
    'mob-117': 'Like posting a full album when the buyer only asked for one photo \u2014 everyone pays for the extra pages.',
    'mob-118': 'Like borrowing a neighbour\u2019s grinding machine: ask when you need it, and say what for.',
    'mob-119': 'Like photographing a receipt in a dim shop: crop, straighten and check before you file it.',
    'mob-120': 'Like a town crier with a faulty megaphone: send the message, but never assume everyone heard it.',
    'mob-121': 'Like finding the one leaking pipe instead of replacing every pipe in the house.',
    'mob-122': 'Like testing a bus route by riding it, not by reading the timetable.',
    'mob-123': 'Like a ramp beside the stairs: built for one person, used by everybody with a load.',
    'mob-124': 'Like keeping the shop keys and the display keys on separate rings \u2014 one goes home with you, one never leaves the building.',
    'mob-125': 'Like registering a shop sign: your name on it, your key to it, and a licence you must not lose.',
    'mob-126': 'Like a visa interview: bring every document, answer plainly, expect one more visit.',
    'mob-127': 'Like a customs declaration: whatever is in the bag must be on the form, including the things a helper packed.',
    'mob-128': 'Like a mechanic who can diagnose the noise, not just change parts.',
    'mob-129': 'Like a shop you can actually open in the morning: shelves, prices, change and a working door.',
    'mob-130': 'Like a driving test: they are not checking if you know the highway code, but whether they can sit in the car with you.',
    'mob-901': 'Like handing over the keys to a finished house and standing in it while someone else opens every door.',
  };

  const THUMB = [
    'https://images.pexels.com/photos/34803986/pexels-photo-34803986.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200',
    'https://images.pexels.com/photos/34804001/pexels-photo-34804001.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200',
    'https://images.pexels.com/photos/8546554/pexels-photo-8546554.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200',
    'https://images.pexels.com/photos/7793644/pexels-photo-7793644.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200',
    'https://images.pexels.com/photos/5940844/pexels-photo-5940844.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200',
  ];
  const ROLE = {
    'Fireship': 'Fast, opinionated developer explainers',
    'GeeksforGeeks': 'Computer science education channel',
    'Net Ninja': 'Long-running web and mobile tutorial channel',
    'Android Developers': 'Official Android platform channel',
    'Programming with Mosh': 'Structured programming courses',
    'Codevolution': 'Step-by-step React and React Native series',
    'notJust\u2024dev': 'Production React Native engineering channel',
    'Expo': 'Official Expo platform channel',
    'Code with Beto': 'React Native and Expo tutorials',
    'Hitesh Choudhary': 'Full-stack development courses',
    'Adrian Twarog': 'Practical developer tutorials',
    'CodeSprint Lab': 'Mobile engineering deep dives',
    'onedev': 'React Native component tutorials',
    'Supabase': 'Official Supabase channel',
    'React Native School': 'React Native testing and patterns',
    'Infinite Red': 'React Native consultancy and conference talks',
    'Dave Gray': 'Full-stack project builds',
    'webdecoded': 'Interview practice and career content',
  };

  const q = (s) => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  const out = [];
  out.push('// Mobile App Development \u2014 rebuilt as a full course (Round 26).');
  out.push('// Every lesson carries a verified official YouTube video, except the capstone studio.');
  out.push("import { Lesson } from '../types';");
  out.push("import { avatarDataUri } from '../utils/avatar';");

  out.push('');
  out.push('export const MOBILE_LESSONS: Lesson[] = [');

  lessons.forEach((l, idx) => {
    const thumb = THUMB[idx % THUMB.length];
    const video = l.video;
    const creator = video
      ? { name: video.channel, platform: 'YouTube', role: ROLE[video.channel] || 'Public educational channel', url: `https://www.youtube.com/watch?v=${video.id}`, licenseNote: `Official public YouTube upload \u00b7 rights stay with ${video.channel}` }
      : { name: 'SkillBridge mentor', platform: 'SkillBridge', role: 'Mobile engineer', url: 'https://skillbridge-sigma-three.vercel.app', licenseNote: 'Written for SkillBridge \u00b7 no third-party media' };

    out.push('  {');
    out.push(`    id: ${q(l.id)},`);
    out.push(`    pathwayId: 'mobile-app',`);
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
      out.push(`        id: ${q(l.id.replace('mob-', 'mob') + '-q' + (i + 1))}, prompt: ${q(qz.prompt)},`);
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
  fs.writeFileSync('/home/user/src/data/mobileCourse.ts', out.join('\n'));
  console.log('wrote src/data/mobileCourse.ts', lessons.length, 'lessons');
})();
