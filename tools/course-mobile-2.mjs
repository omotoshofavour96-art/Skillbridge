// Mobile App Development — modules 4-6 (lessons 114-123)
export const PART2 = [
  {
    id: 'mob-114', moduleId: 'mm-m4', minutes: 20,
    title: 'Level 3 · Saving Data on the Phone',
    summary: 'AsyncStorage is a tiny key-value shelf. Used honestly it remembers a session and a draft; used as a database it will quietly cost you a week.',
    video: { id: 'PRGHWgTydyQ', title: 'Asyncstorage React Native | Async Storage Tutorial', channel: 'Adrian Twarog' },
    takeaways: [
      'AsyncStorage is strings only \u2014 JSON.stringify on the way in, JSON.parse on the way out, and handle the parse failure.',
      'It is not encrypted. Never put tokens you cannot afford to leak, or passwords of any kind, in plain storage.',
      'Key names are your API: namespace them (auth.session, draft.jobApplication) so you can find and clear them later.',
    ],
    body: [
      'The right jobs for a key-value store are small and boring: the last selected tab, a saved draft, the user\u2019s preferred language, a flag that onboarding was completed. All of them can be lost without harming a person.',
      'The wrong jobs are anything a lawyer would ask about. On a rooted or compromised device, plain storage is readable. Use the platform keystore through expo-secure-store or the equivalent for anything that behaves like a password or a long-lived token.',
      'Reads are asynchronous, so screens need a loading state even for local data \u2014 a flash of the signed-out screen before the session loads looks like a bug to every user who sees it.',
      'When you change the shape of stored data, version it. Write a version field with the payload and migrate on read; otherwise one release later, some users crash on launch with data you cannot parse.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Strings only. Stringify on write, parse on read.', es: 'Solo cadenas. Stringify al escribir, parse al leer.', fr: 'Chaînes seulement. Stringify à l\u2019écriture, parse à la lecture.', yo: 'Ọ̀rọ̀ nìkan. Lo JSON.stringify àti JSON.parse.' },
      { time: '04:05', seconds: 245, en: 'Not encrypted. Secrets belong in the secure store, not here.', es: 'No está cifrado. Los secretos van al almacén seguro.', fr: 'Pas chiffré. Les secrets vont dans le stockage sécurisé.', yo: 'Kò ní ìdábòbò. Fi àṣírí pamọ́ ní secure store.' },
    ],
    quiz: [
      { prompt: 'What can AsyncStorage hold directly?', options: ['Objects', 'Strings', 'Images', 'SQL tables'], correctIndex: 1, explanation: 'Serialise objects with JSON.' },
      { prompt: 'Where do long-lived tokens belong?', options: ['AsyncStorage', 'A console log', 'The platform secure store', 'A JSON file in the repo'], correctIndex: 2, explanation: 'Keystore-backed storage for secrets.' },
    ],
  },
  {
    id: 'mob-115', moduleId: 'mm-m4', minutes: 26,
    title: 'Level 3 · SQLite and Local-First Apps',
    summary: 'When you need queries, sorting and joins on the device, you need a real database. SQLite on the phone is the same engine that runs in aeroplanes.',
    video: { id: 'SBv32tmyb3k', title: 'How to build a local-first Notes App with Turso and Expo SQLite', channel: 'Expo' },
    takeaways: [
      'A local database means the app opens instantly and works on a bus \u2014 the network becomes a synchroniser, not a dependency.',
      'Write schemas with explicit column types, an id and updated_at; those three are what make sync possible later.',
      'Keep queries tiny and indexed. A full table scan on 50,000 rows is fast on your laptop and visible on a cheap phone.',
    ],
    body: [
      'Local-first is an architecture decision, not a library. You write every change to the device first, show it immediately, then push it to the server and reconcile. The user sees zero spinners on reads because the data is already there.',
      'The hard part is conflict: two devices editing the same row offline. Decide the rule before you ship \u2014 last write wins with a visible warning, or a merge with a history trail. Undecided conflicts become silent data loss.',
      'Start with a single table and one sync job. Prove the round trip (write locally, push, pull, show the change on a second device) before you add a second table; books about offline sync are written by people who added the second table too early.',
      'And back up the migration path: an app upgrade that drops the local database will lose the user\u2019s unsent work. Version the schema and test the upgrade from the previous release.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Write locally first, show it instantly, sync afterwards.', es: 'Escribe localmente primero, muéstralo al instante, sincroniza después.', fr: 'Écrivez en local d\u2019abord, affichez aussitôt, synchronisez ensuite.', yo: 'Kọ́ sílẹ̀ lórí fọ́nù kọ́kọ́, kí o tó ṣe ìsopọ̀.' },
      { time: '08:00', seconds: 480, en: 'Decide the conflict rule before launch. Silence here means lost work.', es: 'Decide la regla de conflicto antes de lanzar.', fr: 'Décidez la règle de conflit avant le lancement.', yo: 'Pinnu bí a ó ṣe yanjú ìforígbárí kí o tó gbé e jáde.' },
    ],
    quiz: [
      { prompt: 'What makes an app local-first?', options: ['It has a database library', 'Every write lands on the device first and syncs later', 'It has no server', 'It caches images'], correctIndex: 1, explanation: 'Device-first writes, server as sync.' },
      { prompt: 'What must you decide before shipping offline edits?', options: ['The colour palette', 'The conflict resolution rule', 'The store screenshots', 'The bundle id'], correctIndex: 1, explanation: 'Undecided conflicts lose data.' },
    ],
  },
  {
    id: 'mob-116', moduleId: 'mm-m4', minutes: 24,
    title: 'Level 3 · Surviving a Weak Network',
    summary: 'Two bars of signal, five apps competing, a lift shaft. Production mobile engineering is mostly about what happens when the request does not arrive.',
    video: { id: '3hpcjX0KG6M', title: 'React Native Offline First Apps Making Production Ready Apps', channel: 'CodeSprint Lab' },
    takeaways: [
      'Detect connectivity but never trust it: treat every request as if it may fail, because it may.',
      'Queue writes in a persisted outbox and replay them in order when the network returns, with de-duplication.',
      'Show honest, specific states: "Saved on this phone, will send when online" beats a spinner that never ends.',
    ],
    body: [
      'A connectivity check tells you whether the phone thinks it has a network, not whether your server is reachable. Captive portals, dead mobile data and expired DNS all pass the first test and fail the second. Design for failure and the connectivity flag becomes a hint, not a gate.',
      'The outbox pattern is the workhorse: each write gets a local id, is stored as pending, and a retry loop pushes pending items when a request succeeds. De-duplicate with that local id so a request that succeeded on the server but timed out for you is not applied twice.',
      'Give users control over expensive actions. A large photo upload should say how big it is, wait for Wi-Fi if the user chooses, and survive the app being closed mid-upload.',
      'Then measure: log how often the app is offline, how many retries happen, and how long sync takes on a slow connection. Guessing at offline quality is how teams ship an app that is unusable outside the office.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'The phone saying it is online does not mean your server answers.', es: 'Que el teléfono diga que hay red no significa que el servidor responda.', fr: 'Le téléphone en ligne ne signifie pas que le serveur répond.', yo: 'Fọ́nù sọ pé ó wà lórí íńtánẹ́ẹ̀tì kò túmọ̀ sí pé server ń dáhùn.' },
      { time: '06:45', seconds: 405, en: 'Queue the write, replay in order, de-duplicate by local id.', es: 'Encola la escritura, repite en orden, deduplica por id local.', fr: 'Mettez en file, rejouez dans l\u2019ordre, dédupliquez par id local.', yo: 'Tò ó sí ìlà, kí o sì tún un ṣe ní ìtòlẹ́sẹẹsẹ.' },
    ],
    quiz: [
      { prompt: 'What does a connectivity flag prove?', options: ['The server is reachable', 'Only that the phone thinks it has a network', 'The request will succeed', 'Nothing at all'], correctIndex: 1, explanation: 'Captive portals pass that check.' },
      { prompt: 'Why give queued writes a local id?', options: ['For logging', 'To de-duplicate replays', 'To sort the list', 'To compress them'], correctIndex: 1, explanation: 'Prevents double submission.' },
    ],
  },
  {
    id: 'mob-117', moduleId: 'mm-m4', minutes: 22,
    title: 'Level 3 · Images That Do Not Eat the Data Bundle',
    summary: 'One unoptimised hero image costs more megabytes than your entire app. Resize, cache and lazy-load before the user notices their bundle is gone.',
    video: { id: 'XzYsV6eMs2w', title: 'How to Optimise Image Performance in React Native using AWS', channel: 'notJust\u2024dev' },
    takeaways: [
      'Serve the size you display: a 12 MP camera photo in a 64-pixel avatar is 99% waste.',
      'Ask for modern formats (WebP/AVIF) and let a CDN resize on request rather than shipping originals.',
      'Cache deliberately: think about what should be cached, for how long, and what happens when an image is replaced at the same URL.',
    ],
    body: [
      'Images are the heaviest thing in almost every mobile app, and the easiest to get wrong: designers export at 3x, developers upload the file untouched, and every user pays for it in data and waiting.',
      'Fix it at three points. At upload, compress and cap dimensions before you send. At the server or CDN, generate the sizes you actually use. At render, pick the right size for the device and use a caching image component so scrolling back up does not re-download.',
      'Placeholders matter more than people think. A fixed-aspect skeleton prevents the layout jump that makes a feed feel broken, and a blurred preview of a few hundred bytes makes the wait feel shorter than a spinner.',
      'Finally, count the cost in naira. If a screen shows twenty listings and each thumbnail is 400 KB, opening it costs roughly 8 MB \u2014 on a metered bundle that is real money, and it is the fastest way to lose a user who is paying for data.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'A 12 megapixel photo in a 64 pixel avatar is almost all waste.', es: 'Una foto de 12 megapíxeles en un avatar de 64 píxeles es casi todo desperdicio.', fr: 'Une photo 12 Mpx dans un avatar 64 px, c\u2019est du gaspillage.', yo: 'Fọ́tò ńlá nínú àwòrán kékeré jẹ́ àfitóná.' },
      { time: '07:30', seconds: 450, en: 'Count the megabytes per screen. Your user pays for every one.', es: 'Cuenta los megas por pantalla. El usuario paga cada uno.', fr: 'Comptez les mégaoctets par écran. L\u2019utilisateur les paie.', yo: 'Ka iye megabyte fún ojú-ìwé kọ̀ọ̀kan.' },
    ],
    quiz: [
      { prompt: 'What is the first fix for heavy images?', options: ['Bigger thumbnails', 'Serve the pixel size you actually display', 'Loading spinners', 'More animations'], correctIndex: 1, explanation: 'Match delivery size to display size.' },
      { prompt: 'Why use a fixed-aspect placeholder?', options: ['To hide errors', 'To stop layout jumps while images load', 'To save battery', 'To enable offline mode'], correctIndex: 1, explanation: 'Reserved space prevents reflow.' },
    ],
  },
  {
    id: 'mob-118', moduleId: 'mm-m5', minutes: 22,
    title: 'Level 3 · Permissions, Handled With Respect',
    summary: 'The camera, the location and the notification prompt are borrowed powers. Ask late, ask once, and explain why before the system dialog appears.',
    video: { id: 'ZQzcVY3CoFQ', title: 'React Native Permissions Tutorial (react-native-permissions)', channel: 'onedev' },
    takeaways: [
      'Ask at the moment of use, never on launch. A camera prompt before the user has seen your app is an instant decline.',
      'Explain first in your own words, then trigger the system dialog; once denied twice, the only path is the settings app.',
      'Request the narrowest permission that works: photo picker instead of full library access, foreground location instead of always.',
    ],
    body: [
      'Platform permission dialogs are one-shot for a reason: a refusal is close to permanent, and the user has to leave your app and find the settings screen to reverse it. Spending that budget on the wrong screen is expensive.',
      'So place the ask where it makes sense: the camera prompt when they tap "Add photo", the notification prompt after they save their first item and there is finally something to notify them about. A short reason line before the system dialog doubles acceptance in most apps.',
      'Prefer the new pickers. Modern Android and iOS let a user hand you one photo without granting access to the whole library \u2014 fewer permissions declared, easier store review, less to explain in your privacy policy.',
      'Record what you requested and why in a short table for the store listing. Both stores ask, and reviewers ask again; a tidy answer at that point is the difference between a same-day approval and a two-week conversation.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'A permission refusal is nearly permanent. Do not spend it on launch.', es: 'Una negativa de permiso es casi permanente.', fr: 'Un refus de permission est presque définitif.', yo: 'Tí a bá kọ̀ ìyọ̀ǹda, ó máa ń ṣòro láti yí padà.' },
      { time: '04:50', seconds: 290, en: 'Ask for one photo, not the whole library.', es: 'Pide una foto, no toda la galería.', fr: 'Demandez une photo, pas toute la galerie.', yo: 'Bèèrè fọ́tò kan, kì í ṣe gbogbo àkójọ.' },
    ],
    quiz: [
      { prompt: 'When should you request camera access?', options: ['At app launch', 'When the user taps the camera action', 'In the store listing', 'After every update'], correctIndex: 1, explanation: 'Ask at the moment of use.' },
      { prompt: 'Which permission should you prefer for photos?', options: ['Full library access', 'The system photo picker for a single item', 'All files', 'Camera plus library'], correctIndex: 1, explanation: 'Narrowest permission wins.' },
    ],
  },
  {
    id: 'mob-119', moduleId: 'mm-m5', minutes: 20,
    title: 'Level 3 · Camera, Gallery and Files Without Crashes',
    summary: 'Real users photograph receipts in bad light and pick PDFs from WhatsApp folders. Handle size, orientation and failure, not just the happy path.',
    video: { id: 'iEQZU58naS8', title: 'How to use an image picker | Universal App tutorial #4', channel: 'Expo' },
    takeaways: [
      'Always constrain the result: resize and compress on selection so a 9 MB photo never reaches your API.',
      'A cancelled picker is not an error \u2014 check for cancellation before you show a failure message.',
      'Files arrive with unpredictable names, spaces and extensions; generate your own storage key and keep the original name as metadata.',
    ],
    body: [
      'The picker returns more than you asked for: rotation metadata that flips portrait photos sideways, huge resolutions, HEIC on iOS, and occasionally a cloud-backed file that takes seconds to materialise. Read the result, do not assume it.',
      'Compress before upload and show progress while it happens. Users forgive a visible upload; they do not forgive a frozen screen or a silent 40-second wait with no feedback.',
      'Keep the original as evidence, and produce a derived smaller copy for display. When someone later disputes a receipt, having the untouched file matters.',
      'Finally, plan the storage path: per-user folders, unguessable names, and a rule for deletion. An app that stores every upload forever becomes expensive in a way nobody notices until the bill arrives.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Compress before upload. Nine megabytes is not a receipt.', es: 'Comprime antes de subir. Nueve megas no es un recibo.', fr: 'Compressez avant l\u2019envoi. Neuf mégaoctets, ce n\u2019est pas un reçu.', yo: 'Dín kù kí o tó gbé e lọ. 9 MB kì í ṣe ìwé ìsanwó.' },
      { time: '03:30', seconds: 210, en: 'A cancelled picker is not an error. Check before you warn.', es: 'Un selector cancelado no es un error.', fr: 'Un sélecteur annulé n\u2019est pas une erreur.', yo: 'Pípa aṣàyàn kúrò kì í ṣe àṣìṣe.' },
    ],
    quiz: [
      { prompt: 'What must happen before a photo upload?', options: ['Nothing', 'Resize and compress it', 'Convert to PDF', 'Print it'], correctIndex: 1, explanation: 'Shrink before sending.' },
      { prompt: 'A picker returns nothing. What is the most likely reason?', options: ['Permission bug', 'The user cancelled', 'The server failed', 'Bad JSON'], correctIndex: 1, explanation: 'Cancellation is normal.' },
    ],
  },
  {
    id: 'mob-120', moduleId: 'mm-m5', minutes: 26,
    title: 'Level 3 · Push Notifications End to End',
    summary: 'A push is a message that travels from your server, through Google or Apple, to a device that may or may not have your app installed. Every hop can drop it.',
    video: { id: 'xYRbYG77M_o', title: 'React Native Push Notifications with Expo and Edge Functions', channel: 'Supabase' },
    takeaways: [
      'Register the device token, store it against the user, and delete it on sign-out or the next user gets the previous person\u2019s notifications.',
      'Push is not guaranteed delivery: never make a critical state depend on it, and always show the same information inside the app.',
      'Ask permission with a reason, after the user has done something worth being notified about.',
    ],
    body: [
      'The path has four parts: your server decides there is something to say, an edge function formats the message, Expo (or FCM/APNs directly) delivers it, and the phone displays it. Any part can fail silently, which is why logging delivery receipts is part of the job.',
      'Tokens expire and change. Store several per user (phone, tablet) and prune the ones the provider reports as unregistered, or your send job slowly fills with dead addresses and your deliverability numbers rot.',
      'Deep linking is the other half: a notification should open the exact screen it refers to, not the home page. Test with the app closed, the app in the background, and the app open \u2014 three different code paths, three chances to land on the wrong screen.',
      'Write boring, specific copy. "New message from Amaka" gets opened; "You have a notification!" gets swiped away. And never use push to nag \u2014 every notification you send teaches the user whether to ignore the next one.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Server, provider, phone. Any hop can drop it, so log delivery.', es: 'Servidor, proveedor, teléfono. Cualquier salto puede fallar.', fr: 'Serveur, fournisseur, téléphone. Chaque étape peut échouer.', yo: 'Server, olùpèsè, fọ́nù. Ọ̀nà kọ̀ọ̀kan lè já kùnà.' },
      { time: '09:10', seconds: 550, en: 'Delete the token on sign-out, or the next user gets the last one\u2019s pushes.', es: 'Borra el token al cerrar sesión.', fr: 'Supprimez le jeton à la déconnexion.', yo: 'Pa tọ́kẹ̀nù rẹ́ nígbà tí wọ́n bá jáde.' },
    ],
    quiz: [
      { prompt: 'What correction is missing in most broken push setups?', options: ['Bigger icons', 'Deleting the device token on sign-out', 'More emojis', 'Longer messages'], correctIndex: 1, explanation: 'Otherwise the wrong user is notified.' },
      { prompt: 'What should a notification tap do?', options: ['Open the home screen', 'Deep link to the exact screen it refers to', 'Close the app', 'Open settings'], correctIndex: 1, explanation: 'Deep links keep context.' },
    ],
  },
  {
    id: 'mob-121', moduleId: 'mm-m6', minutes: 24,
    title: 'Level 4 · Performance: Re-renders and the Profiler',
    summary: 'Profiling before optimising, memo where it earns it, and the realisation that most slowness is a list re-rendering for a keystroke three screens away.',
    video: { id: 'DXhcbMvNX04', title: 'React Native Performance Optimisation (useMemo, useCallback, memo)', channel: 'notJust\u2024dev' },
    takeaways: [
      'Measure first with the profiler; a fix you cannot prove is usually a slower app with extra code.',
      'memo, useMemo and useCallback are targeted tools. Wrapping everything converts small wins into real overhead.',
      'The biggest mobile wins are boring: fewer re-renders of long lists, smaller images, and less work on the JS thread during animation.',
    ],
    body: [
      'Open the profiler, record a slow interaction, and read which components re-rendered and why. That five-minute habit replaces days of guessing and stops you from optimising a screen nobody finds slow.',
      'The usual culprit is state that lives too high. A text field in a header updating a parent that also owns a long list will re-render that list on every keystroke. Move the state down, or split the component, and the problem disappears without a single memo.',
      'When memo is the answer, make sure props are stable: an inline arrow function recreates on every render and defeats memo immediately. Use useCallback for handlers passed into memoised children only.',
      'And keep the JS thread free during animations. Animated work that runs in JavaScript stutters the moment a network callback fires; native-driver animations and the platform\u2019s own gestures do not.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Profile once, then fix the component that actually re-renders.', es: 'Perfila una vez y arregla el componente que se re-renderiza.', fr: 'Profilez une fois, corrigez le composant qui se re-rend.', yo: 'Ṣe àyẹ̀wò kí o tó ṣàtúnṣe.' },
      { time: '07:00', seconds: 420, en: 'Move the state down before you reach for memo.', es: 'Baja el estado antes de usar memo.', fr: 'Descendez l\u2019état avant d\u2019utiliser memo.', yo: 'Sọ ìsọfúnni kalẹ̀ kí o tó lo memo.' },
    ],
    quiz: [
      { prompt: 'What should come before any optimisation?', options: ['Memo on every component', 'A profile showing which components re-render', 'More animations', 'A new library'], correctIndex: 1, explanation: 'Measure, then fix.' },
      { prompt: 'Why does an inline arrow prop defeat memo?', options: ['It is slower to parse', 'A new function identity is created each render', 'It breaks keys', 'It uses more memory on iOS'], correctIndex: 1, explanation: 'New reference, new render.' },
    ],
  },
  {
    id: 'mob-122', moduleId: 'mm-m6', minutes: 24,
    title: 'Level 4 · Testing a Screen Like a User',
    summary: 'React Native Testing Library asks for elements the way a person does \u2014 by text and label \u2014 which is why those tests survive a redesign.',
    video: { id: 'VuNPrFH9H0E', title: 'Testing a Screen with React Native Testing Library [Live Coding]', channel: 'React Native School' },
    takeaways: [
      'Query by text, label or role rather than testID, so your tests break only when behaviour changes.',
      'Test the three states that matter: loading, error and success \u2014 not every pixel.',
      'Mock the network layer, not your own components; a test that mocks everything proves nothing.',
    ],
    body: [
      'A test is a written promise about behaviour. "When the request fails, a retry button appears" is worth keeping. "The header is 24 pixels of padding" is not \u2014 it will change next week and teach you to ignore failing tests.',
      'Wrap interactions in act/waitFor and let the test wait for the screen to settle. Most flaky mobile tests are really tests that asserted before the state update finished.',
      'Add one end-to-end run for the flow that earns money or signs someone in, and keep it fast. A slow suite that everyone skips is decoration.',
      'When a bug escapes, write the test that would have caught it before you fix it. That single habit turns your suite from a chore into the thing that lets you refactor with confidence.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Find elements by text and label, the way a user does.', es: 'Busca elementos por texto y etiqueta, como un usuario.', fr: 'Trouvez les éléments par texte et libellé, comme un utilisateur.', yo: 'Wá àwọn nǹkan nípasẹ̀ ọ̀rọ̀ àti àpèjúwe.' },
      { time: '06:20', seconds: 380, en: 'Mock the network, not your components. Otherwise you test nothing.', es: 'Simula la red, no tus componentes.', fr: 'Mockez le réseau, pas vos composants.', yo: 'Ṣe àfarawé nẹ́tíwọ́kì, kì í ṣe àwọn component rẹ.' },
    ],
    quiz: [
      { prompt: 'Why query by visible text instead of testID?', options: ['It is faster', 'Tests break only when behaviour changes', 'testIDs do not work on Android', 'It needs no imports'], correctIndex: 1, explanation: 'Behaviour-focused queries are stable.' },
      { prompt: 'What should a screen test cover first?', options: ['Every style rule', 'Loading, error and success states', 'The bundle size', 'Store metadata'], correctIndex: 1, explanation: 'The three states carry the behaviour.' },
    ],
  },
  {
    id: 'mob-123', moduleId: 'mm-m6', minutes: 22,
    title: 'Level 4 · Accessibility Is Not Optional',
    summary: 'Screen readers, larger text, high contrast and one-handed use. Roughly one person in six lives with a disability \u2014 and everyone benefits when the app works in bright sun.',
    video: { id: 'gmte6NfxjcA', title: 'Chris DeMars \u2013 Incorporating screen readers into React Native development for improved accessibility', channel: 'Infinite Red' },
    takeaways: [
      'Give every interactive element an accessible label, role and, where relevant, state \u2014 a bare icon button is invisible to a screen reader.',
      'Respect system text size: no fixed heights, no truncation that hides meaning, no text baked into images.',
      'Respect safe areas, reachable thumb zones and colour contrast of at least 4.5:1 for body text.',
    ],
    body: [
      'Turn on TalkBack on an Android phone and try to complete your own sign-up flow with the screen off. Whatever you cannot finish is the accessibility bug list, and it is usually shorter than people fear.',
      'Labels carry the meaning. "Search" is a label; "magnifying glass" is a picture. When a button only has an icon, add accessibilityLabel, and when a state changes (selected, expanded, disabled) expose it so the reader announces the truth.',
      'Text scaling is the other half. A user who sets 200% text is not an edge case; with fixed row heights they get clipped words and cannot read prices. Use flexible heights and test at the largest setting before every release.',
      'Accessibility work also improves the product for everyone: bigger targets help on a moving bus, contrast helps in Lagos sun, and clear labels help the person who is new to your app.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Turn on TalkBack and finish your own sign-up. That is the bug list.', es: 'Activa TalkBack y completa tu propio registro. Esa es la lista.', fr: 'Activez TalkBack et terminez votre inscription. Voilà la liste.', yo: 'Tan TalkBack kí o sì parí ìforúkọsílẹ̀ rẹ.' },
      { time: '05:30', seconds: 330, en: 'An icon button without a label is invisible to a screen reader.', es: 'Un botón de icono sin etiqueta es invisible.', fr: 'Un bouton icône sans libellé est invisible.', yo: 'Bọ́tìnì àwòrán tí kò ní orúkọ kì í hàn.' },
    ],
    quiz: [
      { prompt: 'What keeps an icon-only button usable by a screen reader?', options: ['A bigger size', 'accessibilityLabel plus a role', 'A shadow', 'A testID'], correctIndex: 1, explanation: 'Labels carry meaning.' },
      { prompt: 'What breaks at 200% system text size?', options: ['Colours', 'Fixed row heights that clip words', 'Networking', 'Store listings'], correctIndex: 1, explanation: 'Use flexible heights.' },
    ],
  },
];
