// Animation — modules 1-3 (lessons 101-112)
export const ANIM1 = [
  {
    id: 'ani-101', moduleId: 'an-m1', minutes: 18,
    title: 'Level 1 · What Animation Really Is (and Who Pays for It)',
    summary: 'Before software: what a motion designer actually produces, where the work comes from, and the difference between animation as craft and motion design as communication.',
    video: { id: 'p_18QZFLfcA', title: 'What do Motion Designers do?', channel: 'School of Motion' },
    takeaways: [
      'Motion design is communication with movement — the job is usually explaining something, not making a cartoon.',
      'The work is mostly 15-45 second pieces: brand idents, product explainers, social cuts, UI animation, titles.',
      'Clients buy clarity and delivery dates as much as they buy beauty; the craft serves a message.',
    ],
    body: [
      'Motion design sits between graphic design and film. You are given a brand, a product or an idea, and asked to make it move in a way that a stranger understands in fifteen seconds without a voiceover.',
      'That framing matters because it changes what "good" means. A technically beautiful loop that nobody can explain is a portfolio piece; a plain animation that makes a product obvious is a paid job. The best work is both, and the order is clarity first.',
      'The demand in Lagos and across the continent is real but specific: fintech explainers, product launch videos, social ads, event title sequences, UI micro-animations for apps. Every bank, startup and church media team needs this and most cannot find someone reliable.',
      'Start by noticing the animation you already see daily — the loading spinner on your banking app, the way a price changes on a betting site, the opening titles on a YouTube channel you like. That noticing habit is the beginning of the craft.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'A motion designer makes ideas move so a stranger understands them.', es: 'Un diseñador de movimiento hace que las ideas se muevan para que se entiendan.', fr: 'Un motion designer fait bouger les idées pour qu\u2019on les comprenne.', yo: 'Oníṣẹ́ àrà ń mú èròńgbà lọ kí ènìyàn lè yé e.' },
      { time: '02:40', seconds: 160, en: 'Fifteen seconds of clarity beats three minutes of beauty nobody understands.', es: 'Quince segundos claros valen más que tres minutos hermosos.', fr: 'Quinze secondes de clarté valent mieux que trois minutes de beauté.', yo: 'Ìṣẹ́jú mẹ́ẹ̀dógún tí ó yé ni ó dára jù.' },
    ],
    quiz: [
      { prompt: 'What is the core job of a motion designer?', options: ['Drawing characters', 'Making an idea understood through movement', 'Editing podcasts', 'Building websites'], correctIndex: 1, explanation: 'Communication first, craft second.' },
      { prompt: 'Which is the more typical paid job?', options: ['A 90-minute animated film', 'A 15-45 second brand or product piece', 'A video game', 'A comic book'], correctIndex: 1, explanation: 'Short brand and product work pays the bills.' },
    ],
  },
  {
    id: 'ani-102', moduleId: 'an-m1', minutes: 26,
    title: 'Level 1 · The 12 Principles, Learned by Eye',
    summary: 'Squash, anticipation, follow-through, staging and the rest. These are not decoration — they are how a viewer\u2019s brain decides whether movement is believable.',
    video: { id: 'uDqjIdI4bF4', title: '12 Principles of Animation (Official Full Series)', channel: 'AlanBeckerTutorials' },
    takeaways: [
      'Squash and stretch, anticipation and follow-through do most of the work; learn those three first.',
      'Timing (how many frames) and spacing (where the frames sit) control weight and emotion more than any effect.',
      'Watch animations frame by frame. Every principle becomes obvious when you step a paused video forward one frame at a time.',
    ],
    body: [
      'The twelve principles came from Disney animators in the 1930s and they still describe how real objects move. A heavy box does not glide; it starts slowly, moves fast, then decelerates and settles with a small bounce. Your brain expects that, and breaks the illusion the moment it is missing.',
      'You do not need all twelve on every project. For brand and product motion, five cover almost everything: anticipation (a small wind-up before the action), squash and stretch (weight), follow-through and overlap (parts arriving at different times), ease in and out (nothing starts or stops instantly), and staging (one clear focus per moment).',
      'Learn them by eye, not by list. Take an animation you admire, pause it, and step forward with the arrow keys. Watch the spacing between frames collapse and expand; that rhythm is the whole trade.',
      'Then copy a small piece you love badly, on purpose. Nothing teaches the principles faster than failing to reproduce a bounce you thought was simple.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'A heavy thing starts slow, moves fast, then settles. That is weight.', es: 'Algo pesado empieza lento, va rápido y se asienta. Eso es peso.', fr: 'Un objet lourd démarre lentement, accélère, puis se pose. C\u2019est le poids.', yo: 'Nǹkan wúwo á bẹ̀rẹ̀ jẹ́jẹ́, kí ó yára, kí ó sì dúró.' },
      { time: '06:20', seconds: 380, en: 'Timing is how many frames. Spacing is where they sit. Together they are the whole trick.', es: 'El timing son los fotogramas; el espaciado, dónde van.', fr: 'Le timing, c\u2019est le nombre d\u2019images ; l\u2019espacement, leur place.', yo: 'Àkókò ni iye férémù, ààyè ni ibi tí wọ́n wà.' },
    ],
    quiz: [
      { prompt: 'Which three principles carry most of the believability?', options: ['Colour, texture, shadow', 'Squash/stretch, anticipation, follow-through', 'Blur, glow, grain', 'Music, voice, captions'], correctIndex: 1, explanation: 'They carry weight and physics.' },
      { prompt: 'What does spacing control?', options: ['File size', 'Where frames sit in time, and therefore weight', 'The colour palette', 'The export codec'], correctIndex: 1, explanation: 'Spacing creates acceleration.' },
    ],
  },
  {
    id: 'ani-103', moduleId: 'an-m1', minutes: 16,
    title: 'Level 1 · Timing and Spacing: The Only Skill That Compounds',
    summary: 'Two animations with identical drawings can feel dead or alive depending on when each drawing appears. This is the skill every other technique sits on.',
    video: { id: 'KRVhtMxQWRs', title: 'Animation basics: The art of timing and spacing - TED-Ed', channel: 'TED-Ed' },
    takeaways: [
      'Draw the same bouncing ball twice with different frame distribution and see weight change completely — do this before anything else.',
      'Slow in and slow out at the extremes; keep middle frames fast. That single habit makes amateur work look professional.',
      'Test in real time at the actual frame rate, never by staring at still frames.',
    ],
    body: [
      'Timing is the number of frames an action takes; spacing is where the subject sits inside those frames. Twenty-four frames of a footstep at 24 fps feels normal. Twelve feels urgent. Forty-eight feels underwater. Nothing else changed.',
      'The classic exercise is the bouncing ball: draw the contact, squash, recover, then the top where the ball hangs for a moment before gravity takes it. If your ball looks like a balloon or a stone, your spacing is wrong, not your drawing.',
      'Do this exercise in whatever tool you have — After Effects, Blender, Krita, even paper with a phone camera. Twenty minutes on the bouncing ball will improve your paid work more than a month of tutorials on plugins.',
      'Then apply it to interface copy: a card that slides in should start fast and land soft, not travel at constant speed. Constant speed reads as machine; eased motion reads as considered.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Same drawing, different spacing, completely different weight.', es: 'Mismo dibujo, distinto espaciado, distinto peso.', fr: 'Même dessin, espacement différent, poids différent.', yo: 'Àwòrán kan náà, ààyè tí ó yàtọ̀, ìwúwo tí ó yàtọ̀.' },
      { time: '03:10', seconds: 190, en: 'Fast in the middle, slow at the extremes. That is slow in, slow out.', es: 'Rápido en el medio, lento en los extremos.', fr: 'Rapide au milieu, lent aux extrémités.', yo: 'Yára ní àárín, jẹ́jẹ́ ní ìparí.' },
    ],
    quiz: [
      { prompt: 'What is spacing?', options: ['Space between layers', 'Where frames sit in time', 'Margin around the frame', 'The audio gap'], correctIndex: 1, explanation: 'Spacing is distribution in time.' },
      { prompt: 'Why does constant-speed motion look wrong?', options: ['It is too slow', 'Nothing in the real world moves at constant speed', 'It uses more memory', 'It breaks the codec'], correctIndex: 1, explanation: 'Real objects accelerate and settle.' },
    ],
  },
  {
    id: 'ani-104', moduleId: 'an-m1', minutes: 22,
    title: 'Level 1 · Choosing Your Tools Without Wasting a Year',
    summary: 'After Effects, Blender, DaVinci, Rive, or free options: what each is genuinely good at, and the smallest kit that gets you paid work this month.',
    video: { id: '5QaW7oI5rTw', title: 'This Is Why Blender Is Replacing After Effects for Motion Graphics', channel: 'Bring Your Own Laptop' },
    takeaways: [
      'After Effects remains the studio default for 2D brand and UI motion; learn it because the jobs ask for it.',
      'Blender is free, excellent for 3D, and now credible for 2D motion — the right first tool if you have no budget.',
      'One tool, learned properly, beats four installed. Add a second only when a paid job requires it.',
    ],
    body: [
      'After Effects is not better software than Blender; it is the software clients and studios already have, which is why job adverts name it. If your plan is employment or agency work, that matters more than the licence debate.',
      'Blender is free, runs on modest hardware, and its 2D grease pencil plus 3D camera work covers a lot of what brand videos need. If a laptop and a data bundle are your constraints, Blender is the honest choice and nobody will reject your reel for it.',
      'Whatever you pick, add only two things early: a way to draw shapes and paths (native in both) and a way to mix sound (DaVinci Resolve is free and excellent). Plugins come later, once you know what is actually slowing you down.',
      'Write down your tool stack in your portfolio and be specific — "After Effects + Illustrator, 2 years, brand and UI motion" — because a client buying a 20-second explainer wants to know what they are getting, not a list of fourteen apps.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'After Effects is what studios already own. That is why jobs name it.', es: 'After Effects es lo que los estudios ya tienen.', fr: 'After Effects, c\u2019est ce que les studios possèdent déjà.', yo: 'After Effects ni ohun tí àwọn studio ti ní.' },
      { time: '05:40', seconds: 340, en: 'Blender costs nothing and does 3D properly. Start there if money is tight.', es: 'Blender es gratis y hace 3D de verdad.', fr: 'Blender est gratuit et fait vraiment de la 3D.', yo: 'Blender kò ní owó, ó sì ṣe 3D dáadáa.' },
    ],
    quiz: [
      { prompt: 'Why learn After Effects despite Blender being free?', options: ['It renders faster', 'Studios and job adverts already use it', 'It is easier', 'Blender cannot do 2D'], correctIndex: 1, explanation: 'Employment reality beats licence purity.' },
      { prompt: 'What is the best early tool strategy?', options: ['Install everything', 'One tool learned properly, plus a free sound tool', 'Only plugins', 'Only mobile apps'], correctIndex: 1, explanation: 'Depth beats a crowded dock.' },
    ],
  },
  {
    id: 'ani-105', moduleId: 'an-m2', minutes: 22,
    title: 'Level 2 · Keyframes, Interpolation and What the Curve Means',
    summary: 'A keyframe is a promise that a value will be X at this moment. Interpolation is the software guessing everything in between — and you are allowed to disagree.',
    video: { id: 'Re1koxgBtG4', title: 'Keyframe Interpolation in After Effects | Temporal & Spatial - AE Basics Tutorial Series - Part 7', channel: 'Motion Nations' },
    takeaways: [
      'Two keyframes only mark the ends. The interpolation between them decides the feel.',
      'Linear interpolation looks mechanical; bezier/temporal easing is what makes motion feel designed.',
      'Spatial interpolation controls the path shape (a straight line versus an arc) — most "robotic" motion is a path problem, not an easing problem.',
    ],
    body: [
      'Beginners set two keyframes, scrub, and accept whatever appears. Professionals set the same two keyframes and then spend their time shaping what happens between them, because that is where the character of the movement lives.',
      'Temporal interpolation governs speed over time (fast then slow). Spatial interpolation governs the route through space (straight versus curved). A ball thrown in an arc that travels in a straight line reads as wrong even if the easing is perfect.',
      'A cheap habit that pays immediately: after keyframing any movement, apply easy ease, then open the curves and adjust the handles by eye at 100% zoom while playing in real time. Do not trust the numbers on screen; trust your eyes on playback.',
      'Name and label your keyframes as you work. Six months later, when a client asks for "the same but 20% slower", labelled keyframes turn a two-hour rebuild into a two-minute tweak.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Two keyframes are the ends. The interpolation is the performance.', es: 'Dos keyframes son los extremos; la interpolación es la actuación.', fr: 'Deux images clés sont les extrémités ; l\u2019interpolation est le jeu.', yo: 'Keyframe méjì ni ìparí; ìṣàpapọ̀ ni ìṣe náà.' },
      { time: '04:30', seconds: 270, en: 'Straight lines are for machines. Most natural movement travels in an arc.', es: 'Las líneas rectas son de máquinas; lo natural va en arco.', fr: 'Les lignes droites sont mécaniques ; le naturel suit un arc.', yo: 'Ìlà tààrà jẹ́ ti ẹ̀rọ; àyíká ni ti àdánidá.' },
    ],
    quiz: [
      { prompt: 'What decides the character of movement between two keyframes?', options: ['The layer name', 'Interpolation', 'The comp size', 'The codec'], correctIndex: 1, explanation: 'Interpolation shapes the in-between.' },
      { prompt: 'Which problem makes movement look robotic even with perfect easing?', options: ['Wrong font', 'A straight spatial path where an arc belongs', 'Low resolution', 'No music'], correctIndex: 1, explanation: 'Path shape is spatial interpolation.' },
    ],
  },
  {
    id: 'ani-106', moduleId: 'an-m2', minutes: 20,
    title: 'Level 2 · Easing: Why Nothing in Real Life Starts at Full Speed',
    summary: 'Ease in, ease out, and when to break the rule. A two-minute concept that separates paid work from student work.',
    video: { id: 'EKZJszs3Izk', title: 'timing, spacing and easing', channel: 'Animate with Dermot' },
    takeaways: [
      'Default to easing every movement; only keep linear motion when you want a machine feel on purpose.',
      'Match easing to weight: light objects snap, heavy objects take longer to start and settle.',
      'Consistency of easing across a scene is what makes separate elements feel like one designed system.',
    ],
    body: [
      'Easing models how things accelerate and decelerate. Ease-out on the way in (fast start, soft landing) is the workhorse of interface motion; ease-in on the way out (slow start, fast exit) sends something off screen without hanging around.',
      'The mistake beginners make is easing everything identically. A 200-gram phone and a 40-tonne truck do not share a curve. Look at reference: film a real object on your phone, scrub through it, and copy the feel rather than the math.',
      'For brand consistency, decide your curve once — say 300 ms with a soft ease-out for entrances — and reuse it in every deliverable. A client will not name it, but they will say your work "feels like us", which is the sentence that gets you retained.',
      'Then break it deliberately in one place. A hard linear cut on a beat, or a snap with no easing, reads as a punch when everything around it is smooth. Constraint makes the exception work.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Nothing real starts at full speed. So do not animate that way.', es: 'Nada real arranca a toda velocidad.', fr: 'Rien de réel ne démarre à pleine vitesse.', yo: 'Kò sí nǹkan gidi tí ó máa ń bẹ̀rẹ̀ kíákíá.' },
      { time: '03:20', seconds: 200, en: 'Pick one entrance curve and reuse it. That is brand consistency in motion.', es: 'Elige una curva de entrada y reutilízala.', fr: 'Choisissez une courbe d\u2019entrée et réutilisez-la.', yo: 'Yan ọ̀nà ìwọlé kan, kí o sì máa lò ó.' },
    ],
    quiz: [
      { prompt: 'Which is the workhorse of interface motion?', options: ['Linear', 'Fast start, soft landing (ease-out)', 'Slow start, abrupt stop', 'No interpolation'], correctIndex: 1, explanation: 'Entrances ease out.' },
      { prompt: 'Why reuse one entrance curve?', options: ['It renders faster', 'It makes separate elements feel like one designed system', 'It saves money', 'It fixes audio'], correctIndex: 1, explanation: 'Consistency reads as brand.' },
    ],
  },
  {
    id: 'ani-107', moduleId: 'an-m2', minutes: 26,
    title: 'Level 2 · The Graph Editor Is Where Animation Gets Made',
    summary: 'Speed graphs, value graphs, and handles you can actually read. This is the single tool that turns competent work into work people describe as "smooth".',
    video: { id: '7pOCtlrrE3Y', title: 'The LAST graph editor tutorial you\'ll ever need. \\\\ After Effects Tutorial', channel: 'Jake In Motion' },
    takeaways: [
      'Learn to read the speed graph first: the y-axis is speed, so a horizontal line means constant speed.',
      'Steepen the start and flatten the end to make a move feel like it has weight; flatten both ends for a float.',
      'Only ever edit one property at a time with the others soloed — reading five curves at once is how beginners get lost.',
    ],
    body: [
      'The graph editor looks intimidating because it shows everything at once. Solo one property, switch to the speed graph, and it becomes a simple story: speed goes up, speed comes down, and the shape of that rise and fall is the feeling.',
      'A useful trick for weight: a heavy landing has a very fast approach and an instant stop, with a small overshoot and settle. A light object floats — both ends flat, almost no peak. Once you can see that in the graph, you can fix any "it feels wrong" complaint in seconds.',
      'Practise on purpose with a bounce: three bounces, each lower and each faster at contact. If the graph looks like three spiky peaks of decreasing height, you have it right.',
      'Then build yourself a small library of saved curve presets for the movements you repeat — entrance, exit, settle, emphasis. Time saved on typing is time spent on the part the client actually sees.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Speed graph: up is faster. The shape is the feeling.', es: 'Gráfico de velocidad: arriba es más rápido.', fr: 'Graphique de vitesse : vers le haut, plus rapide.', yo: 'Àwòrán ìyára: sókè ni ó yára.' },
      { time: '08:00', seconds: 480, en: 'Heavy landing: very fast approach, instant stop, small settle.', es: 'Aterrizaje pesado: llegada rápida y parada seca.', fr: 'Atterrissage lourd : approche rapide, arrêt net.', yo: 'Ìbàlẹ̀ wúwo: ó yára dé, ó sì dúró lójijì.' },
    ],
    quiz: [
      { prompt: 'On a speed graph, what does a horizontal line mean?', options: ['No movement', 'Constant speed', 'Maximum speed', 'A broken keyframe'], correctIndex: 1, explanation: 'Flat speed line = linear.' },
      { prompt: 'How do you make a landing feel heavy?', options: ['Slow the whole move', 'Very fast approach, instant stop, small settle', 'Add a glow', 'Remove easing'], correctIndex: 1, explanation: 'Weight comes from the stop.' },
    ],
  },
  {
    id: 'ani-108', moduleId: 'an-m2', minutes: 22,
    title: 'Level 2 · Parenting, Nulls and Anchor Points',
    summary: 'The three settings that make complex scenes editable: what inherits from what, where a layer pivots, and why your rotation is orbiting the wrong point.',
    video: { id: 'TP1fEnJkzmQ', title: 'How to Use Parenting and Null Objects | After Effects Tutorial for Motion Graphics | Adobe Video', channel: 'Adobe Video' },
    takeaways: [
      'Parenting makes one layer follow another; the parent moves, the child follows, but not the other way round.',
      'Null objects are invisible controllers — parent a group to a null and you animate one thing instead of six.',
      'Anchor point is the pivot. Wrong pivot equals wrong rotation, and it is the number-one beginner bug.',
    ],
    body: [
      'Real scenes have parts that belong together: a phone with a screen, a logo with a tagline, a character with a head. Parent the small parts to the big part and you can move the whole thing with one keyframe, then refine individual pieces when the client asks.',
      'Null objects give you a handle for a group without changing its layers. Build one null per logical group — the whole composition, the device, the text block — and your timeline becomes something another person can open and understand.',
      'Anchor points are the pivot for rotation and scale. If your logo spins around a corner instead of the centre, the anchor is in the wrong place: hold the anchor tool, drag it, or use the shortcut to centre it in the layer.',
      'One habit worth keeping from the start: label layers and nulls in plain words. "Header_nav" is fine. "Shape Layer 47" guarantees you will redo the work in a month.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'A child follows its parent. The parent does not follow the child.', es: 'El hijo sigue al padre; el padre no sigue al hijo.', fr: 'L\u2019enfant suit le parent. Pas l\u2019inverse.', yo: 'Ọmọ ń tẹ̀lé òbí; òbí kì í tẹ̀lé ọmọ.' },
      { time: '05:10', seconds: 310, en: 'Rotation around the wrong place is always an anchor point problem.', es: 'Rotar mal es siempre un problema de punto de ancla.', fr: 'Une rotation décalée, c\u2019est toujours le point d\u2019ancrage.', yo: 'Yíyí ní ibi tí kò tọ́ jẹ́ ìṣòro anchor point.' },
    ],
    quiz: [
      { prompt: 'What does a null object do?', options: ['Renders faster', 'Acts as an invisible controller you can parent layers to', 'Deletes keyframes', 'Compresses video'], correctIndex: 1, explanation: 'One handle for a group.' },
      { prompt: 'Your layer orbits instead of spinning in place. What is wrong?', options: ['Easing', 'Anchor point', 'Codec', 'Colour space'], correctIndex: 1, explanation: 'The pivot is off.' },
    ],
  },
  {
    id: 'ani-109', moduleId: 'an-m3', minutes: 30,
    title: 'Level 2 · After Effects in One Sitting',
    summary: 'Composition settings, the timeline, layer types, and a first animation you can actually finish — the minimum viable vocabulary.',
    video: { id: 'hb2bbfiNBXA', title: 'Learn After Effects in 10 Minutes! Beginner Tutorial', channel: 'Ben Marriott' },
    takeaways: [
      'Set the composition size, frame rate and duration before you animate — changing them later moves everything.',
      'Work at 100% zoom, play in real time, and press caps lock or reduce resolution when playback stutters.',
      'Finish one 5-second loop completely, export it, and watch it on a phone. That one cycle teaches more than ten half-finished files.',
    ],
    body: [
      'A composition is your canvas with a duration. For social work use 1080x1920 vertical, 1080x1080 square, or 1920x1080 landscape at 25 or 30 fps. Duration should match the platform\u2019s limit, not your ambition: 15 seconds is a complete idea.',
      'The timeline is layers stacked over time. Solids and shape layers for graphics, text for type, footage for video. Everything else — masks, effects, expressions — modifies those four things.',
      'Preview cheaply while you work: half resolution, no motion blur, audio off. Turn quality up only when judging the final feel. Most beginner frustration is just a slow machine being asked to render at full quality during animation.',
      'Set up your export before you fall in love with the file: H.264 MP4 with a sensible bitrate, and for transparency-capable deliverables, ProRes 4444 or a sequence. Naming matters too: client_project_version_date.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Composition settings first: size, frame rate, duration. Changing them later hurts.', es: 'Primero la composición: tamaño, fps y duración.', fr: 'D\u2019abord la composition : taille, images/seconde, durée.', yo: 'Ìpèsè comp ni àkọ́kọ́: ìwọ̀n, fps, àkókò.' },
      { time: '04:00', seconds: 240, en: 'Finish one five-second loop and watch it on a phone. That is the lesson.', es: 'Termina un bucle de cinco segundos y míralo en el teléfono.', fr: 'Terminez une boucle de cinq secondes et regardez-la sur un téléphone.', yo: 'Parí ìyípo iṣẹ́jú márùn-ún, kí o sì wò ó lórí fọ́nù.' },
    ],
    quiz: [
      { prompt: 'What should you set before animating?', options: ['Music', 'Composition size, frame rate and duration', 'Colour grade', 'Sound effects'], correctIndex: 1, explanation: 'Changing these later moves everything.' },
      { prompt: 'How do you keep previews fast while animating?', options: ['Render every frame', 'Half resolution, motion blur off, audio off', 'Smaller monitor', 'Fewer colours'], correctIndex: 1, explanation: 'Judge quality only at the end.' },
    ],
  },
  {
    id: 'ani-110', moduleId: 'an-m3', minutes: 22,
    title: 'Level 2 · Shape Layers and Trim Paths',
    summary: 'How to draw clean vector motion inside After Effects: strokes that draw on, arrows that travel, and lines that bevel instead of blurring.',
    video: { id: 'MVDsvbajxwY', title: 'Animate Shape Layers with TRIM PATHS | Adobe After Effects Tutorial', channel: '7 Minute AE Tutorials' },
    takeaways: [
      'Trim paths animates a stroke from 0-100%, which is the cleanest way to draw attention to a line or a route.',
      'Keep stroke widths consistent with your brand system; 2-6 px at 1080p reads as "designed", 20 px reads as "default".',
      'Use round caps and joins for friendly brands, butt caps for technical or financial ones — small choice, strong signal.',
    ],
    body: [
      'Shape layers are vector graphics that live inside After Effects: rectangles, ellipses, custom paths and multi-shape groups. Because they are math rather than pixels, they scale cleanly from a phone screen to a billboard.',
      'Trim paths is the star. Set start at 0% and end at 0%, keyframe end to 100%, and a line draws itself. Reverse the direction for exits, and offset the start to make a travelling dash for a border or a progress indicator.',
      'For maps and routes — a very common Lagos fintech and logistics request — draw the route as a single open path, trim-path it, and add a small dot parented to the path with a matching keyframe. It reads instantly and takes ten minutes once you know it.',
      'Keep a "shapes" project file of the components you rebuild constantly: arrows, checks, crosses, loading rings, price ticks. Reuse is how a freelancer ships three jobs a week without working nights.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Trim paths draws a line from zero to a hundred percent. That is the whole trick.', es: 'Trim paths dibuja una línea del 0 al 100 por ciento.', fr: 'Trim paths dessine une ligne de 0 à 100 %.', yo: 'Trim paths ń ya ìlà láti 0 dé 100.' },
      { time: '02:50', seconds: 170, en: 'Round caps feel friendly. Butt caps feel technical. Choose on purpose.', es: 'Extremos redondos son amables; rectos, técnicos.', fr: 'Extrémités rondes : amical. Droites : technique.', yo: 'Ìparí yíyí jẹ́ ọ̀rẹ́; ìparí tààrà jẹ́ ẹ̀rọ.' },
    ],
    quiz: [
      { prompt: 'What does trim paths animate?', options: ['Colour', 'The visible portion of a stroke', 'The layer order', 'The audio'], correctIndex: 1, explanation: 'Start/end percentages draw a line.' },
      { prompt: 'Which stroke reads friendlier for a consumer brand?', options: ['Round caps and joins', 'Very thick butt caps', 'No stroke', 'Dashed only'], correctIndex: 0, explanation: 'Round is softer.' },
    ],
  },
  {
    id: 'ani-111', moduleId: 'an-m3', minutes: 24,
    title: 'Level 2 · Masks and Track Mattes',
    summary: 'Hiding and revealing: the technique behind every reveal, wipe and "text appears from behind the object" shot you have seen.',
    video: { id: 'VWkS1vcs0Wk', title: 'Why YOU Need Mattes in After Effects', channel: 'Ben Marriott' },
    takeaways: [
      'A mask lives on a layer; a track matte uses another layer to decide visibility. Mattes are more flexible for complex reveals.',
      'Feather your mask a few pixels or the edge will read as a cut-out, not as light.',
      'Animate the matte layer, not twenty individual elements — that is how a reveal stays editable.',
    ],
    body: [
      'Every reveal is the same idea: something you cannot see is revealed by a shape that moves. A mask draws that shape on the layer itself; a track matte borrows another layer as the stencil, which means you can animate the stencil independently and reuse it.',
      'The most useful pattern for product work is the wipe: a solid shape sweeps across the frame, revealing the product shot behind it. Keep the sweep speed consistent with your entrance easing and add a 5-10% overshoot so it does not feel like a slider.',
      'Feathering is the detail that sells it. A 2-4 px feather at 1080p makes the edge feel like focus; zero feather looks like a paper cut. But do not overdo it — heavy feather on a sharp brand animation looks like a mistake.',
      'Watch out for alpha: half your deliverables (MP4) cannot carry transparency. If the client needs an overlay for their editor, deliver ProRes 4444 or a PNG sequence and say so in the handover notes.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'A mask lives on the layer. A matte borrows another layer as the stencil.', es: 'Una máscara vive en la capa; un matte usa otra capa.', fr: 'Un masque vit sur le calque ; un matte emprunte un autre calque.', yo: 'Mask wà lórí layer; matte máa ń lo layer mìíràn.' },
      { time: '04:20', seconds: 260, en: 'Feather two to four pixels or it looks like a paper cut-out.', es: 'Difumina dos a cuatro píxeles o parece un recorte.', fr: 'Adoucissez de deux à quatre pixels, sinon cela fait découpe.', yo: 'Ẹ̀yà díẹ̀ ni kí ó rọ̀, bí kò ṣe bẹ́ẹ̀ yóò dà bí ìgé.' },
    ],
    quiz: [
      { prompt: 'What is the difference between a mask and a track matte?', options: ['No difference', 'A mask is on the layer; a matte uses another layer as a stencil', 'Masks are only for video', 'Mattes cannot be animated'], correctIndex: 1, explanation: 'Mattes are separate stencils.' },
      { prompt: 'Which deliverable can carry transparency?', options: ['MP4 H.264', 'ProRes 4444 or a PNG sequence', 'GIF only', 'JPEG'], correctIndex: 1, explanation: 'MP4 has no alpha channel.' },
    ],
  },
  {
    id: 'ani-112', moduleId: 'an-m3', minutes: 22,
    title: 'Level 2 · Text Animation People Do Not Skip Past',
    summary: 'Reveals, per-character offsets and readable timing. Most text animation fails because it delays the reading, not because it looks bad.',
    video: { id: 'EJQ6hIDwmw4', title: 'The BEST Text Animations in After Effects | Tutorial', channel: '7 Minute AE Tutorials' },
    takeaways: [
      'Keep the whole text animation under half a second when the words matter; if it takes longer, animate the container instead.',
      'Offset characters by 1-3 frames, not by 10, or the sentence arrives as a pile of letters instead of a message.',
      'Animate in, hold long, animate out quickly — reading time is the part viewers actually need.',
    ],
    body: [
      'Text animation has one job: get words on screen fast enough to read, and let them leave without the viewer waiting. The failure mode is a two-second cascading reveal on a headline that could have been readable in 200 ms.',
      'After Effects text animators give you per-character control without keyframing each letter: add an animator for position, scale or opacity, set the range selector, and offset the start. Three properties cover 90% of brand typography work.',
      'Match the motion to the meaning. Prices should land hard (no easing, quick scale), soft statements should float up, and warnings should appear instantly. If the motion contradicts the words, viewers feel uneasy and cannot say why.',
      'Then read it on a phone at arm\u2019s length. Legibility at that distance is the actual test, not how it looks on a 27-inch monitor at 8% zoom.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'If the words matter, get them on screen in under half a second.', es: 'Si las palabras importan, ponlas en menos de medio segundo.', fr: 'Si les mots comptent, affichez-les en moins d\u2019une demi-seconde.', yo: 'Tí ọ̀rọ̀ bá ṣe pàtàkì, fi wọ́n hàn kíákíá.' },
      { time: '03:40', seconds: 220, en: 'Offset letters by one to three frames. Ten is a slideshow.', es: 'Desfasa las letras uno a tres fotogramas.', fr: 'Décalez les lettres de une à trois images.', yo: 'Yí ààyè lẹ́tà padà ní férémù mẹ́ta.' },
    ],
    quiz: [
      { prompt: 'How long should a headline reveal take when the words matter?', options: ['Two seconds', 'Under about half a second', 'Four seconds', 'As long as the music'], correctIndex: 1, explanation: 'Reading time is the priority.' },
      { prompt: 'What is a sensible per-character offset?', options: ['1-3 frames', '10 frames', 'Half a second each', 'One second each'], correctIndex: 0, explanation: 'Small offsets read as one movement.' },
    ],
  },
];
