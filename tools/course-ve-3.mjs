// Video Editing & Post-Production — modules 7-8 and capstone (lessons 125-130, 901)
export const VE3 = [
  {
    id: 've-125', moduleId: 've-m7', minutes: 20,
    title: 'Level 4 · Export Settings for Every Platform',
    summary: 'H.264, bitrate, frame rate and audio — the six settings that decide whether your export looks like the edit or like a screenshot.',
    video: { id: 'uMyODRzZuJs', title: 'The ONLY Export Settings You Need for YouTube & Social Media in DaVinci Resolve', channel: 'Jamie Norman' },
    takeaways: [
      'Match the timeline frame rate to the platform (24/25 filmic, 30 social, 60 for motion) and never let the export resample.',
      'H.264 at 10-20 Mbps for 1080p social, higher for YouTube; more bitrate than that is wasted after platform re-compression.',
      'Export a short test clip first and watch it on a phone before rendering an hour-long file.',
    ],
    body: [
      'Exporting is where quality is usually lost, and the loss is almost never the bitrate. It is a mismatched frame rate, a wrong colour space, or a resolution the platform will rescale badly. Get those right and H.264 at a sensible bitrate looks excellent.',
      'A dependable preset: H.264, 1080p, 24-30 fps matching the timeline, 12-16 Mbps, AAC audio at 320 kbps, Rec.709 output. For YouTube, 4K at 35-45 Mbps if your source supports it, because YouTube keeps more of what you give it. For vertical, 1080x1920 at 8-12 Mbps.',
      'Always render a 10-second section and watch it on a mid-range phone, at normal brightness. That is the condition your viewer is in. Export failures are cheap to catch in ten seconds and expensive to discover after a three-hour render.',
      'Deliver a master too: ProRes or DNxHR if the client might re-edit, plus a clean version without burned-in titles. Charging a small amount for the master file is normal and clients who ask for it are usually the ones who come back.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Most quality loss is a wrong frame rate or colour space, not bitrate.', es: 'La pérdida suele ser por fps o espacio de color, no por bitrate.', fr: 'La perte vient du débit d\u2019images ou de l\u2019espace colorimétrique.', yo: 'Pípàdánù máa ń wá látàrí fps tàbí àwọ̀.' },
      { time: '03:40', seconds: 220, en: 'Render ten seconds and watch it on a phone before the full export.', es: 'Renderiza diez segundos y míralos en el teléfono.', fr: 'Rendez dix secondes et regardez-les sur un téléphone.', yo: 'Ṣe àwòrán ìṣẹ́jú mẹ́wàá kí o sì wò ó lórí fọ́nù.' },
    ],
    quiz: [
      { prompt: 'What usually causes export quality problems?', options: ['Low bitrate only', 'Mismatched frame rate or colour space', 'Wrong filename', 'Long duration'], correctIndex: 1, explanation: 'Technical mismatches.' },
      { prompt: 'What should you do before a long render?', options: ['Export at 4K', 'Render a short section and check it on a phone', 'Add more effects', 'Restart the machine'], correctIndex: 1, explanation: 'Cheap early verification.' },
    ],
  },
  {
    id: 've-126', moduleId: 've-m7', minutes: 20,
    title: 'Level 4 · Reframing for Vertical Without Ruining It',
    summary: 'Horizontal footage into 9:16: the crop that keeps the subject, the safe zones for platform chrome, and when to re-frame rather than crop.',
    video: { id: 'KH0uuFtq7ww', title: 'How to Convert Horizontal Video to Vertical! | Crop Video in Premiere Pro', channel: 'Adobe Video' },
    takeaways: [
      'Crop around the subject\u2019s face and hands, not the centre of the frame.',
      'Keep text inside the middle safe band — platform buttons eat the bottom and the top.',
      'When cropping loses the story, animate a pan between two crops instead of a static slice.',
    ],
    body: [
      'Vertical is not a crop, it is a re-composition. A wide shot of two people becomes a shot of one face; a product on a table becomes a detail. Decide which detail carries the meaning, and frame that.',
      'The technical route is simple: a 1080x1920 sequence, the footage scaled up, and position keyframes to move the crop. In Resolve and Premiere there are also auto-reframe tools that track a face; they save time on simple pans and produce jitter on anything complicated, so check the result frame by frame.',
      'Respect the safe area. On most platforms, the right-hand column of buttons and the bottom caption area cover your content, so keep the important part in the middle 60% of the vertical frame and let the rest be background.',
      'Better still, shoot vertical for vertical. If you know a client needs reels and shorts, put the phone or a second camera vertically on set — a native vertical shot beats any crop, every time.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Vertical is a re-composition, not a crop. Frame one face, not two.', es: 'Lo vertical es recomponer, no recortar.', fr: 'Le vertical est une recomposition, pas un recadrage.', yo: 'Vertical kì í ṣe gígé; ìtúnṣe ni.' },
      { time: '03:30', seconds: 210, en: 'Keep the message in the middle 60%. Buttons eat the rest.', es: 'Mantén el mensaje en el 60% central.', fr: 'Gardez le message dans les 60 % du centre.', yo: 'Fi ìfiránṣẹ́ sí 60% àárín.' },
    ],
    quiz: [
      { prompt: 'What should you frame when converting to vertical?', options: ['The centre of the frame', 'The subject\u2019s face or the meaningful detail', 'The whole scene shrunk', 'The background'], correctIndex: 1, explanation: 'Re-compose around meaning.' },
      { prompt: 'Why keep content in the middle band?', options: ['It looks better', 'Platform buttons and captions cover the edges', 'It renders faster', 'It reduces file size'], correctIndex: 1, explanation: 'UI chrome eats the edges.' },
    ],
  },
  {
    id: 've-127', moduleId: 've-m7', minutes: 20,
    title: 'Level 4 · Subtitles That Are Actually Readable',
    summary: 'Burned-in captions versus SRT files, line length, timing and the honest case for captioning every video you deliver.',
    video: { id: 'gAE3IE2U5co', title: 'Subtitle Edit Tutorial - How to Burn in Subtitles to Video - Updated', channel: 'David Mbugua' },
    takeaways: [
      'Two lines maximum, around 42 characters per line, on screen for at least a second — or nobody can read it.',
      'Burned-in captions guarantee the words are seen; an SRT lets platforms translate and users switch them off. Deliver both.',
      'Sync matters more than style: a caption that arrives half a second late is worse than no caption.',
    ],
    body: [
      'Most social video is watched on mute, so captions are not accessibility decoration, they are the primary channel for your dialogue. Clients in Nigeria increasingly ask for them because their audience watches in public, on a bus, with the sound off.',
      'The rules that make captions readable: two lines at a time, about 42 characters per line, 12-20 characters per second of reading speed, and never split a phrase across a cut. Use a clean sans-serif with a solid or semi-opaque background band rather than a thin outline over busy footage.',
      'Two delivery formats: burned into the picture (works everywhere, cannot be turned off) and a separate SRT (small text file, auto-translates, needed for store compliance). Professional delivery is both, with the SRT generated from the same timing.',
      'Do not trust automatic transcription for client work without review. It handles clear speech well and mangles names, pidgin, accents and technical words — and the mangled word is always the one that matters. Read every line.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Two lines, about 42 characters each, at least a second on screen.', es: 'Dos líneas, 42 caracteres, al menos un segundo.', fr: 'Deux lignes, 42 caractères, au moins une seconde.', yo: 'Ìlà méjì, lẹ́tà 42, ó kéré tán ìṣẹ́jú àáyá kan.' },
      { time: '03:50', seconds: 230, en: 'Deliver burned-in captions and an SRT. Both, every time.', es: 'Entrega subtítulos incrustados y un SRT.', fr: 'Livrez des sous-titres incrustés et un SRT.', yo: 'Fi àwọn àkọlé tí a fi sínú àti SRT ránṣẹ́.' },
    ],
    quiz: [
      { prompt: 'How many characters per caption line?', options: ['About 42', 'About 100', 'About 12', 'Unlimited'], correctIndex: 0, explanation: 'Readability limit.' },
      { prompt: 'Why deliver both burned-in captions and an SRT?', options: ['Redundancy', 'One is guaranteed visible, the other is switchable and translatable', 'The store requires both', 'To double the price'], correctIndex: 1, explanation: 'Different jobs, both needed.' },
    ],
  },
  {
    id: 've-128', moduleId: 've-m8', minutes: 22,
    title: 'Level 4 · Pricing an Edit in Naira',
    summary: 'Day rates, per-video rates and the honest arithmetic of a freelance edit — including what "just a quick edit" actually costs.',
    video: { id: 'tJAruo-h6vA', title: 'How Much Should You Charge For Freelance Video Editing in 2025?', channel: 'Zak Ross' },
    takeaways: [
      'Price the deliverable and the number of revisions, not the hours — you will always underestimate the hours.',
      'Lagos reality: short social edits commonly ₦30,000-₦120,000; brand films and multi-format packages ₦250,000+ depending on scope.',
      'Charge 50% upfront, state revision rounds in writing, and price rush work at a premium, not as a favour.',
    ],
    body: [
      'The pricing question is really a scoping question. "Edit this footage" is not a job description; "one 60-second vertical cut, captions burned in, two revision rounds, delivered in four days" is a job you can quote and defend.',
      'Build your price from three numbers: the hours you honestly expect (then add 30%), the value to the client (what a video earns them), and the market rate in your city. Beginners underprice because they price the hours they enjoy and forget the admin, the uploads, the revisions and the invoices.',
      'A workable structure: a base price per finished minute by complexity, a fixed fee for each extra format (vertical, square, captions), an included revision count, and an hourly rate for anything beyond it. Put all of it in a one-page quote so the conversation is about scope, not about your worth.',
      'Take a 50% deposit before you start, and never hand over the master file before final payment. Both of those habits are normal in Nigerian production work; the freelancer who skips them funds the client\u2019s cash flow problems personally.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Price the deliverable and the revisions, not the hours.', es: 'Cotiza el entregable y las revisiones, no las horas.', fr: 'Facturez le livrable et les révisions, pas les heures.', yo: 'Gbé owó lé iṣẹ́ àti àtúnṣe, kì í ṣe wákàtí.' },
      { time: '04:30', seconds: 270, en: 'Fifty percent upfront. Master file after final payment.', es: 'Cincuenta por ciento por adelantado; archivo maestro al final.', fr: 'Cinquante pour cent d\u2019avance ; master après paiement final.', yo: 'Ìdá márùn-ún kọ́kọ́; fáìlì ìparí lẹ́yìn owó.' },
    ],
    quiz: [
      { prompt: 'What should a quote describe?', options: ['Your hourly rate only', 'The deliverable, formats, revisions and timeline', 'Your software', 'Your experience'], correctIndex: 1, explanation: 'Scope makes price defensible.' },
      { prompt: 'When do you hand over the master file?', options: ['Before payment', 'After final payment', 'With the first draft', 'Never'], correctIndex: 1, explanation: 'Protect the invoice.' },
    ],
  },
  {
    id: 've-129', moduleId: 've-m8', minutes: 20,
    title: 'Level 4 · Client Revisions Without the Churn',
    summary: 'Timestamped feedback, one consolidated round, and the sentence that stops the endless "just one more tweak" loop.',
    video: { id: '9SeBWmWw3Rw', title: 'How I Handle Client Revisions as a Video Editor', channel: 'Toni Leirvik Larsen' },
    takeaways: [
      'Ask for feedback in one message, with timecodes, never live on a call while you scrub.',
      'Batch the notes, estimate them, reply with a plan and a date before touching the timeline.',
      'Included rounds in the quote; anything after is new work, said kindly and immediately.',
    ],
    body: [
      'Revisions are where freelance editing becomes stressful, and almost always because the process was undefined. A client who sends forty WhatsApp voice notes over three days is not malicious; they are improvising because nobody gave them a structure.',
      'Give them one. Send a review link with timecode, ask for comments as a numbered list, and say when feedback closes. Then reply with "here is what I will change, here is what I suggest we keep and why, delivery Thursday" — one message that turns chaos into a plan.',
      'The pushback sentence worth memorising: "That is a change in the brief rather than a revision — I can do it, it is X days and Y naira, shall I add it?" Said early and without apology, it protects the project and usually the relationship.',
      'And keep a version history. Clients forget what they asked for; your ability to say "the version from Tuesday had that scene, here it is" makes you the reliable one in a market where reliability is rare.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'One message, numbered notes, timecodes. Never live on a call.', es: 'Un mensaje, notas numeradas, códigos de tiempo.', fr: 'Un seul message, notes numérotées, timecodes.', yo: 'Ìfiránṣẹ́ kan, àkọsílẹ́ ológun, àkókò.' },
      { time: '03:20', seconds: 200, en: 'That is a change of brief, not a revision. Quote it immediately.', es: 'Eso es un cambio de encargo, no una revisión.', fr: 'C\u2019est un changement de brief, pas une révision.', yo: 'Ìyẹn yí ìpinnu padà, kì í ṣe àtúnṣe.' },
    ],
    quiz: [
      { prompt: 'How should clients give feedback?', options: ['Live on a call', 'One numbered list with timecodes', 'Voice notes over days', 'By memory'], correctIndex: 1, explanation: 'Structure prevents churn.' },
      { prompt: 'What is a change of brief?', options: ['A typo fix', 'New scope beyond the agreed revisions', 'A colour tweak', 'A shorter cut'], correctIndex: 1, explanation: 'Quote new scope.' },
    ],
  },
  {
    id: 've-130', moduleId: 've-m8', minutes: 20,
    title: 'Level 4 · Portfolio and First Paying Clients',
    summary: 'Two spec edits, a one-page portfolio, and ten specific messages a week — the realistic path to paid editing work.',
    video: { id: 'KWSNOTWIOJI', title: 'How to Build a Great Portfolio as a Freelance Video Editor - Beginner\u2019s Guide', channel: 'Abhay PS Rajawat' },
    takeaways: [
      'Two finished edits you are proud of beat ten half-finished experiments.',
      'Reach the people who already buy video: churches, schools, fintech marketing, restaurants, event planners, agencies.',
      'Show before-and-after. Clients cannot judge an edit, but they instantly understand "this was the raw footage, this is the result".',
    ],
    body: [
      'A portfolio for an editor is not a showreel of other people\u2019s footage; it is proof you can take a mess and return something watchable. The most persuasive page shows the raw clip beside the finished cut, with one line about the decision you made.',
      'If you have no clients, make two spec edits: take free stock footage or film a friend\u2019s business, and cut it properly with sound, colour and captions. Label them honestly as spec work. Then send them to ten real businesses a week with a specific offer, not "I do video editing".',
      'The offer that gets replies names the outcome: "I edit 60-second vertical videos for restaurants — here is one I made for a buka in Yaba, I can do three a month for ₦X." Specificity plus a sample plus a price removes all the work from saying yes.',
      'Track every message and every reply. Twenty messages might produce two conversations and one job; that ratio is normal and it is why consistency matters more than talent in the first six months. Deliver that one job well and the referrals start — in this market, one happy restaurant owner introduces you to five others.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Show before and after. Clients cannot judge an edit, but they understand a transformation.', es: 'Muestra el antes y el después.', fr: 'Montrez l\u2019avant et l\u2019après.', yo: 'Fi ṣáájú àti lẹ́yìn hàn.' },
      { time: '04:10', seconds: 250, en: 'Ten specific messages a week, naming the outcome and the price.', es: 'Diez mensajes específicos por semana con resultado y precio.', fr: 'Dix messages précis par semaine, avec résultat et prix.', yo: 'Ìfiránṣẹ́ mẹ́wàá lọ́sẹ̀ pẹ̀lú èsì àti owó.' },
    ],
    quiz: [
      { prompt: 'What is the most persuasive portfolio item?', options: ['A long showreel', 'A before-and-after of a real edit', 'A list of software', 'Your certificate'], correctIndex: 1, explanation: 'Transformation is proof.' },
      { prompt: 'What makes an outreach message get replies?', options: ['A generic greeting', 'A specific outcome, a sample and a price', 'A long CV', 'A discount'], correctIndex: 1, explanation: 'Remove the work of saying yes.' },
    ],
  },
  {
    id: 've-901', moduleId: 've-m8', minutes: 60, studio: true,
    title: 'Capstone · A 60-Second Brand Film and Three Cutdowns',
    summary: 'One shoot, one story, one master edit — then a vertical cut, a square cut and a captioned version, delivered like a studio would.',
    takeaways: [
      'Deliver a package: 16:9 master, 9:16 and 1:1 cutdowns, captioned versions, plus a thumbnail still and an SRT.',
      'Every cutdown must work on its own, not as a cropped afterthought — re-frame and re-time for each ratio.',
      'The evidence is a folder: exports, spec sheet, licence log and the review link with the client\u2019s notes answered.',
    ],
    body: [
      'Film or assemble roughly five to ten minutes of material for a real small business — a buka, a tailor, a phone repair shop, a church media team. Interview the owner for two minutes, shoot b-roll of the work, and get one clear sentence about what they do and who for.',
      'Cut the 16:9 master to sixty seconds using the four beats: hook, effort, turn, action. Sound first — clean the dialogue, then add one music bed and two or three effects. Then colour-correct for consistency, and only then add a look.',
      'Build the cutdowns properly: re-frame vertical around faces and hands, re-time the music, keep captions inside the safe band. Export all versions with matching names, generate the SRT, and pull a still frame for the thumbnail.',
      'Submit the folder plus a one-page note: what you changed between versions and why, the licences for music and fonts, the export settings, and the client\u2019s feedback with what you did about it. That package is what turns "good editor" into "the person we hire again".',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Sixty seconds, four beats: hook, effort, turn, action.', es: 'Sesenta segundos, cuatro tiempos.', fr: 'Soixante secondes, quatre temps.', yo: 'Ìṣẹ́jú àáyá ọgọ́ta, ìpele mẹ́rin.' },
      { time: '25:00', seconds: 1500, en: 'Each cutdown must stand alone. Never a cropped afterthought.', es: 'Cada versión debe funcionar sola.', fr: 'Chaque version doit tenir seule.', yo: 'Ẹ̀dá kọ̀ọ̀kan gbọdọ̀ dúró lórí ara rẹ̀.' },
    ],
    quiz: [
      { prompt: 'What must the delivery include?', options: ['Just the master file', 'Master, cutdowns, captions, SRT, still and a spec sheet', 'Only the vertical', 'A link to the raw footage'], correctIndex: 1, explanation: 'A studio-grade package.' },
      { prompt: 'How should cutdowns be made?', options: ['Cropped from the master', 'Re-framed and re-timed for each ratio', 'Exported at lower quality', 'Made by the client'], correctIndex: 1, explanation: 'Each stands alone.' },
    ],
  },
];
