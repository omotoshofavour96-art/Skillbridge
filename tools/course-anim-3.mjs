// Animation — modules 7-8 and capstone (lessons 124-130, 901)
export const ANIM3 = [
  {
    id: 'ani-124', moduleId: 'an-m7', minutes: 22,
    title: 'Level 4 · Export Settings That Do Not Get Rejected',
    summary: 'H.264 for delivery, ProRes when the client will re-edit, alpha channels when they need an overlay. Choose by use, not by habit.',
    video: { id: 'y9YggdY92ik', title: 'How to Export Videos in After Effects 2026 \u2014 H.264, ProRes & Alpha Channels', channel: 'Guerrilla Filmmaking' },
    takeaways: [
      'H.264 MP4 at 10-20 Mbps is the safe delivery format for social and client review.',
      'ProRes 422 or 4444 when the client\u2019s editor will re-compress; never make them re-encode an MP4.',
      'Match frame rate and resolution to the platform spec, not to your comp habits.',
    ],
    body: [
      'The export decision is a question about what happens next. If it goes straight to Instagram, H.264 MP4 is right. If it goes into someone else\u2019s timeline, give them ProRes to avoid generational loss. If it needs transparency, ProRes 4444 or a PNG sequence — MP4 cannot carry alpha.',
      'Bitrate matters more than most settings. For 1080p social, 10-20 Mbps is plenty; pushing 60 Mbps just makes the file heavier for the same visible result after the platform re-compresses it anyway. For YouTube, go higher — they keep more of what you give them.',
      'Frame rate should match the platform and your intent: 24 or 25 fps for a filmic brand feel, 30 for social natively, 60 only for slow-motion or motion graphics that benefit from smoothness. Mismatched frame rates are the cause of stutter that people blame on your animation.',
      'Keep a delivery note in every handover: resolution, frame rate, codec, duration, and whether the audio is included. Five lines that stop ten messages.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Choose the codec by what happens next, not by habit.', es: 'Elige el códec según lo que pasa después.', fr: 'Choisissez le codec selon la suite, pas par habitude.', yo: 'Yan codec ní ìbámu pẹ̀lú ohun tí yóò ṣẹlẹ̀.' },
      { time: '05:20', seconds: 320, en: 'MP4 cannot carry transparency. ProRes 4444 or a PNG sequence can.', es: 'MP4 no lleva transparencia; ProRes 4444 sí.', fr: 'Le MP4 n\u2019a pas de transparence ; ProRes 4444 oui.', yo: 'MP4 kò gbé transparency; ProRes 4444 lè gbé e.' },
    ],
    quiz: [
      { prompt: 'Which format for a client who will re-edit your piece?', options: ['H.264 MP4', 'ProRes 422/4444', 'GIF', 'WebM'], correctIndex: 1, explanation: 'Avoid recompression loss.' },
      { prompt: 'What causes stutter people blame on your animation?', options: ['Wrong bitrate', 'Mismatched frame rate between comp and platform', 'Wrong font', 'Too much grain'], correctIndex: 1, explanation: 'Frame rate mismatch.' },
    ],
  },
  {
    id: 'ani-125', moduleId: 'an-m7', minutes: 20,
    title: 'Level 4 · One Animation, Five Files',
    summary: 'The same piece as MP4, GIF, Lottie, SVG and PNG sequence — what each is for, and the compromises you accept for each.',
    video: { id: '9VO53N29XLc', title: 'One animation, five kinds of file: SVG, Lottie, MP4, GIF, PNG \u00b7 SVGcinema', channel: 'SVGcinema' },
    takeaways: [
      'Deliver in the format the destination needs; offering "just an MP4" loses web and app work.',
      'GIF is a last resort: big files, 256 colours. Use WebM or Lottie where the platform allows.',
      'Keep the master project clean so a second format is a twenty-minute job, not a rebuild.',
    ],
    body: [
      'A single piece of motion often needs to live in five places: a social post (MP4), a website hero (WebM or Lottie), an app loader (Lottie), a presentation (GIF or MP4) and a print-adjacent still (PNG). Knowing which is which is what lets you quote for the whole job.',
      'GIF survives because it works everywhere, but it is heavy and dithered. A three-second GIF can easily be 5 MB while the same animation as Lottie is 40 KB. Push clients toward the lighter format and explain the benefit in data cost — that argument lands in Nigeria.',
      'WebM with alpha is excellent for web overlays where Lottie is not suitable. SVG with CSS animation works for very simple loops and is free to host. MP4 remains king for anything with real footage or complex effects.',
      'Because formats impose compromises, design with the smallest target in mind: avoid heavy blurs, keep colours flat, prefer vector shapes. If it works as Lottie, it will work everywhere else.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'The format is decided by where it will play, not by what you like exporting.', es: 'El formato lo decide dónde se reproduce.', fr: 'Le format dépend de l\u2019endroit de diffusion.', yo: 'Ibi tí a ó ti wo ni yóò pinnu fọ́ọ̀mùù náà.' },
      { time: '03:30', seconds: 210, en: 'GIF is five megabytes. The same Lottie is forty kilobytes.', es: 'Un GIF pesa cinco megas; el mismo Lottie, cuarenta kilos.', fr: 'Un GIF pèse cinq mégaoctets ; le même Lottie, quarante kilo-octets.', yo: 'GIF tó 5 MB; Lottie kan náà tó 40 KB.' },
    ],
    quiz: [
      { prompt: 'Which is the lightest option for an app loading animation?', options: ['GIF', 'Lottie JSON', 'MP4', 'PNG sequence'], correctIndex: 1, explanation: 'Vector description, tiny file.' },
      { prompt: 'Why design for the smallest target first?', options: ['It is faster to draw', 'If it survives the tightest constraints it works everywhere else', 'It looks better', 'It needs no audio'], correctIndex: 1, explanation: 'Constraints protect portability.' },
    ],
  },
  {
    id: 'ani-126', moduleId: 'an-m7', minutes: 18,
    title: 'Level 4 · Aspect Ratios and the Delivery Spec Sheet',
    summary: '16:9, 9:16, 1:1 and 4:5 — what each platform wants, how to reframe without ruining the composition, and the spec sheet you should send every client.',
    video: { id: 'ixEXoHnPEOI', title: 'The Ultimate Beginner\'s Guide to Aspect Ratio', channel: 'Videomaker' },
    takeaways: [
      'Design the hero at the hardest ratio (usually 9:16) and let the wider versions breathe, not the reverse.',
      'Never crop a 16:9 composition into 9:16 by squeezing — reframe, move elements, or design separate safe areas.',
      'Send a spec sheet with each delivery: sizes, ratios, durations, safe margins and file names.',
    ],
    body: [
      'Vertical is the default for social now, and it is unforgiving: platform chrome eats the top and bottom, so your key element must sit inside a central safe area. A composition designed at 16:9 and cropped will lose the thing it was built around.',
      'The professional answer is a reframing plan: one master scene with elements placed so they can be repositioned per ratio. Cameras, nulls and precomps make this cheap; flattening everything into one 1920x1080 comp makes it expensive.',
      'Build the spec sheet once and reuse it. It should list each deliverable, its dimensions, frame rate, duration, codec, whether captions are burned in, and the naming convention. Clients forward it to their developer or media buyer, and it makes you look like a studio.',
      'For a Nigerian client running adverts, add the practical sizes: 1080x1920 for status and reels, 1080x1080 for feed, 1200x628 for link ads. Small, unglamorous specifics that win repeat work.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Design the hero vertical, then adapt outward. Cropping a wide frame kills it.', es: 'Diseña en vertical y adapta hacia fuera.', fr: 'Concevez d\u2019abord en vertical, puis adaptez.', yo: 'Kọ́kọ́ ṣe àwòrán òṣùṣù, kí o tó yí i padà.' },
      { time: '04:00', seconds: 240, en: 'Safe margins: keep the message inside the middle, away from platform chrome.', es: 'Márgenes seguros: el mensaje en el centro.', fr: 'Marges de sécurité : le message au centre.', yo: 'Fi ìfiránṣẹ́ sí àárín ojú.' },
    ],
    quiz: [
      { prompt: 'Why design the hero in vertical first?', options: ['It is easier', 'It is the hardest ratio; wider versions can breathe', 'Platforms require it', 'It renders faster'], correctIndex: 1, explanation: 'The tightest constraint leads.' },
      { prompt: 'What belongs on a delivery spec sheet?', options: ['Your rate', 'Dimensions, frame rate, duration, codec, naming', 'Your portfolio link', 'The client brief'], correctIndex: 1, explanation: 'Technical handover facts.' },
    ],
  },
  {
    id: 'ani-127', moduleId: 'an-m8', minutes: 24,
    title: 'Level 4 · Pricing Motion Work',
    summary: 'How to quote: by the deliverable, by the day, or by value — with real naira ranges and the words that protect you from scope creep.',
    video: { id: 'aWiSax2TYVc', title: 'Genius Pricing Advice for Motion Designers', channel: 'Motion Hatch' },
    takeaways: [
      'Quote per deliverable with a fixed number of revisions, not an hourly rate you will regret.',
      'In Lagos, a simple 15-second social animation commonly sits around \u20a650,000-\u20a6150,000; a brand ident with sound and multiple formats, \u20a6150,000-\u20a6400,000+.',
      'Put the revision count, the format count and the payment schedule (50% upfront) in writing before you open the software.',
    ],
    body: [
      'Pricing is a communication problem before it is a maths problem. Clients do not know what an animation costs; they know what a budget is. So present three options — basic, standard, premium — with clear differences in length, formats and revisions. The middle one is chosen most often, which is why you design the options.',
      'Never price by the hour as a beginner. You will be slow, feel guilty, and undercharge. Price the deliverable: what it takes to make something a client can publish, including the calls, the revisions and the exports.',
      'Always take a deposit. Fifty percent before work starts is normal and protects you from the client who disappears. State the payment schedule in the same message as the quote, along with what happens when scope grows.',
      'Keep an honest record of your hours for the first ten jobs. Not to bill by them, but to learn your real speed — that is how you stop quoting \u20a640,000 for something that takes three days.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Quote the deliverable, not the hour. You are slow now and you will punish yourself.', es: 'Cotiza el entregable, no la hora.', fr: 'Facturez le livrable, pas l\u2019heure.', yo: 'Gbé owó lé iṣẹ́ tí a ó fúnni, kì í ṣe wákàtí.' },
      { time: '05:00', seconds: 300, en: 'Fifty percent upfront. State it in the same message as the quote.', es: 'Cincuenta por ciento por adelantado, en el mismo mensaje.', fr: 'Cinquante pour cent d\u2019avance, dans le même message.', yo: 'Ìdá márùn-ún kọ́kọ́, kí o sì kọ ọ́ sínú ìfiránṣẹ́ kan náà.' },
    ],
    quiz: [
      { prompt: 'How should a beginner price motion work?', options: ['By the hour', 'Per deliverable with a fixed revision count', 'Free until famous', 'Whatever the client offers'], correctIndex: 1, explanation: 'Deliverable pricing protects you.' },
      { prompt: 'What protects against a disappearing client?', options: ['A portfolio', 'A 50% deposit stated in the quote', 'A longer reel', 'Free first draft'], correctIndex: 1, explanation: 'Deposit before work.' },
    ],
  },
  {
    id: 'ani-128', moduleId: 'an-m8', minutes: 22,
    title: 'Level 4 · Client Revisions Without Losing Your Mind',
    summary: 'How to take feedback, bucket it, and answer it with one consolidated round instead of forty WhatsApp messages.',
    video: { id: 'uSma86sakPw', title: 'How to handle client revisions', channel: 'The Futur' },
    takeaways: [
      'Collect all feedback into one written list before you open the project — never fix comments one at a time.',
      'Reply with what you will change, what you will not, and why, in plain language. Silence is interpreted as agreement.',
      'Revisions inside the agreed count are free; new ideas are a new quote, said kindly and immediately.',
    ],
    body: [
      'Most revision pain comes from unbounded loops rather than difficult clients. Three rounds of "small changes" can equal a second job. Boundaries set at the start — two rounds included, then hourly — are not rude; they are professional.',
      'The technique that works: ask for feedback in one message, numbered, referring to timestamps. Then consolidate into a list, estimate each change, and respond with a plan and a date. Clients respond well to being organised for them.',
      'When a note is wrong, say why with evidence. "That logo size is the brand minimum; going smaller breaks their guidelines" ends the conversation faster than complying and letting the client discover it in review.',
      'And close the loop: send a final delivery message with all files, the spec sheet, and a line saying the project is complete as agreed. That message is what a future dispute or a future invoice rests on.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Collect every note first. Fixing them one by one is how a week disappears.', es: 'Junta todas las notas primero.', fr: 'Rassemblez toutes les notes d\u2019abord.', yo: 'Kó gbogbo àkíyèsí jọ kí o tó bẹ̀rẹ̀.' },
      { time: '04:40', seconds: 280, en: 'Say what you will not change, and why. Silence reads as agreement.', es: 'Di lo que no cambiarás y por qué.', fr: 'Dites ce que vous ne changerez pas, et pourquoi.', yo: 'Sọ ohun tí ìwọ kò ní yí padà, àti ìdí.' },
    ],
    quiz: [
      { prompt: 'How should you handle a batch of client notes?', options: ['Fix each as it arrives', 'Consolidate them all, then respond with a plan', 'Ignore the small ones', 'Redo the whole piece'], correctIndex: 1, explanation: 'One consolidated round.' },
      { prompt: 'How do you protect against unbounded revisions?', options: ['Work faster', 'Agree a revision count in the quote', 'Never send drafts', 'Charge nothing'], correctIndex: 1, explanation: 'Boundaries set upfront.' },
    ],
  },
  {
    id: 'ani-129', moduleId: 'an-m8', minutes: 24,
    title: 'Level 4 · The Showreel That Gets You Hired',
    summary: 'Forty-five seconds, best work first, no long logo intros. What studios actually watch for, and how to build the reel from job one.',
    video: { id: 'yedsKSMD_k8', title: '20 Tips For An Amazing Showreel | Motion Graphics & Animation', channel: 'Ben Marriott' },
    takeaways: [
      'Front-load your strongest five seconds; most reviewers decide in ten.',
      'Cut ruthlessly to 30-60 seconds and keep only work you would defend in an interview.',
      'Add a contact card and a version with no music for silent review; keep the file under 100 MB.',
    ],
    body: [
      'A reel is an argument that you can be trusted with a client\u2019s brand in fifteen seconds of attention. That means your best three pieces, cut tight, in the first twenty seconds — not a chronological journey through your learning.',
      'Do not include student work you cannot explain. If a reviewer asks "was that a plugin preset?" and the honest answer is yes, cut it. Interviews are built from your reel, and every frame is a question you will have to answer.',
      'Practical craft: cut to a track you have a licence for, mix a version with no music (many hiring managers watch muted), keep the export under 100 MB, and put your name, role, email and link on the last card for three seconds.',
      'If you have only two good pieces, your reel is two pieces. Better a 22-second reel of real work than 90 seconds padded with exercises — the padding is what reviewers remember.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Best five seconds first. Reviewers decide in ten.', es: 'Lo mejor en los primeros cinco segundos.', fr: 'Le meilleur d\u2019abord : la décision se prend en dix secondes.', yo: 'Èyí tí ó dára jù ló kọ́kọ́.' },
      { time: '05:10', seconds: 310, en: 'Two good pieces make a two-piece reel. Padding is what they remember.', es: 'Dos buenas piezas hacen un reel de dos piezas.', fr: 'Deux bonnes pièces font un reel de deux pièces.', yo: 'Àwọn ìṣẹ́ méjì tí ó dára ni reel méjì.' },
    ],
    quiz: [
      { prompt: 'What belongs in the first five seconds of a reel?', options: ['Your logo animation', 'Your strongest work', 'A thank-you card', 'A timeline of your career'], correctIndex: 1, explanation: 'Front-load quality.' },
      { prompt: 'Why export a version with no music?', options: ['Smaller file', 'Many reviewers watch muted', 'Music is unlicensed', 'For radio'], correctIndex: 1, explanation: 'Silent review is common.' },
    ],
  },
  {
    id: 'ani-130', moduleId: 'an-m8', minutes: 22,
    title: 'Level 4 · Getting the First Motion Job',
    summary: 'The realistic path: two spec pieces, ten targeted messages a week, and the interview conversation that is really about reliability.',
    video: { id: 'KPqJWfweam0', title: 'Getting Your First Motion Design Job: It\u2019s Not About Your Style | LIFE UPDATE', channel: 'Michael Ponch' },
    takeaways: [
      'Hireability is reliability plus taste: reply fast, deliver on the date, take notes well.',
      'Reach out to the people who already buy animation — agencies, fintech marketing teams, church and event media, EdTech.',
      'Do two unpaid spec pieces maximum, then charge. A portfolio of client work compounds; free work does not.',
    ],
    body: [
      'Nobody hires a motion designer for a reel alone. They hire someone who will not disappear in the middle of a launch. So your pitch should be as much about process as portfolio: how you take a brief, how fast you revise, how you deliver files.',
      'The realistic market in Lagos: agencies subcontract, fintech and betting brands run constant campaigns, EdTech needs explainers, and events need title sequences. Ten specific messages to people who hire, with one relevant piece attached, will outperform a thousand views on a post.',
      'Prepare for the interview questions you will actually get: how do you handle a client who changes the brief, how do you estimate time, what do you do when a render fails the night before delivery. Have real answers with examples — that is the whole interview.',
      'Do not overstate. Say what you made, with what tools, over what time. The honest junior with two finished pieces beats the candidate claiming five years of work nobody can verify — and in a small market, verification takes one phone call.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'They are not hiring your style. They are hiring your reliability.', es: 'No contratan tu estilo; contratan tu fiabilidad.', fr: 'On n\u2019embauche pas votre style, mais votre fiabilité.', yo: 'Wọn kì í gbà ọ́ fún ara rẹ, wọ́n ń gbà fún ìgbẹ́kẹ̀lé.' },
      { time: '04:50', seconds: 290, en: 'Ten targeted messages beat a thousand views. Attach one relevant piece.', es: 'Diez mensajes dirigidos valen más que mil vistas.', fr: 'Dix messages ciblés valent mieux que mille vues.', yo: 'Ìfiránṣẹ́ mẹ́wàá tí ó tọ́ dára ju ẹgbẹ̀rún wò lọ.' },
    ],
    quiz: [
      { prompt: 'What do employers actually hire for?', options: ['Style alone', 'Reliability plus taste', 'Follower count', 'Software licences'], correctIndex: 1, explanation: 'Process matters as much as look.' },
      { prompt: 'How many unpaid spec pieces is a sensible limit?', options: ['Unlimited', 'Two, then charge', 'Ten', 'Never any'], correctIndex: 1, explanation: 'Client work compounds; free work does not.' },
    ],
  },
  {
    id: 'ani-901', moduleId: 'an-m8', minutes: 60, studio: true,
    title: 'Capstone · A 30-Second Explainer That Ships',
    summary: 'The final piece: pick a real product, script it, storyboard it, animate it, sound it, deliver it in three formats with a spec sheet.',
    takeaways: [
      'One clear promise, three beats, a call to action — and the whole thing readable with the sound off.',
      'Deliver three formats (16:9, 9:16, 1:1) plus a still, from one master project, with a spec sheet.',
      'Watch five strangers view it muted. Whatever they cannot explain back to you is the part to fix.',
    ],
    body: [
      'Choose a real local product or service — a savings app, a laundry service, a data reseller. Write the one sentence the viewer must understand, then three beats: the problem, the product doing the thing, the result. That is your script.',
      'Storyboard six panels with timings. Get written approval if the "client" is a friend\u2019s business — treat it as a job, because the write-up is what you will show. Then build the master scene with elements placed so it can be reframed for the other two ratios.',
      'Animate to your easing system, add three sound layers at the key moments, put on light grain, and export all three formats. Bundle them with the project file, a thumbnail still, and a spec sheet listing sizes, codecs and durations.',
      'Finish with the honest test: show it muted to five people who are not designers and ask what the business does. If three of five get it, you have a portfolio piece. If not, cut a beat and try again — that is the real skill being graded.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'One promise, three beats, one call to action. Thirty seconds.', es: 'Una promesa, tres tiempos, una llamada a la acción.', fr: 'Une promesse, trois temps, un appel à l\u2019action.', yo: 'Ìlérí kan, ìpele mẹ́ta, ìpè kan sí ìṣe.' },
      { time: '25:00', seconds: 1500, en: 'Show it muted to five strangers. What they cannot explain is the fix.', es: 'Muéstralo sin sonido a cinco desconocidos.', fr: 'Montrez-le sans son à cinq inconnus.', yo: 'Fi hàn láìsí ohùn fún ènìyàn márùn-ún.' },
    ],
    quiz: [
      { prompt: 'What is the capstone structure?', options: ['Ten scenes and a voiceover', 'One promise, three beats, one call to action', 'A music video', 'A 3D character film'], correctIndex: 1, explanation: 'Clarity in thirty seconds.' },
      { prompt: 'What is the final test of the piece?', options: ['Rendering cleanly', 'Five non-designers explaining it back after watching muted', 'Getting 1,000 likes', 'Passing a colour check'], correctIndex: 1, explanation: 'Comprehension is the grade.' },
    ],
  },
];
