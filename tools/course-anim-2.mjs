// Animation — modules 4-6 (lessons 113-123)
export const ANIM2 = [
  {
    id: 'ani-113', moduleId: 'an-m4', minutes: 24,
    title: 'Level 3 · Logo Animation and the Brand Idents Clients Buy',
    summary: 'The five-second piece that gets requested most often: reveal, resolve, and land on the brand mark without gimmicks.',
    video: { id: 'Iqhm_TESuf4', title: 'How to Animate a Logo - Common Techniques in After Effects', channel: 'Animation Explained' },
    takeaways: [
      'Deliver three lengths from one build: 2 s sting, 5 s ident, 10 s opener. Clients buy sets, not files.',
      'Respect the logo\u2019s own geometry — animating along its shapes always beats a generic spin or scale.',
      'End on a still hold of at least half a second so the mark registers; an ident that ends instantly feels cut off.',
    ],
    body: [
      'A logo animation is a promise about the brand\u2019s personality in motion. A bank wants calm, precise reveals; a fashion label wants confidence and a little arrogance; a delivery startup wants speed and warmth. Decide the adjective before you animate a single keyframe.',
      'The common techniques are worth knowing by name: mask reveal (drawn from a wipe), trim path draw-on for line-based marks, scale-and-settle for solid marks, and a simple camera move for 3D-looking ones. Build each as a reusable comp so the next client takes an afternoon.',
      'Sound is half of an ident and almost nobody in Lagos sells the sound. Learn to source one clean whoosh and one soft impact (free libraries, licensed), mix them under -12 dB, and offer the audio as a paid extra. It doubles perceived production value.',
      'Deliver a small package: 1080p and square versions, a version with and without sound, and a still frame of the end pose for their press kit. That last file gets you thanked more often than the animation itself.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Decide the adjective first: calm, confident, fast. Then animate.', es: 'Primero el adjetivo: calmado, seguro, rápido.', fr: 'Choisissez d\u2019abord l\u2019adjectif : calme, sûr, rapide.', yo: 'Kọ́kọ́ pinnu ìwà: tí ó balẹ̀, tí ó lágbára, tí ó yára.' },
      { time: '03:30', seconds: 210, en: 'Hold the final frame for half a second. An ident that ends instantly feels cut off.', es: 'Mantén el último cuadro medio segundo.', fr: 'Tenez la dernière image une demi-seconde.', yo: 'Dúró lórí àwòrán ìkẹyìn fún ìlàjì kan.' },
    ],
    quiz: [
      { prompt: 'What should you decide before animating a logo?', options: ['The render engine', 'The brand personality you are expressing', 'The font licence', 'The music genre'], correctIndex: 1, explanation: 'Motion serves personality.' },
      { prompt: 'Why hold the final frame?', options: ['To pad the runtime', 'So the mark registers before the cut', 'To avoid colour banding', 'To sync audio'], correctIndex: 1, explanation: 'Instant endings feel cut off.' },
    ],
  },
  {
    id: 'ani-114', moduleId: 'an-m4', minutes: 22,
    title: 'Level 3 · Kinetic Typography That Still Reads',
    summary: 'Animated words for adverts, lyric videos and social hooks — with the reading-speed discipline most reels ignore.',
    video: { id: '4vLwhXY0ZRw', title: 'Typography Motion Graphics Animation in After Effects - After Effects Tutorial Kinetic Typography #4', channel: 'Motion Nations' },
    takeaways: [
      'Cut on meaning, not on the beat only: the word that matters should be on screen when the sound lands.',
      'Keep the frame under three visual elements; kinetic type fails when type, image and motion compete.',
      'Set the type at brand sizes and do not scale below 60% of the frame height on vertical video.',
    ],
    body: [
      'Kinetic typography is type as the picture. The rules of layout still apply: contrast, hierarchy, and a consistent grid — movement is an extra layer on top, not a replacement for composition.',
      'The practical method that survives client review: write the sentence, break it into beats, assign one dominant word per beat, design three or four reusable layouts, then animate transitions between them. Clients can follow that, and you can rebuild it in an hour when they change the copy.',
      'Vertical is the format that pays now: 1080x1920, safe margins of 120 px top and bottom for platform chrome, and captions of your own for the 80% who watch on mute.',
      'Finally, test with the sound off and with the sound on. Both must work. If it only works with audio, it is a music visualiser, not a commercial.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Cut on meaning, not only on the beat.', es: 'Corta por significado, no solo por el ritmo.', fr: 'Coupez sur le sens, pas seulement sur le rythme.', yo: 'Gé e ní ìbámu pẹ̀lú ìtumọ̀, kì í ṣe ìlù nìkan.' },
      { time: '05:00', seconds: 300, en: 'Test with sound off. Most viewers watch on mute.', es: 'Prueba sin sonido: la mayoría mira en silencio.', fr: 'Testez sans son : la plupart regardent en silence.', yo: 'Dánwò láìsí ohùn: ọ̀pọ̀ ènìyàn ń wò ó láìsí ohùn.' },
    ],
    quiz: [
      { prompt: 'Why test with sound off?', options: ['Audio is optional', 'Most social viewers watch on mute', 'It exports faster', 'To check colour'], correctIndex: 1, explanation: 'Silent viewing is the default.' },
      { prompt: 'How many competing visual elements should a kinetic type frame carry?', options: ['As many as fit', 'Under three', 'Exactly one always', 'Ten'], correctIndex: 1, explanation: 'Competing elements destroy reading.' },
    ],
  },
  {
    id: 'ani-115', moduleId: 'an-m4', minutes: 24,
    title: 'Level 3 · Lottie: Animation That Ships Inside an App',
    summary: 'The format that replaces GIF on the web and in mobile apps — small, sharp, and interactive. Exporting it well is a specific skill.',
    video: { id: 'AGsOY4id6CA', title: 'Making a simple Lottie animation (json) with After Effects and Bodymovin', channel: 'Minh Pham' },
    takeaways: [
      'Lottie is JSON, not video: it renders live, stays sharp at any size and is often 10-50x smaller than a GIF.',
      'Only certain After Effects features survive export — no effects like blurs or third-party plugins unless supported.',
      'Design for the target size from the start and check the JSON in a Lottie player before you tell the client it is ready.',
    ],
    body: [
      'A Lottie file is a description of shapes and their movement. Because the phone draws it in real time, a loading spinner stays crisp on every screen and costs a fraction of a video. This is why product teams pay for it.',
      'The catch is compatibility. Track mattes, gradients, strokes, and shape animations translate well; complex effects, expressions in some cases, and video footage do not. Test the export in a player and look for missing pieces before the client sees it.',
      'Keep the file lean: flatten unnecessary groups, avoid enormous numbers of keyframes on hidden properties, and target under a couple of hundred kilobytes for anything on a mobile home screen. Weight is the whole reason Lottie exists.',
      'Package it for developers properly: the JSON, a preview GIF or video of what it should look like, the intended pixel size, loop behaviour and any colour variables they should be able to change. That handover is what makes them hire you again.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Lottie is a description of shapes, not video. The app draws it live.', es: 'Lottie describe formas, no es vídeo: la app lo dibuja.', fr: 'Lottie décrit des formes, ce n\u2019est pas une vidéo.', yo: 'Lottie ṣàlàyé àwọn àpẹrẹ, kì í ṣe fídíò.' },
      { time: '04:20', seconds: 260, en: 'Effects that export fine: shapes, strokes, mattes. Blurs and plugins: expect trouble.', es: 'Formas y trazos exportan bien; desenfoques y plugins, no.', fr: 'Formes, traits et mattes passent bien ; flous et plugins, non.', yo: 'Àwọn àpẹrẹ àti ìlà máa ń lọ dáadáa.' },
    ],
    quiz: [
      { prompt: 'Why is Lottie often better than a GIF?', options: ['It has better colours only', 'It renders live, stays sharp and is far smaller', 'It loops more', 'It supports audio'], correctIndex: 1, explanation: 'Vector description, tiny weight.' },
      { prompt: 'What usually breaks in a Lottie export?', options: ['Shape layers', 'Blurs and unsupported effects or plugins', 'Strokes', 'Keyframes'], correctIndex: 1, explanation: 'Only supported features translate.' },
    ],
  },
  {
    id: 'ani-116', moduleId: 'an-m4', minutes: 24,
    title: 'Level 3 · Script and Storyboard Before You Animate',
    summary: 'The cheap hour that saves a week: one sentence, six panels, and a clear idea of what the viewer should understand when it ends.',
    video: { id: 'KB2-3v3ekwI', title: 'How to Write a Script & Storyboard for Animation', channel: 'TipTut' },
    takeaways: [
      'Write the one sentence the viewer must understand at the end. If you cannot, the animation is not ready to start.',
      'Storyboard six to eight panels with rough shapes; details come later and cost time now.',
      'Get the client to approve the storyboard in writing — this is where scope arguments are won.',
    ],
    body: [
      'Most rework on explainer jobs comes from skipping the script. If the animation is beautiful but the client wanted a different sentence, you rebuilt a week of work for free.',
      'The method: state the outcome, write the narration or on-screen copy first, then break it into beats. Each beat becomes a panel. Six panels of rough rectangles and arrows will communicate better than one polished frame that locks you in.',
      'Include timings on the storyboard. "0:00-0:03 problem, 0:03-0:08 product, 0:08-0:12 proof, 0:12-0:15 call to action" — the client can feel the pacing, and you have a schedule to hold yourself to.',
      'Get a written approval, even if it is a WhatsApp message saying "yes, go ahead". In freelance practice, a screenshot of that message settles every later argument about scope.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Write the one sentence the viewer must understand. Then animate it.', es: 'Escribe la frase que el espectador debe entender.', fr: 'Écrivez la phrase que le spectateur doit comprendre.', yo: 'Kọ gbólóhùn kan tí olùwò yóò yé.' },
      { time: '04:10', seconds: 250, en: 'Six rough panels beat one polished frame you cannot change.', es: 'Seis paneles simples valen más que un cuadro pulido.', fr: 'Six panneaux bruts valent mieux qu\u2019une image finie.', yo: 'Pánẹ́ẹ̀lù mẹ́fà tí ó rọrùn dára jù.' },
    ],
    quiz: [
      { prompt: 'What must exist before you animate?', options: ['The music', 'The one sentence the viewer should understand', 'The final colour grade', 'A 3D model'], correctIndex: 1, explanation: 'Clarity before craft.' },
      { prompt: 'Why get written storyboard approval?', options: ['For the portfolio', 'It settles later scope arguments', 'It speeds rendering', 'It is legally required in Lagos'], correctIndex: 1, explanation: 'Scope protection.' },
    ],
  },
  {
    id: 'ani-117', moduleId: 'an-m5', minutes: 28,
    title: 'Level 3 · Rigging a Character (DUIK Angela Jumpstart)',
    summary: 'Bones, controllers and IK: how a flat drawing becomes something you can pose like a puppet without redrawing it.',
    video: { id: 'Y0RRBVnn2MA', title: 'DUIK Angela Jumpstart \\\\ Complete Beginner\'s Guide', channel: 'Jake In Motion' },
    takeaways: [
      'A rig is a skeleton of bones plus controllers; the drawing is attached once and then posed, never redrawn.',
      'Build the rig facing forward and simple first — every extra control is a thing that can break.',
      'Name and colour-code controllers in the same order as your animation workflow so hand-offs are possible.',
    ],
    body: [
      'Rigging turns an illustration into a puppet. You place bones inside the limbs, bind the artwork to them, and add controllers so that grabbing a wrist moves the arm the way a wrist should move.',
      'DUIK is free and remains the most common rigging toolkit in After Effects work. Angela improved the workflow: you place a skeleton on a character, auto-rig, and get IK controls that keep hands and feet where you put them while the body moves.',
      'Start with a character that has clear separated limbs — arms and legs on their own layers. A flat single-layer drawing cannot bend; splitting it is part of the job, and clients rarely send it that way.',
      'Limit yourself to the controls you need for the shot. A rig with ninety controls looks impressive and makes one animation impossible to finish; a rig with eight that does the walk and wave is a shipped job.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'A rig is a skeleton; the drawing is bound once and then posed.', es: 'Un rig es un esqueleto; el dibujo se ata una vez.', fr: 'Un rig est un squelette ; le dessin est lié une fois.', yo: 'Rig jẹ́ egungun; àwòrán ni a so mọ́ ọn lẹ́ẹ̀kan.' },
      { time: '07:40', seconds: 460, en: 'Separate the limbs onto their own layers. One flat layer cannot bend.', es: 'Separa las extremidades en sus propias capas.', fr: 'Séparez les membres sur leurs propres calques.', yo: 'Ya ẹ̀sẹ̀ àti ọwọ́ sọ́tọ̀ sí layer ara wọn.' },
    ],
    quiz: [
      { prompt: 'What is a rig?', options: ['A render preset', 'A skeleton and controllers that pose the artwork', 'A colour palette', 'An audio track'], correctIndex: 1, explanation: 'Bones plus controllers.' },
      { prompt: 'What does a character need before rigging?', options: ['A name', 'Limbs on separate layers', 'A background', 'A logo'], correctIndex: 1, explanation: 'Separate parts can bend.' },
    ],
  },
  {
    id: 'ani-118', moduleId: 'an-m5', minutes: 20,
    title: 'Level 3 · Walk Cycles and Pose-to-Pose Animation',
    summary: 'The four poses of a walk, why the contact frame matters, and how to make a character move like it has weight instead of sliding.',
    video: { id: '2y6aVz0Acx0', title: 'ALAN BECKER - Animating Walk Cycles', channel: 'AlanBeckerTutorials' },
    takeaways: [
      'A walk is four poses repeated: contact, down, passing, up. Get the contact right and the rest follows.',
      'The hips are the engine: they rise and fall twice per cycle, and that bounce is what stops the slide.',
      'Copy from filmed reference of a real walk before you invent a stylised one.',
    ],
    body: [
      'The classic walk cycle is 12 or 24 frames of four key poses on each leg, mirrored. Contact frames are where the feet touch, down is the weight transfer, passing is the middle, up is the push-off. Loop those and the character walks.',
      'The reason amateur walks slide is missing vertical movement. The body rises on the passing pose and drops on the contact, so the weight transfer reads. Add a slight arm swing in opposition to the legs and the whole thing comes alive with almost no extra work.',
      'Film yourself walking past the phone and step through it. Copy the timing of your own contact-to-contact before you try to make a cartoon walk — reference first, style second.',
      'For clients, walks are usually part of an explainer or a mascot spot. Build one walk you are proud of, save it as a reusable comp, and reuse it with new characters. That is how a two-person studio ships.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Contact, down, passing, up. Four poses, mirrored, looped.', es: 'Contacto, abajo, paso, arriba. Cuatro poses en bucle.', fr: 'Contact, bas, passage, haut. Quatre poses en boucle.', yo: 'Ìfọwọ́kan, ìsàlẹ̀, ìkọjá, òkè. Ìdúró mẹ́rin.' },
      { time: '03:00', seconds: 180, en: 'The hips rise and fall twice per cycle. Without that, the walk slides.', es: 'Las caderas suben y bajan dos veces por ciclo.', fr: 'Les hanches montent et descendent deux fois par cycle.', yo: 'Ìbàdí á gòkè á sì sọ̀kalẹ̀ lẹ́ẹ̀mejì.' },
    ],
    quiz: [
      { prompt: 'What are the four poses of a walk?', options: ['Start, middle, end, loop', 'Contact, down, passing, up', 'Left, right, forward, back', 'Idle, step, jump, land'], correctIndex: 1, explanation: 'The classic cycle.' },
      { prompt: 'What makes a walk look like it is sliding?', options: ['Too many frames', 'Missing hip rise and fall', 'No shadows', 'Wrong colours'], correctIndex: 1, explanation: 'No weight transfer.' },
    ],
  },
  {
    id: 'ani-119', moduleId: 'an-m5', minutes: 22,
    title: 'Level 3 · 2D Character Motion with the Puppet Pin Tool',
    summary: 'When you have an illustration, not a rig: bend it believably with pins, and know when a rig would be faster.',
    video: { id: 'Vu3RHRnoRM4', title: 'Character Animation Tutorial in After Effects | Puppet Pin Tool', channel: 'Smertimba Graphics' },
    takeaways: [
      'Puppet pins deform a drawing in place — perfect for a small logo mascot, wrong for a 30-second performance.',
      'Place pins at joints and edges, then animate the pins, not the artwork.',
      'Bake and simplify before hand-off; puppet deformation can be heavy to preview on a laptop.',
    ],
    body: [
      'The puppet pin tool lets you pin parts of an illustration and drag others, so a flat drawing bends as though it had joints. It is fast, forgiving, and ideal for a waving mascot or a logo character with small movement.',
      'The limits show up quickly: deep deformation warps the artwork, overlaps break, and the more pins you add the slower the scene. If the shot needs a walk, a lean, and a head turn, spend the extra hour on a proper rig.',
      'Practical workflow: duplicate the artwork layer for safety, add a mesh with a low number of triangles, place pins at the joints, then animate with the pins selected so you never accidentally move the whole character.',
      'Deliver the file cleanly — baked deformation or a pre-render if the client only needs the video. Sending an editable puppet project to a client with a weaker laptop is how you get remembered as difficult.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Pins deform the drawing in place. Great for a mascot, wrong for a performance.', es: 'Los pines deforman el dibujo; ideal para una mascota.', fr: 'Les épingles déforment le dessin : parfait pour une mascotte.', yo: 'Pín máa ń yí àwòrán padà. Ó dára fún mascot.' },
      { time: '04:00', seconds: 240, en: 'Fewer pins is faster and cleaner. Add them at joints only.', es: 'Menos pines es más limpio: solo en las articulaciones.', fr: 'Moins d\u2019épingles, plus propre : aux articulations seulement.', yo: 'Pín díẹ̀ ni ó dára jù. Fi wọ́n sí oríìkè.' },
    ],
    quiz: [
      { prompt: 'When is the puppet pin tool the right choice?', options: ['Long character performances', 'Small movements on a flat illustration or mascot', '3D scenes', 'Text animation'], correctIndex: 1, explanation: 'Short, local deformation.' },
      { prompt: 'Where should pins go?', options: ['Randomly', 'At joints and edges', 'Only in the centre', 'On the background'], correctIndex: 1, explanation: 'Joints make bending believable.' },
    ],
  },
  {
    id: 'ani-120', moduleId: 'an-m5', minutes: 26,
    title: 'Level 3 · Blender Basics: 3D That Earns Its Place',
    summary: 'When a 3D camera move beats 2D faking, and the smallest Blender workflow that produces a usable product shot.',
    video: { id: 'CBJp82tlR3M', title: 'Animation for Beginners! (Blender Tutorial)', channel: 'Ryan King Art' },
    takeaways: [
      'Use 3D when parallax and real depth sell the product — a phone rotating, a box opening, a camera flying past text.',
      'Learn four things: navigation, object transforms, keyframes in the timeline, and rendering a still.',
      'Rendering is the bottleneck: test at low samples, then raise quality only for the final frames you need.',
    ],
    body: [
      'Blender is free, runs on modest hardware, and produces the kind of depth a 2D composition has to fake with layers. For product shots — a branded box, a phone, a bottle — it is often faster than convincing 2D parallax.',
      'The minimum vocabulary: orbit and pan the view, add and transform objects, set a keyframe in the timeline, set the camera, and render. That is enough for a ten-second turntable, which is a real paid deliverable.',
      'Lighting matters more than modelling for beginners. One key light, one fill and a plain backdrop will make a simple cube look professional, while a detailed model with flat lighting looks like a mistake.',
      'Plan render time honestly: a 10-second animation at 24 fps is 240 frames, and each frame may take minutes. Render a still first, confirm the look, then batch the animation overnight instead of discovering the cost at 5 p.m.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Use 3D when depth is the point. Do not use it because it looks impressive.', es: 'Usa 3D cuando la profundidad es el punto.', fr: 'Utilisez la 3D quand la profondeur est le sujet.', yo: 'Lo 3D nígbà tí ìjìn bá ṣe pàtàkì.' },
      { time: '06:00', seconds: 360, en: 'One key light, one fill and a plain backdrop beats a detailed model badly lit.', es: 'Una luz principal y un relleno superan a un modelo detallado mal iluminado.', fr: 'Une lumière clé, un fill et un fond simple valent mieux.', yo: 'Ìmọ́lẹ̀ méjì tó tọ́ dára ju model tí kò ní ìmọ́lẹ̀.' },
    ],
    quiz: [
      { prompt: 'When is 3D the right call?', options: ['Always', 'When real depth and parallax sell the idea', 'Only for games', 'When you have no time'], correctIndex: 1, explanation: 'Depth must earn the cost.' },
      { prompt: 'What makes simple 3D look professional?', options: ['More polygons', 'Good lighting on a plain backdrop', 'Longer renders', 'Motion blur'], correctIndex: 1, explanation: 'Lighting carries the look.' },
    ],
  },
  {
    id: 'ani-121', moduleId: 'an-m6', minutes: 20,
    title: 'Level 4 · Sound Design and Sync',
    summary: 'Sound is 40% of how motion feels and the cheapest upgrade to your work: whooshes, impacts, ticks — placed, not dumped.',
    video: { id: 'VsO9PjTa0b0', title: 'Sound Design 101 For Motion Graphics Artists : Part 1', channel: 'MoGraph Mentor' },
    takeaways: [
      'Layer three things per moment: a transient (tick, click), a body (whoosh, tone) and an ambience if needed.',
      'Sync to the frame, not approximately — one frame late is visible and reads as careless.',
      'Mix so the animation leads: the sound supports the movement instead of announcing itself.',
    ],
    body: [
      'Watch your animation muted, then with a single whoosh under the main move. The same file feels twice as expensive. Sound gives the eye cues about weight and impact that a flat render cannot.',
      'A practical layering: a short high transient at the start of the move, a whoosh through the travel, a low thud or tone on the landing. Drag the audio to the exact frame — zoom in, and nudge with the arrow keys until the peak of the waveform sits on the contact frame.',
      'Levels matter more than library quality. Keep music under about -18 LUFS-ish for social, effects peaking around -6 dB, and never let a whoosh become the loudest thing in the piece. If the client says "the sound is too loud", you were 6 dB over.',
      'Licensing is part of the job: use free libraries whose terms allow commercial use (and note them), or buy a small pack. An unlicensed track on a client advert is a liability you cannot afford to hand over.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Three layers per moment: a tick, a whoosh, a thud.', es: 'Tres capas por momento: un toque, un silbido, un golpe.', fr: 'Trois couches par moment : un clic, un souffle, un impact.', yo: 'Ìpele mẹ́ta fún ìṣẹ̀lẹ̀ kọ̀ọ̀kan.' },
      { time: '03:40', seconds: 220, en: 'One frame late is visible. Snap the waveform peak to the contact.', es: 'Un fotograma tarde se nota.', fr: 'Une image de retard se voit.', yo: 'Férémù kan tí ó pẹ́ yóò hàn.' },
    ],
    quiz: [
      { prompt: 'What three layers make a good impact moment?', options: ['Bass, voice, music', 'Transient, body, ambience', 'Echo, reverb, delay', 'Only music'], correctIndex: 1, explanation: 'Tick, whoosh, thud.' },
      { prompt: 'Why check licences on sound effects?', options: ['For file size', 'Unlicensed audio is a legal liability for the client', 'They sound better', 'To credit yourself'], correctIndex: 1, explanation: 'Commercial use needs permission.' },
    ],
  },
  {
    id: 'ani-122', moduleId: 'an-m6', minutes: 22,
    title: 'Level 4 · The Three Finishing Touches That Make It Look Paid',
    summary: 'Motion blur, grain and a hint of chromatic separation. Small, tasteful, and the difference between a test render and a delivery.',
    video: { id: 'M7Ml1KoO4jY', title: '3 Finishing Touches In After Effects That Will Make Your Projects Look Better Than Ever!', channel: 'Motion Science' },
    takeaways: [
      'Motion blur on, but sampled properly; a stuttering blur is worse than none.',
      'A light grain (2-5%) unifies CG elements and hides banding in gradients — especially on compressed social video.',
      'Add one emphasised detail per piece, not five. Restraint is the difference between polish and noise.',
    ],
    body: [
      'Finishing is not decoration; it is convincing the brain that what it sees belongs together. A pure white background, perfectly smooth CG gradient and razor-sharp edges look synthetic because nothing in the world looks like that.',
      'Motion blur comes from real shutter behaviour. Enable it on the composition and on layers that move fast, then check the render at full resolution — cheap blur during animation preview hides problems that appear in the export.',
      'Grain is your friend on compressed platforms. A very light noise layer at 2-5% opacity prevents banding when a dark gradient is re-compressed by Instagram, and it makes 3D and 2D elements feel like they were shot together.',
      'Then apply the discipline: one accent per piece. A subtle vignette or a slight chromatic offset on the one hero move, used once. When a portfolio piece has five effects, viewers remember the effects and not the product.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Perfectly clean renders look fake. Grain and blur make it believable.', es: 'Los renders limpios parecen falsos.', fr: 'Un rendu trop propre paraît faux.', yo: 'Àwòrán tí ó mọ́ jọ jẹ́ èyí tí kò gidi.' },
      { time: '04:30', seconds: 270, en: 'One accent per piece. Five effects means nobody remembers the product.', es: 'Un acento por pieza; cinco efectos borran el producto.', fr: 'Un seul accent par pièce. Cinq effets effacent le produit.', yo: 'Àmì kan ṣoṣo fún iṣẹ́ kọ̀ọ̀kan.' },
    ],
    quiz: [
      { prompt: 'Why is very light grain useful on social video?', options: ['It adds vintage style', 'It hides banding after re-compression', 'It speeds encoding', 'It fixes audio'], correctIndex: 1, explanation: 'Banding is a compression artefact.' },
      { prompt: 'How many emphasis effects should a polished piece use?', options: ['As many as possible', 'One', 'Five minimum', 'Ten'], correctIndex: 1, explanation: 'Restraint reads as professional.' },
    ],
  },
  {
    id: 'ani-123', moduleId: 'an-m6', minutes: 20,
    title: 'Level 4 · Colour: Consistency Across Shots and Screens',
    summary: 'Brand colours drift between monitors, phones and platforms. Here is how to keep the piece looking the same everywhere.',
    video: { id: 'jK_nYq4ZpgY', title: 'How to Color Grade in DaVinci Resolve for Beginners!', channel: 'Think Media' },
    takeaways: [
      'Work in a defined colour space and export the same one; conversions done badly are the usual cause of dull or oversaturated delivery.',
      'Grade for skin tone first if there are people, then match brand colours against a physical reference (a printed swatch or a hex chart).',
      'Check the final on a phone. That is the screen 90% of your viewers will use.',
    ],
    body: [
      'Colour problems show up as complaints like "the orange does not look like our orange". The cause is usually a chain of unmanaged conversions: a ProRes clip from a camera, a JPEG logo in sRGB, an export in Rec.709 viewed on a phone in HDR mode.',
      'The safe workflow is boring: pick one working space (Rec.709 for social video), keep brand assets as hex values, and build colour from those values rather than eyedropping a screenshot. For video footage, correct exposure first, then match shots to each other.',
      'Grading animation is easier than grading footage because you control the source. So the real work is consistency: the same red in every scene, the same shadow tint in the background, the same black level in every frame.',
      'Finally, look at the export on a cheap Android phone with the brightness in the middle. If the text still reads and the brand colour still looks like the brand, the job is done.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Brand colour drift comes from unmanaged conversions, not bad taste.', es: 'La deriva de color viene de conversiones sin gestionar.', fr: 'La dérive des couleurs vient de conversions non gérées.', yo: 'Ìyàtọ̀ àwọ̀ máa ń wá látàrí ìyípadà tí a kò ṣàkóso.' },
      { time: '04:10', seconds: 250, en: 'Check the export on a cheap phone at mid brightness. That is the real screen.', es: 'Revisa el export en un teléfono barato.', fr: 'Vérifiez sur un téléphone bon marché.', yo: 'Yẹ̀wò ó lórí fọ́nù tí kò ní owó púpọ̀.' },
    ],
    quiz: [
      { prompt: 'What usually causes brand colour drift?', options: ['Bad design taste', 'Unmanaged colour-space conversions', 'Compression', 'Wrong fonts'], correctIndex: 1, explanation: 'Colour management, not aesthetics.' },
      { prompt: 'Which screen should you check the final on?', options: ['A calibrated reference monitor only', 'A phone, since that is where it will be watched', 'A projector', 'A TV'], correctIndex: 1, explanation: 'Meet the real viewing condition.' },
    ],
  },
];
