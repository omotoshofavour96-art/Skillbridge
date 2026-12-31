// Video Editing & Post-Production — modules 4-6 (lessons 113-124)
export const VE2 = [
  {
    id: 've-113', moduleId: 've-m4', minutes: 22,
    title: 'Level 3 · Correction Before Grading',
    summary: 'Two different jobs people confuse: correction makes the footage accurate, grading makes it feel like something.',
    video: { id: 'pAh83khT1no', title: 'Color Grading 101 - Everything You Need to Know', channel: 'Film Riot' },
    takeaways: [
      'Correction first: exposure, white balance, contrast. Until that is right, any look you apply is polishing a mistake.',
      'Grade for mood and consistency across shots, not per shot in isolation.',
      'Black and white points define contrast; skin tone is the reference you protect.',
    ],
    body: [
      'Correction is technical: is the white actually white, is the face exposed, is the black really black rather than milky grey. Grading is creative: warm or cold, filmic or clinical, saturated or muted. Doing them in that order is what separates a professional result from a filter.',
      'Start every shot by setting the white balance and exposure, then check the black and white points on the scopes rather than by eye — screens lie, especially cheap laptop panels. Once all your shots sit in the same corrected place, the grade becomes easy.',
      'For African skin tones this matters more than most tutorials admit. Mid-tone skin sits where a careless grade clips or turns orange. Sample the skin, keep it in a consistent place, and protect it while you push the rest of the frame.',
      'Then grade the piece as a whole: define one look for the video, apply it across the timeline, and check shot-to-shot consistency on a contact sheet of frames. Jumping from warm to cold scene to scene reads as carelessness.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Correct first, grade second. A look on wrong exposure is polishing a mistake.', es: 'Corrige primero y etalonа después.', fr: 'Corrigez d\u2019abord, étalonnez ensuite.', yo: 'Tún ṣe kí ó tó ṣe àwọ̀.' },
      { time: '04:40', seconds: 280, en: 'Protect skin tone above all. It is what viewers judge the image by.', es: 'Protege el tono de piel por encima de todo.', fr: 'Protégez le teint avant tout.', yo: 'Dáàbò bo àwọ̀ ara ju gbogbo nǹkan lọ.' },
    ],
    quiz: [
      { prompt: 'What comes before grading?', options: ['Transitions', 'Correction: exposure, white balance, contrast', 'Music', 'Titles'], correctIndex: 1, explanation: 'Accuracy before mood.' },
      { prompt: 'Which reference should you protect in a grade?', options: ['The sky', 'Skin tone', 'The logo colour', 'The black bars'], correctIndex: 1, explanation: 'Faces carry the image.' },
    ],
  },
  {
    id: 've-114', moduleId: 've-m4', minutes: 22,
    title: 'Level 3 · Reading Scopes Like a Colourist',
    summary: 'Waveform, parade, vectorscope: what each one tells you that your eyes cannot, and the three numbers to check on every shot.',
    video: { id: 'IwqucXqb2zY', title: 'How to use resolve SCOPES - In-depth with a Pro Colourist', channel: 'Darren Mostyn' },
    takeaways: [
      'The waveform shows brightness per channel: keep highlight detail below the top line and blacks above the floor.',
      'The vectorscope shows hue and saturation: skin should sit on the skin-tone line regardless of the person\u2019s complexion.',
      'Use scopes to match shots, then switch back to your eyes — scopes prevent errors, they do not create looks.',
    ],
    body: [
      'Scopes remove guesswork. A waveform is a graph of brightness across the image: if the highlights touch the very top, detail is gone; if the blacks float above the bottom, the image looks washed out. That is a fact you cannot see reliably on an uncalibrated screen.',
      'The parade view splits the waveform into red, green and blue, which makes colour casts obvious: when blue sits higher than red and green in a neutral area, the shot is too cold. The vectorscope plots hue and saturation and shows whether skin tones are drifting towards orange or green.',
      'Three checks per shot: no clipping in the highlights, blacks sitting at the floor, skin on the skin line. Do that and every shot is usable; skip it and one blown-out forehead breaks the whole video on someone else\u2019s screen.',
      'Scopes are also the fastest way to match shots from different cameras or lighting conditions. Look at the same subject in two shots and match the waveform position of the face, then the overall levels. Consistency first, style second.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Scopes tell you what your eyes cannot: clipping, casts, skin drift.', es: 'Los osciloscopios muestran lo que tus ojos no ven.', fr: 'Les scopes montrent ce que vos yeux ne voient pas.', yo: 'Scope ń fi ohun tí ojú rẹ kò lè rí hàn.' },
      { time: '05:30', seconds: 330, en: 'Highlights below the top line, blacks on the floor, skin on the line.', es: 'Altas sin recorte, negros al suelo, piel en su línea.', fr: 'Hautes lumières sans écrêtage, noirs au plancher, peau sur la ligne.', yo: 'Ìmọ́lẹ̀ kò gbọdọ̀ tà, àwọ̀ dúdú ní ìsàlẹ̀.' },
    ],
    quiz: [
      { prompt: 'What does a waveform show?', options: ['Frame rate', 'Brightness levels across the image', 'Audio loudness', 'Bit depth'], correctIndex: 1, explanation: 'Levels, per channel.' },
      { prompt: 'What should you match first across shots?', options: ['Saturation', 'Levels and skin tone position', 'Grain', 'Vignette'], correctIndex: 1, explanation: 'Consistency before style.' },
    ],
  },
  {
    id: 've-115', moduleId: 've-m4', minutes: 22,
    title: 'Level 3 · Matching Shots From Different Cameras',
    summary: 'Phone footage next to a mirrorless camera, indoor next to outdoor: how to make one video look like one shoot.',
    video: { id: 'l3rOObH74TE', title: 'Learn to PRO Color MATCH Shots in 15 mins!', channel: 'Darren Mostyn' },
    takeaways: [
      'Match on a known reference — a face, a white shirt, a wall — rather than pushing sliders until it "looks fine".',
      'Set exposure and white balance per clip first, then copy one grade across the timeline.',
      'Grain, black level and contrast unify footage more than colour does.',
    ],
    body: [
      'Mixed footage is normal now: a client\u2019s phone clip, your camera, a screen recording, a stock shot. The viewer forgives colour differences less than they forgive grain or softness, so unify the basics first: black level, contrast and a light texture.',
      'Work in this order. Match the black point (so dark areas are equally dark), match the exposure of the key subject, match white balance using something neutral in frame, then match saturation gently. Push the "look" only after all four agree.',
      'For phone footage, avoid over-sharpening and HDR artefacts: reduce contrast slightly, lift the shadows, and add a uniform grain so it sits with the camera footage rather than glinting beside it. A tiny blur in the highlights also helps smartphones look less clinical.',
      'Test the match at small size. Play the sequence at 25% on screen: at that size, differences in texture and brightness are obvious and colour shifts are not. Fix texture first and the rest usually resolves.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Match black level, exposure, white balance, then colour. In that order.', es: 'Iguala negros, exposición, balance de blancos y luego color.', fr: 'Alignez noirs, exposition, balance des blancs, puis couleur.', yo: 'Dọ́gba àwọ̀ dúdú, ìmọ́lẹ̀, funfun, kí ó tó àwọ̀.' },
      { time: '04:20', seconds: 260, en: 'Grain and black level unify footage more than colour does.', es: 'El grano y los negros unifican más que el color.', fr: 'Le grain et les noirs unifient plus que la couleur.', yo: 'Grain àti àwọ̀ dúdú ń so fídíò pọ̀.' },
    ],
    quiz: [
      { prompt: 'What should be matched first?', options: ['Saturation', 'Black level and exposure', 'Grain', 'Vignette'], correctIndex: 1, explanation: 'Basics unify first.' },
      { prompt: 'Why add grain to phone footage?', options: ['To hide faces', 'So it matches camera footage texture', 'To increase file size', 'To fix audio'], correctIndex: 1, explanation: 'Texture consistency.' },
    ],
  },
  {
    id: 've-116', moduleId: 've-m4', minutes: 18,
    title: 'Level 3 · LUTs, Honestly',
    summary: 'A LUT is a saved equation, not a magic look. What it can and cannot do, and why applying one first is backwards.',
    video: { id: 'J9-NWVLrqkY', title: 'COLOR GRADING FOR BEGINNERS (How to use LUTS)', channel: 'Lizzie Peirce' },
    takeaways: [
      'A LUT maps input colours to output colours — it cannot recover information that is not there.',
      'Use conversion LUTs to normalise log footage, then grade with your own adjustments on top.',
      'A creative LUT applied to badly exposed footage produces a consistent-looking mistake.',
    ],
    body: [
      'LUT stands for lookup table. It is a saved set of colour conversions, which is why the same LUT looks wonderful on one clip and terrible on another: the input is different. It amplifies what you already have, including mistakes.',
      'There are two kinds. Technical LUTs convert camera log profiles into a normal viewing image, and those are genuinely useful — apply the right one and your footage is editable. Creative LUTs impose a look, and they work best as a light touch at the end of your grade, never at the beginning.',
      'The professional order: correct exposure and balance, apply the conversion LUT if the camera needs one, adjust contrast and skin, then optionally add a creative look at 30-60% strength. Stack three creative LUTs and you will get mud with clipped highlights.',
      'If a client sends you a "house LUT", ask which colour space it expects. Applying a LUT to the wrong input is the most common cause of the mysterious green or magenta cast that nobody in the edit can explain.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'A LUT converts colour. It cannot create detail that was never recorded.', es: 'Un LUT convierte color; no crea detalle.', fr: 'Un LUT convertit la couleur ; il ne crée pas de détail.', yo: 'LUT ń yí àwọ̀ padà; kò lè dá àlàyé tí kò sí.' },
      { time: '03:10', seconds: 190, en: 'Conversion LUT first, your own grade on top, creative look last at most 60%.', es: 'Primero el LUT técnico, luego tu etalonaje, el look al final.', fr: 'LUT technique d\u2019abord, votre étalonnage ensuite, le look à la fin.', yo: 'LUT ìmọ̀-ẹ̀rọ kọ́kọ́, àwọ̀ rẹ lẹ́yìn, look ní ìparí.' },
    ],
    quiz: [
      { prompt: 'What is a LUT?', options: ['An effect plugin', 'A saved colour conversion table', 'A codec', 'A camera profile file'], correctIndex: 1, explanation: 'Input to output mapping.' },
      { prompt: 'When should a creative LUT go on?', options: ['Before correction', 'After correction, at reduced strength', 'On the export', 'Never'], correctIndex: 1, explanation: 'Correct first, look last.' },
    ],
  },
  {
    id: 've-117', moduleId: 've-m5', minutes: 22,
    title: 'Level 3 · Audio Levels That Do Not Get Complaints',
    summary: 'Dialogue at -12 to -6 dB, music well under it, and why LUFS is the number platforms actually judge you by.',
    video: { id: 'sbCd91VG22w', title: 'Proper Audio Levels for Video Editors (Dialogue, Music & SFX Explained)', channel: 'Jason Yadlovski' },
    takeaways: [
      'Dialogue is the mix. Set it first, then place music and effects underneath it.',
      'Target around -14 LUFS integrated for most platforms; loud masters get turned down anyway.',
      'Peaks should stay below -1 dB, and never touch 0 dB — clipping is unrepairable.',
    ],
    body: [
      'Almost every "the audio is bad" complaint is a level problem, not a microphone problem. Dialogue that sits at -18 dB with music at -12 dB is a mix where the viewer turns up the volume to hear the words and then gets blasted by the music bed.',
      'Set dialogue to peak around -6 dB with average levels near -12 dB, then bring music in until you can just hear it under the voice — usually 12-18 dB below the dialogue. Effects sit between, and only the important ones come forward.',
      'Loudness (LUFS) is the measurement platforms use to normalise. Master around -14 LUFS integrated for YouTube and social; anything louder gets turned down and loses dynamics. If you deliver to a client who asks for "louder", explain normalisation and give them the loud version and the correct one.',
      'Check the mix on three things: phone speaker, earbuds, and laptop speakers. If the dialogue is intelligible on all three, the mix travels. A mix that only works on studio monitors is a mix for one room.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Dialogue first, music underneath. Never the other way round.', es: 'Primero el diálogo y la música debajo.', fr: 'Le dialogue d\u2019abord, la musique dessous.', yo: 'Ọ̀rọ̀-sísọ kọ́kọ́, orin ní ìsàlẹ̀.' },
      { time: '04:10', seconds: 250, en: 'Minus fourteen LUFS for social. Louder just gets turned down.', es: 'Menos catorce LUFS para redes; lo más alto se baja.', fr: 'Moins quatorze LUFS pour les réseaux ; le plus fort est baissé.', yo: 'LUFS -14 fún social; ohun tí ó ga jù ni wọ́n máa ń dín kù.' },
    ],
    quiz: [
      { prompt: 'What should be set first in a mix?', options: ['Music', 'Dialogue', 'Effects', 'Ambience'], correctIndex: 1, explanation: 'Dialogue is the mix.' },
      { prompt: 'Why not master louder than about -14 LUFS?', options: ['It sounds quieter', 'Platforms turn it down anyway and you lose dynamics', 'It breaks the codec', 'It causes clipping only'], correctIndex: 1, explanation: 'Normalisation defeats it.' },
    ],
  },
  {
    id: 've-118', moduleId: 've-m5', minutes: 20,
    title: 'Level 3 · Rescuing Bad Dialogue',
    summary: 'Noise reduction, hum removal and room tone: what you can fix, what you cannot, and when to ask for a reshoot.',
    video: { id: 'aCEZMnZZ1ns', title: 'Remove Background Noise in Premiere Pro', channel: 'Adobe Video' },
    takeaways: [
      'Denoise in small amounts: 20-40% removes hiss without turning the voice into a robot.',
      'Fix hum and rumble with a high-pass filter around 80-100 Hz before reaching for AI tools.',
      'Sometimes the honest answer is a reshoot or an ADR line — say it before the deadline, not after.',
    ],
    body: [
      'Most bad audio is one of four things: wind, traffic rumble, electrical hum, or echo. Each has a specific fix, and applying a general "AI enhance" to all of them is how voices end up sounding underwater.',
      'The order that works: a high-pass filter to remove rumble below the voice, a notch on a specific hum frequency (50 Hz in Nigeria, plus harmonics), gentle broadband denoise, then a small EQ cut in the muddy low-mid area. Finally compress lightly so quiet words stay audible.',
      'Never denoise so hard that the room disappears — silence around a voice is what proves it was recorded in a place. Keep a sample of room tone and loop it under the gaps rather than leaving digital silence, which sounds like a mistake.',
      'Then be honest. If a line is buried under a generator, tell the client two options with costs: reshoot the line, or record it separately (ADR) to a quiet room. Discovering it the night before delivery damages trust more than the noise did.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'High-pass first, then hum notch, then gentle denoise. In that order.', es: 'Filtro paso alto, luego zumbido, luego reducción suave.', fr: 'Passe-haut, puis anti-bourdon, puis réduction douce.', yo: 'High-pass kọ́kọ́, lẹ́yìn náà hum, lẹ́yìn náà ìdín kù.' },
      { time: '03:40', seconds: 220, en: 'Denoise 20-40%, not 100%. Machines do not breathe.', es: 'Reduce un 20-40%, no el 100%.', fr: 'Réduisez de 20 à 40 %, pas 100 %.', yo: 'Dín kù 20-40%, kì í ṣe 100%.' },
    ],
    quiz: [
      { prompt: 'What is the first audio repair step?', options: ['AI enhance', 'High-pass filter for rumble', 'Compression', 'Reverb'], correctIndex: 1, explanation: 'Remove low rumble first.' },
      { prompt: 'Why loop room tone into gaps?', options: ['To add noise', 'Digital silence sounds like an error', 'To raise the LUFS', 'To hide music'], correctIndex: 1, explanation: 'Natural silence reads as real.' },
    ],
  },
  {
    id: 've-119', moduleId: 've-m5', minutes: 20,
    title: 'Level 3 · Music You Are Allowed to Use',
    summary: 'Licensing without a lawyer: what royalty-free really means, why a "no copyright" channel is a trap, and how to record what you used.',
    video: { id: '0IvV8tM-b94', title: 'The BEST Royalty Free Music Site? | Artlist vs Epidemic Sound vs Soundstripe vs Audiio', channel: 'Joseph Martin' },
    takeaways: [
      'Royalty-free means "paid once, no per-view royalty" — not free. Read what the licence allows (client work, ads, YouTube).',
      '"No copyright music" channels often upload music they do not own; the claim lands on your client\u2019s channel.',
      'Keep a licence log per project: track title, source, licence number, date. It takes two minutes and settles disputes.',
    ],
    body: [
      'Music licensing is where freelancers accidentally expose their clients. A takedown or a copyright claim on a paid advert is not a small inconvenience; it can mean the video comes down and the client asks who chose the track.',
      'Subscription libraries (Epidemic Sound, Artlist, Soundstripe, Musicbed) charge a monthly fee and license the music for monetised videos while you subscribe — check whether the licence survives cancellation, especially for client work that lives for years.',
      'Free options exist with real terms: the YouTube Audio Library, Pixabay, and Creative Commons tracks that require attribution. Free is fine for practice and often fine for a small client, but read the exact terms and put the attribution where the licence demands.',
      'Nigerian and African artists are also licensing directly now — a local musician may license a track for a brand video for less than a subscription year, and the result sounds like nowhere else. Always get it in writing, even if it is a WhatsApp message with clear terms.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Royalty-free means paid once, not free. Read what the licence permits.', es: '"Libre de regalías" no significa gratis.', fr: 'Libre de redevances ne veut pas dire gratuit.', yo: 'Royalty-free kì í túmọ̀ sí ọ̀fẹ́.' },
      { time: '03:50', seconds: 230, en: '"No copyright music" channels often do not own the music. The claim hits your client.', es: 'Esos canales a menudo no son dueños de la música.', fr: 'Ces chaînes ne possèdent souvent pas la musique.', yo: 'Àwọn channel náà kì í ni orin náà.' },
    ],
    quiz: [
      { prompt: 'What does royalty-free mean?', options: ['Free of charge', 'Paid once, no per-play royalty, with conditions', 'Public domain', 'Cannot be used commercially'], correctIndex: 1, explanation: 'It is a licence, not a gift.' },
      { prompt: 'What should you keep per project?', options: ['A screenshot of the site', 'A licence log: track, source, number, date', 'The MP3 only', 'Nothing'], correctIndex: 1, explanation: 'Evidence protects the client.' },
    ],
  },
  {
    id: 've-120', moduleId: 've-m5', minutes: 20,
    title: 'Level 3 · Mixing Dialogue, Music and Effects',
    summary: 'The three-layer mix: voice on top, music carrying emotion, effects proving reality — with space between them.',
    video: { id: 'fvUn8l30VLc', title: 'How To Mix Dialogue with Music for Film and Video', channel: 'Curtis Judd' },
    takeaways: [
      'Carve space in the music with a gentle EQ dip where the voice sits, instead of just lowering the whole track.',
      'Duck the music under dialogue (automation or sidechain), then let it rise in the gaps — that is what feels cinematic.',
      'Effects should be felt, not heard: keep them 15-20 dB below dialogue unless they are the point.',
    ],
    body: [
      'A mix is an arrangement. Dialogue is the melody, music is the harmony, effects are the percussion. Most amateur mixes fail because everything is at the same level, so nothing has priority and the viewer\u2019s ears give up.',
      'The professional trick is carving rather than lowering: cut 2-4 dB from the music in the 1-4 kHz range where speech intelligibility lives, and the music can stay loud without competing. Then automate the music down 6-10 dB whenever someone speaks and back up in the pauses.',
      'Effects are proof. A door that closes with no sound feels fake; with a small thud it becomes a real door. But an effect that is louder than the dialogue pulls attention away from what matters, so keep them low and let the important one be the exception.',
      'Finish by listening at low volume. At a quiet level, a well-balanced mix still lets you follow the words; a badly balanced one becomes a wall. The "check it quietly" test catches more problems than any meter.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Carve space for the voice in the music instead of just lowering it.', es: 'Haz espacio a la voz en la música.', fr: 'Creusez de l\u2019espace pour la voix dans la musique.', yo: 'Ṣí ààyè fún ohùn nínú orin.' },
      { time: '04:00', seconds: 240, en: 'Play it quietly. If you can still follow the words, the mix works.', es: 'Escúchala en voz baja: si sigues las palabras, funciona.', fr: 'Écoutez doucement : si vous suivez les mots, c\u2019est bon.', yo: 'Gbọ́ ọ ní jẹ́jẹ́; tí o bá lè gbọ́ ọ̀rọ̀, ó dára.' },
    ],
    quiz: [
      { prompt: 'How do you make room for dialogue in music?', options: ['Mute the music', 'Gentle EQ dip in the speech range plus ducking', 'Raise the dialogue 20 dB', 'Add reverb'], correctIndex: 1, explanation: 'Carve, then duck.' },
      { prompt: 'How loud should supporting effects be?', options: ['Above dialogue', 'Well below dialogue unless they are the point', 'The same as dialogue', 'Muted'], correctIndex: 1, explanation: 'Felt, not heard.' },
    ],
  },
  {
    id: 've-121', moduleId: 've-m6', minutes: 20,
    title: 'Level 4 · Keyframes and Velocity in an Edit',
    summary: 'Scale, position and opacity over time: the minimum animation vocabulary, and the easing that stops it looking automated.',
    video: { id: 'CmVwG-kv6jo', title: 'How to Use Keyframes & Velocity in Premiere Pro with @Motoki', channel: 'Adobe Video' },
    takeaways: [
      'Two keyframes plus easing is 90% of useful motion in an edit; three-way zoom-punch is a style, not a skill.',
      'Velocity controls the ease: fast in and slow out feels designed, linear feels robotic.',
      'Animate on a separate adjustment layer or graphic, never baked into the clip you might need to re-cut.',
    ],
    body: [
      'Keyframes set a value at a moment; the software interpolates the rest. In an editor, the useful properties are scale, position, rotation and opacity — enough for a push-in, a pan across a still, a pop-up caption or a title reveal.',
      'Velocity is where taste lives. Linear motion looks like a machine; eased motion looks considered. Set the first keyframe ease-out and the last ease-in, then adjust by playing in real time rather than staring at numbers.',
      'Build graphics on their own layers. If you scale the footage itself, every later editorial change forces you to redo the animation; on an adjustment layer or a graphic clip, the motion survives recuts and revisions.',
      'Keep a small library of moves you use on repeat — a 105% slow push, a 2% drift, a soft fade-up. Repeating three well-tuned moves across a client\u2019s videos builds a recognisable house style; a different effect on every cut builds noise.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Two keyframes and easing cover most of the motion you will ever need.', es: 'Dos keyframes y suavizado cubren casi todo.', fr: 'Deux images clés et un adoucissement suffisent.', yo: 'Keyframe méjì àti easing tó fún ọ̀pọ̀ ìgbà.' },
      { time: '03:30', seconds: 210, en: 'Linear looks like a machine. Ease in and out looks designed.', es: 'Lo lineal parece máquina; el suavizado parece diseño.', fr: 'Le linéaire fait machine ; l\u2019adoucissement fait design.', yo: 'Linear dà bí ẹ̀rọ; easing dà bí àpẹrẹ.' },
    ],
    quiz: [
      { prompt: 'What makes keyframed motion feel designed?', options: ['More keyframes', 'Easing (velocity)', 'Higher resolution', 'More effects'], correctIndex: 1, explanation: 'Ease in and out.' },
      { prompt: 'Where should you build motion graphics?', options: ['On the footage clip', 'On a separate layer or graphic clip', 'In the export', 'In the audio track'], correctIndex: 1, explanation: 'So edits do not break them.' },
    ],
  },
  {
    id: 've-122', moduleId: 've-m6', minutes: 20,
    title: 'Level 4 · Speed Ramps Without the Cheese',
    summary: 'Slow motion, ramps and time remapping: how to shoot for them, and the two rules that keep them from looking like a template.',
    video: { id: 'MYTDyjLub8A', title: 'How @Motoki Uses Speed Ramping in Premiere Pro for Viral Edits', channel: 'Adobe Video' },
    takeaways: [
      'Shoot at 60 or 120 fps if you want slow motion; you cannot invent frames cleanly afterwards.',
      'Ramp into and out of the slow section — abrupt speed changes look like a glitch, not a decision.',
      'Use one or two ramp moments per piece, on the beat of the story, not on every cut.',
    ],
    body: [
      'Speed changes are a rhythm tool. A ramp accelerates into a moment, holds in slow motion for emphasis, then snaps back to real time — that pattern reads as intentional. A video that ramps every three seconds reads as a template.',
      'You need frames to slow down. Shooting at 60 fps and playing at 24 fps gives you 2.5x slow motion; 120 fps gives 5x. Interpolating missing frames in software can work for smooth, simple motion, but it invents detail and can smear faces, hands and text.',
      'Technically, use time remapping so the speed curve is visible and adjustable, and set your keyframes on the beat. Ramp duration of 4-8 frames is usually enough; longer ramps feel mushy.',
      'Watch it with sound off, then with sound on. If the ramp only works because of a whoosh, it is a sound effect carrying a weak edit. If it works silently, the picture is doing the job.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'You cannot invent frames. Shoot at 60 or 120 fps for slow motion.', es: 'No puedes inventar fotogramas: graba a 60 o 120 fps.', fr: 'On n\u2019invente pas des images : filmez en 60 ou 120 i/s.', yo: 'O kò lè dá férémù; ya fídíò ní 60 tàbí 120 fps.' },
      { time: '04:20', seconds: 260, en: 'One or two ramps per piece, on the story beat, not every cut.', es: 'Una o dos rampas por pieza, en el momento clave.', fr: 'Une ou deux accélérations par pièce, sur le temps fort.', yo: 'Ìgbà kan tàbí méjì nínú iṣẹ́ kan.' },
    ],
    quiz: [
      { prompt: 'Why shoot at 60 or 120 fps?', options: ['Smaller files', 'To have real frames for slow motion', 'Better audio', 'Cheaper storage'], correctIndex: 1, explanation: 'Slow motion needs frames.' },
      { prompt: 'How many speed ramps should a short piece use?', options: ['Every cut', 'One or two, on story beats', 'Ten', 'None ever'], correctIndex: 1, explanation: 'Rarity gives impact.' },
    ],
  },
  {
    id: 've-123', moduleId: 've-m6', minutes: 18,
    title: 'Level 4 · Green Screen and Masking Without Halos',
    summary: 'Keying cleanly: even lighting, a decent keyer, and the edge work that stops your subject glowing green.',
    video: { id: 'sJygeVd_gkg', title: 'How To REMOVE Green SCREENS In Premiere Pro', channel: 'Adobe Made Simple' },
    takeaways: [
      'The shoot decides the key: even green lighting and two metres of separation from the screen beat any plugin.',
      'Key, then fix the edge: spill suppression, a light matte choke, and a small feather.',
      'Masking is the fallback when there is no green screen — animate the mask, do not hand-draw every frame.',
    ],
    body: [
      'A bad key is almost always a bad shoot. If the green is uneven, if the subject\u2019s shoulders are close enough to cast a green bounce, if the fabric is green — no software saves it. If you can influence the shoot, light the screen separately and keep the subject away from it.',
      'In the edit, use a proper keyer rather than a colour-removal slider: sample several points of green, then clean the matte — a small choke to remove the fringe, a light blur on the matte edges, and spill suppression to remove green from hair and skin.',
      'Check the composite against a real background at 100%, not against black. Halos and jagged edges hide against black and appear instantly against a bright wall, which is where your client will put it.',
      'When there is no green screen, mask. Animate a shape around the subject and refine only on the frames where it matters. Rotoscoping every frame is a job for a dedicated tool and a budget conversation, not a 20-minute favour.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Even green light and distance from the screen decide the key.', es: 'Luz verde uniforme y distancia deciden el key.', fr: 'Un vert uniforme et de la distance décident du keying.', yo: 'Ìmọ́lẹ̀ àwọ̀ ewé tí ó dọ́gba ni ó pinnu.' },
      { time: '03:10', seconds: 190, en: 'Judge the edge against a bright background, never against black.', es: 'Juzga el borde contra un fondo claro, no negro.', fr: 'Jugez le bord sur un fond clair, jamais noir.', yo: 'Ṣàyẹ̀wò etí rẹ̀ lórí ìpìlẹ̀ tí ó mọ́.' },
    ],
    quiz: [
      { prompt: 'What most determines key quality?', options: ['The plugin', 'Even lighting and separation at the shoot', 'The export settings', 'The frame rate'], correctIndex: 1, explanation: 'Shoot decides the key.' },
      { prompt: 'How should you judge a composite edge?', options: ['Against black', 'Against a bright or detailed background at 100%', 'On a phone at 25%', 'In the export'], correctIndex: 1, explanation: 'Black hides halos.' },
    ],
  },
  {
    id: 've-124', moduleId: 've-m6', minutes: 18,
    title: 'Level 4 · Motion Graphics Templates and Lower Thirds',
    summary: 'Why every editor should be able to make a reusable lower third, and where templates save you and where they betray you.',
    video: { id: 'nkXtYebihXU', title: 'How to Export Your Motion Graphics Templates FAST | After Effects Tutorial', channel: 'Adobe Video' },
    takeaways: [
      'A template with exposed fields (name, title, colour) saves hours and keeps the client\u2019s brand consistent.',
      'One well-built lower third beats ten downloaded packs: it matches the brand and needs no troubleshooting.',
      'Keep text editable in the edit, not baked into an image — the client will change a spelling.',
    ],
    body: [
      'Lower thirds, end cards, subscribe buttons and name straps are the parts of editing that repeat on every job. Building them once as a reusable graphic — with the text and colours editable — turns a two-hour job into twenty minutes.',
      'You can build these natively in Resolve\u2019s Fusion or in Premiere\u2019s Essential Graphics, or in After Effects and export as a MOGRT with exposed controls. The workflow matters less than the discipline: name the fields clearly, lock the layout, and test with a long name and a short one.',
      'Templates you download are fine as a starting point and risky as a finish. Most look like every other channel that bought the same pack, and many break with long text or non-Latin characters. Adjust them until they belong to the client\u2019s brand or do not use them.',
      'Bake in brand consistency: the client\u2019s exact font, hex colours and logo clear-space rules, saved as a project template. That single file is why the next video takes half as long and looks twice as consistent.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Build one lower third that matches the brand. Ten downloaded packs cannot compete.', es: 'Haz un tercio inferior que coincida con la marca.', fr: 'Créez un tiers inférieur qui respecte la marque.', yo: 'Kọ́ àpẹrẹ ìsàlẹ̀ kan tí ó bá brand mu.' },
      { time: '03:00', seconds: 180, en: 'Keep text editable. The client will find a spelling mistake.', es: 'Mantén el texto editable.', fr: 'Gardez le texte modifiable.', yo: 'Jẹ́ kí ọ̀rọ̀ wà ní àtúnṣe.' },
    ],
    quiz: [
      { prompt: 'Why build a reusable lower third?', options: ['To look modern', 'It saves hours and keeps brand consistency', 'It renders faster', 'It fixes audio'], correctIndex: 1, explanation: 'Reuse plus consistency.' },
      { prompt: 'Why keep text editable?', options: ['For file size', 'Clients change names and spellings', 'For the export', 'To avoid licences'], correctIndex: 1, explanation: 'Corrections are constant.' },
    ],
  },
];
