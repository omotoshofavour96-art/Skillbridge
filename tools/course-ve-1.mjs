// Video Editing & Post-Production — modules 1-3 (lessons 101-112)
export const VE1 = [
  {
    id: 've-101', moduleId: 've-m1', minutes: 22,
    title: 'Level 1 · The Edit, Start to Finish',
    summary: 'What actually happens between footage and a finished video: ingest, assembly, rough cut, fine cut, sound, colour, export — and where the time really goes.',
    video: { id: 'y7Ci_H9bYEk', title: 'Beginners Guide to Video Editing (Start to Finish)', channel: 'Think Media' },
    takeaways: [
      'Every edit follows the same six stages; skipping assembly is why beginners spend hours shuffling clips.',
      'The first cut decides whether the video works. Polishing a bad cut produces a beautiful video nobody finishes.',
      'Save versions at every stage — assembly, rough, fine, final. You will need one of them again.',
    ],
    body: [
      'Editing is mostly decision-making, not software operation. Ingest and organise, assemble the takes in order, cut a rough version, refine timing and continuity, then treat sound and colour, then export. Each stage has a different question: does this clip belong, is this the best take, is this too long, does it sound right.',
      'The time split surprises people. Professionals spend most of their hours on the rough cut and audio, not on effects. A 60-second social video takes two to five hours of real work; a five-minute YouTube edit takes a day or more. Quote accordingly, even when you are new.',
      'Version hygiene is what makes you reliable under pressure. Save numbered versions and never work inside yesterday\u2019s file: the client will ask for the version they saw three drafts ago, and the editor who can produce it keeps the account.',
      'Learn one tool properly before learning three. CapCut for quick vertical edits, DaVinci Resolve for anything with real colour and audio work — both free — plus a word processor for your notes and invoices.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Assembly, rough cut, fine cut, sound, colour, export. Six stages, always.', es: 'Montaje, corte bruto, corte fino, sonido, color, exportación.', fr: 'Montage, coupe brute, coupe fine, son, couleur, export.', yo: 'Ìgbékalẹ̀, gígé àkọ́kọ́, gígé ìparí, ohùn, àwọ̀, ìgbéjáde.' },
      { time: '04:30', seconds: 270, en: 'Most of the hours go into the rough cut and the audio, not the effects.', es: 'La mayor parte del tiempo va al corte y al audio, no a los efectos.', fr: 'L\u2019essentiel du temps va au montage et au son, pas aux effets.', yo: 'Ọ̀pọ̀ àkókò lọ sí gígé àti ohùn, kì í ṣe àwọn effect.' },
    ],
    quiz: [
      { prompt: 'What decides whether a video works?', options: ['The export settings', 'The first cut', 'The colour grade', 'The thumbnail'], correctIndex: 1, explanation: 'All polish serves the cut.' },
      { prompt: 'Why number your project versions?', options: ['To save disk space', 'Clients refer back to earlier drafts', 'The software requires it', 'To speed rendering'], correctIndex: 1, explanation: 'Access to old drafts keeps accounts.' },
    ],
  },
  {
    id: 've-102', moduleId: 've-m1', minutes: 24,
    title: 'Level 1 · Choosing the Editor You Will Actually Learn',
    summary: 'Premiere, Resolve, Final Cut, CapCut: what each is for, what jobs ask for, and the free path for a laptop that struggles.',
    video: { id: 'MJ62_6KpYxU', title: 'The Best Video Editor: Premiere vs Final Cut vs Resolve', channel: 'Tyler Stalman' },
    takeaways: [
      'Resolve is free and professional; Premiere is the agency default; CapCut wins for fast vertical work on a weak laptop.',
      'Pick by the work you want: agencies and brands expect Premiere or Resolve; social-only clients do not care.',
      'Learning a second editor takes weeks once you know one — the concepts transfer, the menus do not.',
    ],
    body: [
      'The editor you choose is a career decision more than a technical one. Premiere Pro is what most agencies and production houses are set up for, so it appears in job adverts. DaVinci Resolve is free, excellent at colour and audio, and quietly used everywhere. Final Cut is Mac-only and fast. CapCut is a phone editor that became the standard for short-form.',
      'For someone starting in Lagos with a mid-range laptop, the honest path is Resolve: free, no watermark, GPU-friendly if you use proxy files, and it teaches proper editing, colour and audio in one place. Add CapCut for fast vertical jobs where speed matters more than finesse.',
      'Whatever you pick, buy nothing in the first month. Free versions of Resolve and CapCut cover all the work in this course. Upgrade only when a paying client requires a specific feature, and put that cost in your quote.',
      'Be specific when you sell yourself: "Resolve, colour and dialogue editing, 12 brand videos" beats a list of six applications. Clients hire specialists and trust specificity.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Resolve is free and professional. Premiere is what agencies already own.', es: 'Resolve es gratis y profesional; Premiere es lo que usan las agencias.', fr: 'Resolve est gratuit et pro ; Premiere est ce que les agences ont.', yo: 'Resolve jẹ́ ọ̀fẹ́, ó sì dára. Premiere ni àwọn agency ń lò.' },
      { time: '05:10', seconds: 310, en: 'Buy nothing in your first month. The free versions cover all of this course.', es: 'No compres nada el primer mes.', fr: 'N\u2019achetez rien le premier mois.', yo: 'Ma ṣe ra nǹkan ní oṣù kìíní.' },
    ],
    quiz: [
      { prompt: 'Which editor is free and strong on colour and audio?', options: ['Premiere Pro', 'DaVinci Resolve', 'Final Cut Pro', 'Avid'], correctIndex: 1, explanation: 'Resolve is free and deep.' },
      { prompt: 'Why does Premiere matter for employment?', options: ['It renders fastest', 'Agencies and job adverts already use it', 'It is free', 'It is Mac-only'], correctIndex: 1, explanation: 'Industry defaults decide hiring.' },
    ],
  },
  {
    id: 've-103', moduleId: 've-m1', minutes: 20,
    title: 'Level 1 · Folder Structure and Project Hygiene',
    summary: 'The five-folder system that saves you on every job, the media-offline problem, and why naming files properly is a professional skill.',
    video: { id: 'Dj51kSjMe74', title: 'How to Organize Your Video Assets | Folder Structure for Video Editors', channel: 'Alexander Behne' },
    takeaways: [
      'One project folder per job with the same five subfolders every time: footage, audio, graphics, exports, project files.',
      'Never import from Downloads or a phone\u2019s temporary folder — that is how a project goes offline mid-edit.',
      'Rename on ingest with the date and a short descriptor; "VID_20261130_1.mp4" tells you nothing in three weeks.',
    ],
    body: [
      'Every editor who has lost a day to "media offline" learns this the hard way: the project file does not contain your video, it only points at it. Move the file, rename the card folder, or unplug the drive, and the edit breaks.',
      'The fix is a template: a job folder, and inside it the same five folders — 01_footage, 02_audio, 03_graphics, 04_exports, 05_project. Copy everything into it before you open the software, and set the project to that location. Then back it up to a second drive or cloud folder before you cut the first clip.',
      'Naming pays compound interest. Date first (2026-11-30), then subject, then version: 2026-11-30_brandfilm_take04.mp4. Everything sorts correctly, everything is findable, and the client never receives "final_final_v2".',
      'For deliveries, keep a clean archive: project file with collected media, the final exports, the brief, the invoices, and a text file with the licences for music and fonts. Six months later that archive is what lets you re-cut a video in an hour instead of reshoots.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Media offline means you moved a file. The project only points at it.', es: 'Media offline significa que moviste un archivo.', fr: 'Média hors ligne : vous avez déplacé un fichier.', yo: 'Media offline túmọ̀ sí pé o gbé fáìlì kan.' },
      { time: '03:40', seconds: 220, en: 'Date first, then subject, then version. Everything sorts itself.', es: 'Fecha, tema y versión: todo se ordena solo.', fr: 'Date, sujet, version : tout se trie seul.', yo: 'Ọjọ́ kọ́kọ́, kí ó tó kókó, kí ó tó ẹ̀dá.' },
    ],
    quiz: [
      { prompt: 'Why does "media offline" happen?', options: ['The software updated', 'The source file moved, renamed or is on a disconnected drive', 'The export failed', 'The codec is wrong'], correctIndex: 1, explanation: 'Projects reference files.' },
      { prompt: 'What is the professional naming order?', options: ['version_subject_date', 'date_subject_version', 'subject_version_date', 'random'], correctIndex: 1, explanation: 'Date first sorts correctly.' },
    ],
  },
  {
    id: 've-104', moduleId: 've-m1', minutes: 22,
    title: 'Level 1 · Codecs, Compression and Proxy Files',
    summary: 'Why your timeline stutters, what H.264 and ProRes actually are, and how proxies let a modest laptop edit 4K footage.',
    video: { id: 'GcwpeBRhyN8', title: 'Video Codecs: H264 vs ProRes | What Should You Use?', channel: 'Olufemii' },
    takeaways: [
      'H.264 is small and heavily compressed — great for delivery, painful to edit. ProRes is big, light on the CPU, made for editing.',
      'Proxies fix stutter: create small copies, edit with them, render with the originals.',
      'Never re-export an already-exported MP4 when you can go back to the original footage.',
    ],
    body: [
      'A codec is how video is squeezed into a file. H.264 and H.265 (what phones shoot) compress heavily, so each frame needs real work to decode — which is why eight 4K clips on a timeline can freeze a decent laptop. ProRes and DNxHR compress lightly, are big, and play smoothly.',
      'The practical rule: edit with light codecs, deliver with heavy ones. If your camera only gives you H.264 — almost every phone and consumer camera — generate proxies. Resolve and Premiere both do this in one menu; you cut with the small files and the software swaps to the full-quality originals on export without you thinking about it.',
      'Storage maths matters. Ten minutes of 4K ProRes is roughly 30-90 GB depending on flavour; the same footage as H.264 might be 4 GB. Budget drives: one working drive, one backup, and delete proxies after delivery.',
      'Frame rate and resolution come from the shoot, not the edit. Decide at capture — 24/25 fps for cinematic work, 30 or 60 for social — because converting frame rates afterwards costs quality and time.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Edit with light codecs, deliver with heavy ones. That is the rule.', es: 'Edita con códecs ligeros y entrega con pesados.', fr: 'Montez avec des codecs légers, livrez avec des lourds.', yo: 'Ṣiṣẹ́ pẹ̀lú codec fẹ́ẹ́rẹ́, fi èyí tí ó wúwo ránṣẹ́.' },
      { time: '04:20', seconds: 260, en: 'Proxies let a small laptop edit 4K. Create them, forget them, export full quality.', es: 'Los proxies permiten editar 4K en un portátil modesto.', fr: 'Les proxies permettent de monter du 4K sur un petit portable.', yo: 'Proxy ń jẹ́ kí laptop kékeré lè ṣiṣẹ́ 4K.' },
    ],
    quiz: [
      { prompt: 'Which codec is made for editing?', options: ['H.264', 'ProRes', 'H.265', 'MP3'], correctIndex: 1, explanation: 'ProRes is light on the CPU.' },
      { prompt: 'What do proxies do?', options: ['Reduce export size', 'Let you edit smooth small copies while keeping full quality', 'Add effects', 'Fix audio'], correctIndex: 1, explanation: 'Small files for the timeline.' },
    ],
  },
  {
    id: 've-105', moduleId: 've-m2', minutes: 20,
    title: 'Level 2 · Ingest, Bins and the Media Pool',
    summary: 'Getting footage in without losing it: card transfer, bins that mirror your folder logic, and marking clips before you cut.',
    video: { id: 'ExPEFtwzmWA', title: 'How to Import and Organize Your Media (DaVinci Resolve Tutorial)', channel: 'DJ Video Lab' },
    takeaways: [
      'Copy, verify, then eject — never edit straight from the camera card.',
      'Create bins for the story, not for the file type: interviews, b-roll, product, graphics.',
      'Mark in and out points and flag the best takes while reviewing; it halves the time in the timeline.',
    ],
    body: [
      'Ingest is the cheapest place to be careful. Copy the card to your job folder, spot-check two or three files for corruption, then eject. A card that dies mid-edit takes the only copy of the shoot with it, and reshoots cost more than any software licence.',
      'Bins are mental shortcuts. A folder per subject (Ade-interview, market-broll, product-closeups) lets you grab the right clip in seconds; a folder per file type just reproduces what the camera did. Use the media pool like a library catalogue, not a dumping ground.',
      'Reviewing footage is a skill worth scheduling. Watch everything once, flag the good takes, mark in/out for usable moments, and note one line about what each clip is. When you assemble, you are choosing rather than hunting.',
      'Keep a document next to the timeline with the client\u2019s must-haves: their product in the first five seconds, the logo before the end, the phone number on screen for four seconds. Editors who deliver the brief on time get hired twice.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Copy, verify, eject. Never edit from the camera card.', es: 'Copia, verifica, expulsa. Nunca edites desde la tarjeta.', fr: 'Copiez, vérifiez, éjectez. Ne montez jamais depuis la carte.', yo: 'Ṣàdàkọ, ṣàyẹ̀wò, yọ kúrò. Má ṣe ṣiṣẹ́ láti káàdì.' },
      { time: '03:20', seconds: 200, en: 'Name bins for the story: interviews, b-roll, product — not by file type.', es: 'Nombra las carpetas por la historia, no por el tipo de archivo.', fr: 'Nommez les bacs par l\u2019histoire, pas par type de fichier.', yo: 'Sọ orúkọ bin nípa ìtàn, kì í ṣe irú fáìlì.' },
    ],
    quiz: [
      { prompt: 'Why never edit directly from the card?', options: ['It is slower', 'Cards can fail or be corrupted mid-edit, losing the only copy', 'The software cannot read cards', 'It changes the frame rate'], correctIndex: 1, explanation: 'Protect the master.' },
      { prompt: 'How should bins be organised?', options: ['By file type', 'By story function: interviews, b-roll, product', 'Alphabetically by camera', 'By file size'], correctIndex: 1, explanation: 'Organise for editing decisions.' },
    ],
  },
  {
    id: 've-106', moduleId: 've-m2', minutes: 22,
    title: 'Level 2 · The Rough Cut and the Art of Losing Things',
    summary: 'An assembly is not a draft of the edit, it is the material. The rough cut is where you decide what the video actually is.',
    video: { id: 'PH5I8Y7RXi8', title: 'The Rough Cut - Video Editing Essentials', channel: 'Film Editing Pro' },
    takeaways: [
      'Assemble everything usable in order first, with no polish. Then cut it down ruthlessly.',
      'The rough cut usually loses 30-50% of the assembly; the video improves as it gets shorter.',
      'Show the rough cut to the client before you polish anything — structure feedback is cheap, polish feedback is not.',
    ],
    body: [
      'Assembly is mechanical: best take of each shot, in script or story order, no transitions, no music, no colour. It might be twice as long as the finished piece and feel awful. That is normal and correct.',
      'The rough cut is where craft starts. Watch it once without stopping, note where you got bored, and cut those parts. Then watch again and look for gaps in logic. Then cut every beginning and ending that is you warming up — most clips are 20% too long at both ends.',
      'Show this version to the client, deliberately ugly. Clients respond to story rather than to smooth edges, and asking "is this the right story?" at this stage saves you rebuilding a polished piece on the wrong skeleton.',
      'Keep the assembly in a separate sequence. Editors who delete material permanently end up asking the client for more footage, which is the fastest way to look inexperienced.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Assemble everything usable first. Then cut half of it away.', es: 'Monta todo lo usable primero; luego corta la mitad.', fr: 'Assemblez tout ce qui est utilisable, puis coupez la moitié.', yo: 'Kó gbogbo ohun tí ó ṣeé lò jọ, kí o sì gé ìdajì rẹ̀.' },
      { time: '04:00', seconds: 240, en: 'Show the ugly rough cut. Structure feedback is cheap.', es: 'Muestra el corte bruto feo: la estructura es lo que importa.', fr: 'Montrez le montage brut. La structure d\u2019abord.', yo: 'Fi gígé àkọ́kọ́ tí kò dára hàn.' },
    ],
    quiz: [
      { prompt: 'What is an assembly?', options: ['The polished edit', 'All usable material in order, with no polish', 'The export', 'A client preview cut'], correctIndex: 1, explanation: 'Material, not story.' },
      { prompt: 'Why show the rough cut before polishing?', options: ['It is faster to render', 'Structural feedback is cheap at that stage', 'Clients prefer ugly videos', 'It avoids colour work'], correctIndex: 1, explanation: 'Rebuild on the right skeleton.' },
    ],
  },
  {
    id: 've-107', moduleId: 've-m2', minutes: 20,
    title: 'Level 2 · J-Cuts, L-Cuts and Invisible Edits',
    summary: 'The two audio overlaps that separate amateur from professional: sound arriving before the picture, and picture cutting before the sound.',
    video: { id: 'DVSZujJDYXg', title: 'How to Edit Video with the J-Cut and L-Cut in Premiere Pro (MUST KNOW)', channel: 'tutvid' },
    takeaways: [
      'A J-cut brings the next scene\u2019s audio in before its picture — it prepares the viewer and hides the cut.',
      'An L-cut lets the previous scene\u2019s audio continue over the new picture — it keeps conversations flowing.',
      'In dialogue, cut on the reaction, not on the pause. Watch the listener, not the speaker.',
    ],
    body: [
      'Straight cuts between two people talking look like exactly what they are: two clips butted together. Overlapping the audio by half a second makes the same conversation feel filmed rather than assembled, and it costs nothing.',
      'The J-cut (audio in early) is the workhorse for b-roll and scene changes: you hear the market before you see it, and the transition disappears. The L-cut (audio out late) is the workhorse for interviews: the speaker finishes a sentence while we watch what they are describing.',
      'For dialogue scenes, the single biggest upgrade is cutting away from the speaker. The reaction shot carries emotion, and it hides lip-sync mismatches from multi-camera setups or re-recorded lines.',
      'Practise on a two-minute interview: make a version with only hard cuts, then a version with eight deliberate J and L cuts. Play both to a non-editor and ask which feels more professional. The difference is audible within seconds.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'J-cut: you hear it before you see it. The cut disappears.', es: 'J-cut: lo oyes antes de verlo.', fr: 'J-cut : on entend avant de voir.', yo: 'J-cut: o gbọ́ ṣáájú kí o tó rí i.' },
      { time: '03:10', seconds: 190, en: 'In dialogue, cut to the listener\u2019s face. Emotion lives there.', es: 'Corta a la cara del que escucha.', fr: 'Coupez sur le visage de celui qui écoute.', yo: 'Gé sí ojú ẹni tí ń gbọ́.' },
    ],
    quiz: [
      { prompt: 'What is a J-cut?', options: ['Picture before audio', 'Next scene\u2019s audio arriving before its picture', 'A jump cut', 'A crossfade'], correctIndex: 1, explanation: 'Audio leads the picture.' },
      { prompt: 'Where should you cut during dialogue?', options: ['On the pause', 'On the listener\u2019s reaction', 'On every word', 'Only on wide shots'], correctIndex: 1, explanation: 'Reactions carry the scene.' },
    ],
  },
  {
    id: 've-108', moduleId: 've-m2', minutes: 20,
    title: 'Level 2 · B-roll That Earns Its Place',
    summary: 'B-roll is not decoration: it covers cuts, proves claims, and gives the viewer something to look at while they listen.',
    video: { id: 'pW4WBaIGqqg', title: 'The Ultimate Guide to Editing B-Roll For YouTube', channel: 'Katie Steckly' },
    takeaways: [
      'Cut to b-roll when the audio needs to hide a jump cut, or when a claim needs proof.',
      'Vary shot size and movement: wide, medium, close, in that rhythm — three similar shots in a row look like an accident.',
      'Trim b-roll shorter than feels comfortable. Two seconds is usually plenty for a supporting shot.',
    ],
    body: [
      'Every piece of b-roll should do one of three jobs: hide an edit, illustrate a specific word, or give the eye a rest from a talking head. If it does none of these, it is slowing the video down, however beautiful it is.',
      'Shoot with the edit in mind. When filming, get a wide of the place, a medium of the activity, and a close-up of hands or details — that set lets you build sequences in the edit. The mistake is coming home with fifteen versions of the same mid-shot.',
      'On the timeline, cut b-roll on the word, not on the beat of the music. When the speaker says "rent", we see rent. That sync between language and image is what makes an edit feel intelligent.',
      'And resist the slow-motion montage. A three-second slow-mo shot of coffee being poured is a cliché that signals a stock video; a tight sequence of real hands doing the actual work signals a real business.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'B-roll hides a cut or proves a claim. Otherwise it is decoration.', es: 'El b-roll oculta un corte o prueba algo.', fr: 'Le b-roll cache une coupe ou prouve une affirmation.', yo: 'B-roll ń fi gígé pamọ́ tàbí ń fi ẹ̀rí hàn.' },
      { time: '04:30', seconds: 270, en: 'Wide, medium, close. Three sizes make a sequence.', es: 'Plano general, medio, primer plano: tres tamaños.', fr: 'Large, moyen, serré : trois tailles font une séquence.', yo: 'Gbòòrò, àárín, súnmọ́: ìwọ̀n mẹ́ta.' },
    ],
    quiz: [
      { prompt: 'What are b-roll\u2019s real jobs?', options: ['To look expensive', 'Hide cuts, prove claims, rest the eye', 'To fill runtime', 'To replace dialogue'], correctIndex: 1, explanation: 'Purpose over beauty.' },
      { prompt: 'When should b-roll change?', options: ['On every music beat', 'On the word it illustrates', 'Every five seconds', 'Randomly'], correctIndex: 1, explanation: 'Sync image to language.' },
    ],
  },
  {
    id: 've-109', moduleId: 've-m3', minutes: 22,
    title: 'Level 3 · Story for Editors: The Seven Cuts That Tell Anything',
    summary: 'You are not assembling footage, you are assembling a change. Character, want, obstacle, turn — in sixty seconds if necessary.',
    video: { id: 'J0ydlAqg6_8', title: 'The ONLY 7 Cuts You Need To Tell Any Story', channel: 'Tim Runia' },
    takeaways: [
      'Every video needs one visible change: a problem solved, a belief shifted, a result achieved.',
      'Cut to the turn, not to the chronology. Chronology is the material; story is the order you present it.',
      'A video without a turn is an advert nobody remembers, however good the footage.',
    ],
    body: [
      'A brand film, a documentary segment and a 30-second reel are the same problem: give the viewer a reason to keep watching for the next 15 seconds. That reason is a want plus an obstacle, visible in the footage you chose to keep.',
      'The editing skill is recognising the turn. In interview footage it is the sentence where the speaker changes their mind or admits the hard part. Find it, and build the video so that sentence lands at the point of maximum attention — usually around two-thirds of the way in.',
      'Structure for a short piece: a hook that states a problem in the first three seconds, a middle that shows the effort, a turn that pays it off, and an ending that says what to do. Four beats, and everything else is trimming.',
      'When the footage has no turn — and sometimes it does not — say so before the edit. Offering the client a straight, honest product demo is better than pretending there is a story and making something that feels hollow.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Hook, effort, turn, action. Four beats, even in sixty seconds.', es: 'Gancho, esfuerzo, giro y acción. Cuatro tiempos.', fr: 'Accroche, effort, bascule, action. Quatre temps.', yo: 'Ìfá mọ́, ìsapá, ìyípadà, ìgbésẹ̀. Ìpele mẹ́rin.' },
      { time: '05:40', seconds: 340, en: 'Find the sentence where they change their mind. Build to it.', es: 'Encuentra la frase donde cambian de opinión.', fr: 'Trouvez la phrase où ils changent d\u2019avis.', yo: 'Wá gbólóhùn tí wọ́n ti yí èrò wọn padà.' },
    ],
    quiz: [
      { prompt: 'What does every video need?', options: ['A drone shot', 'One visible change', 'A voiceover', 'Music'], correctIndex: 1, explanation: 'Change is story.' },
      { prompt: 'Where does the turn belong?', options: ['At the very start', 'Around two-thirds in', 'In the credits', 'Nowhere'], correctIndex: 1, explanation: 'Peak attention pays it off.' },
    ],
  },
  {
    id: 've-110', moduleId: 've-m3', minutes: 20,
    title: 'Level 3 · Cutting to Music Without Becoming a Music Video',
    summary: 'How to use beats as a guide rather than a cage, and what to do when the client\u2019s favourite track fights the edit.',
    video: { id: 'MKYSVhOeV4s', title: 'Edit to Music | Tips & Tricks to Cutting your Video to the Music Beat', channel: 'Serge Morgotch' },
    takeaways: [
      'Cut picture to the strong beat at first, then deliberately break the pattern so it does not feel mechanical.',
      'Cut dialogue on meaning and let the music follow it — never the other way round.',
      'A track that fights the story is the wrong track; say so early and offer two alternatives.',
    ],
    body: [
      'Beats are a metronome, and a metronome alone is boring. Beginners cut every single shot on every beat, which produces a slideshow with music. Professionals use beats for the significant transitions and let the rest of the edit breathe.',
      'Method: lay the track, mark the downbeats, and place the three or four structural cuts (hook, turn, ending) on them. Then fill the middle by feel, watching playback with your eyes half-closed — you are checking rhythm, not detail.',
      'Dialogue always wins. If the best line ends half a beat after the chorus, keep the line and nudge the music. Losing a word to a hi-hat is the most common beginner error and the most obvious to a client.',
      'Licensing: a song you love from the radio cannot go into a client video. Use licensed libraries or the platform\u2019s own audio library, record the licence in your project notes, and never rely on a "no copyright" channel that is actually just stolen music.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Use the beat for the big cuts, not every cut.', es: 'Usa el ritmo para los cortes grandes, no para todos.', fr: 'Utilisez le rythme pour les grandes coupes, pas toutes.', yo: 'Lo ìlù fún gígé ńlá, kì í ṣe gbogbo gígé.' },
      { time: '03:50', seconds: 230, en: 'Dialogue beats music. Never lose a word to a hi-hat.', es: 'El diálogo manda sobre la música.', fr: 'Le dialogue prime sur la musique.', yo: 'Ọ̀rọ̀-sísọ ló ṣáájú orin.' },
    ],
    quiz: [
      { prompt: 'How should you use beats?', options: ['Cut every shot on every beat', 'For structural cuts, then by feel', 'Never', 'Only for slow motion'], correctIndex: 1, explanation: 'Rhythm needs contrast.' },
      { prompt: 'What wins when music and dialogue conflict?', options: ['The music', 'The dialogue', 'Neither', 'The client\u2019s favourite'], correctIndex: 1, explanation: 'Never lose a word.' },
    ],
  },
  {
    id: 've-111', moduleId: 've-m3', minutes: 20,
    title: 'Level 3 · Rhythm, Emotion and the Pause',
    summary: 'Professionals slow down to create feeling. Knowing when to hold a shot is as important as knowing when to cut.',
    video: { id: 'jY6hT8-SR3g', title: 'How PRO Video Editors Change RHYTHM For EMOTION', channel: 'Austen Menges' },
    takeaways: [
      'Speed up for information, slow down for emotion. A pause before the important line makes it important.',
      'Hold the reaction. Cutting away immediately from a face destroys the feeling you just built.',
      'Vary your cut lengths: a run of 2-second cuts then a 6-second hold reads as a designed decision.',
    ],
    body: [
      'Editing is manipulation of time, and most beginners only know one direction. Fast is exciting; slow is emotional. A testimonial where every sentence is butted against the next feels like a list of claims, while the same footage with two well-placed holds feels like a person speaking honestly.',
      'The move that costs nothing: let a line land in silence before the next shot. Half a second of room after "and then we lost the contract" does more than any colour grade. Do it sparingly — three or four times in a short piece.',
      'Watch your average cut length. If every cut is 2.5 seconds for three minutes, the viewer stops noticing and starts scrolling. Deliberate contrast — four quick cuts to build, then a long hold — is what people describe as "masterful pacing" without knowing why.',
      'Practise by re-cutting a scene twice: once all fast, once with three holds. Show both to someone who is not an editor and ask which they felt more. The answer teaches you more than any tutorial.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Fast for information, slow for feeling.', es: 'Rápido para informar, lento para sentir.', fr: 'Rapide pour informer, lent pour ressentir.', yo: 'Yára fún ìsọfúnni, lọ jẹ́jẹ́ fún ìmọ̀lára.' },
      { time: '03:30', seconds: 210, en: 'Half a second of silence after the hard line beats any colour grade.', es: 'Medio segundo de silencio vale más que cualquier etalonaje.', fr: 'Une demi-seconde de silence vaut mieux que tout étalonnage.', yo: 'Ìlàjì ìdákẹ́ lẹ́yìn gbólóhùn náà dára jù.' },
    ],
    quiz: [
      { prompt: 'When should you slow the edit down?', options: ['During lists of facts', 'For emotional beats and important lines', 'At the start only', 'Never'], correctIndex: 1, explanation: 'Slow builds feeling.' },
      { prompt: 'What does uniform cut length cause?', options: ['Tension', 'The viewer stops noticing and scrolls', 'Better clarity', 'Faster rendering'], correctIndex: 1, explanation: 'Contrast holds attention.' },
    ],
  },
  {
    id: 've-112', moduleId: 've-m3', minutes: 18,
    title: 'Level 3 · Transitions, and Why Yours Look Cheap',
    summary: 'Ninety percent of transitions should be a cut. Here is when a dissolve, a whip or a match cut actually earns its place.',
    video: { id: 'FZS0olGLPIw', title: 'Why Your Video Transitions SUCK (And How to FIX IT)', channel: 'Herman Huang' },
    takeaways: [
      'Default to the cut. Any transition that draws attention to itself is stealing attention from the content.',
      'Dissolves mean time passing; fades mean an ending; whips mean energy. Use them for those meanings, not as decoration.',
      'Match cuts and sound-led cuts feel expensive because they connect ideas rather than hiding the seam.',
    ],
    body: [
      'The transition pack you downloaded is the reason your edit looks amateur. Glitch wipes, spins and light leaks applied randomly say "I found a template", not "I made a decision". A cut is invisible and therefore powerful.',
      'The useful vocabulary is small: a dissolve to show time passing, a fade to black to end a section, a whip pan to carry momentum between locations, and a match cut when two shots share a shape or movement. Each has a meaning, and meaning is what makes it feel intentional.',
      'Sound-led transitions are the cheapest upgrade: let audio from the next scene start before the picture changes (a J-cut), and the cut becomes invisible without any visual effect at all.',
      'Rule of thumb for a short brand piece: at most two visual transitions, both doing a specific job. Everything else is a straight cut, and the video will feel more expensive for it.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Default to the cut. Transitions that show off steal attention from the story.', es: 'Por defecto, corte. Las transiciones llamativas roban atención.', fr: 'Par défaut, la coupe. Les transitions voyantes volent l\u2019attention.', yo: 'Gígé ni ìpilẹ̀. Àwọn transition tí ó ń fa àfiyèsí ń ji àfiyèsí.' },
      { time: '02:50', seconds: 170, en: 'Sound can do the transition for free. Start the next scene\u2019s audio early.', es: 'El sonido puede hacer la transición gratis.', fr: 'Le son peut faire la transition gratuitement.', yo: 'Ohùn lè ṣe ìyípadà náà lọ́fẹ̀.' },
    ],
    quiz: [
      { prompt: 'What should be your default transition?', options: ['A glitch wipe', 'A straight cut', 'A spin', 'A light leak'], correctIndex: 1, explanation: 'Cuts are invisible.' },
      { prompt: 'What does a dissolve communicate?', options: ['Speed', 'Time passing', 'Danger', 'Comedy'], correctIndex: 1, explanation: 'Meaning drives transitions.' },
    ],
  },
];
