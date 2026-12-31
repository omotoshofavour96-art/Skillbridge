// Mobile App Development — modules 7-8 and capstone (lessons 124-130, 901)
export const PART3 = [
  {
    id: 'mob-124', moduleId: 'mm-m7', minutes: 22,
    title: 'Level 4 · Environments, Variants and Secrets',
    summary: 'One codebase, three builds: development, internal testing and production. Environment variables are how you stop a test build from writing into real data.',
    video: { id: 'uKGx3gRrhx0', title: 'How to manage Multiple App Environments with Expo', channel: 'Expo' },
    takeaways: [
      'Separate at least two environments from day one: your test data must never mix with a real user\u2019s data.',
      'Only public values belong in the client bundle. Anything secret stays on the server \u2014 a bundled key is a published key.',
      'Name the app differently per environment (MyApp Dev, MyApp) so nobody demos the wrong build to a client.',
    ],
    body: [
      'The first time a test build sends a fake order into production, you learn this lesson expensively. Environments cost an afternoon to set up and protect you for the life of the product.',
      'Client apps cannot keep secrets. Any key bundled into the app can be extracted by anyone with the file; if an API requires a secret, that API must be called by your server, and the app should call your server.',
      'Keep the configuration in one typed module that reads the environment values at build time and fails loudly when one is missing. "Undefined" showing up in a URL at 11 p.m. is a self-inflicted wound.',
      'Finally, record which build is installed where: version number, build number, and environment, visible in a hidden diagnostics screen. Support conversations become minutes instead of mysteries.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'A bundled secret is a published secret. Keep keys on the server.', es: 'Un secreto empaquetado es un secreto publicado.', fr: 'Un secret embarqué est un secret publié.', yo: 'Àṣírí tí ó wà nínú app kì í ṣe àṣírí mọ́.' },
      { time: '05:00', seconds: 300, en: 'Two environments from day one: test data must never touch real data.', es: 'Dos entornos desde el día uno.', fr: 'Deux environnements dès le premier jour.', yo: 'Àyíká méjì láti ọjọ́ kìíní.' },
    ],
    quiz: [
      { prompt: 'Where must an API secret live?', options: ['In the app bundle', 'On your server', 'In the README', 'In AsyncStorage'], correctIndex: 1, explanation: 'Bundles can be read by anyone.' },
      { prompt: 'Why give each environment a different app name?', options: ['For the store ranking', 'So nobody confuses a test build with production', 'To save space', 'To enable push'], correctIndex: 1, explanation: 'Clear labels prevent demo accidents.' },
    ],
  },
  {
    id: 'mob-125', moduleId: 'mm-m7', minutes: 26,
    title: 'Level 4 · Shipping to Android',
    summary: 'Signing, an app bundle, a Play Console listing and a staged rollout. This is the step where your app stops being a project and becomes a product.',
    video: { id: 'nxlt8uwqhpE', title: 'How to create a production build for Android | EAS Tutorial', channel: 'Expo' },
    takeaways: [
      'A production build needs a signing key you keep forever. Lose it and you cannot update your own app.',
      'Google Play wants an AAB, not an APK; internal testing first, then a staged percentage rollout.',
      'Version code must increase on every upload \u2014 the store refuses a build whose code it has already seen.',
    ],
    body: [
      'Signing is the part that scares people and should not. Your key proves the update comes from you; keep it in an encrypted backup in two places, not on one laptop that could be stolen.',
      'Upload to internal testing first and install it like a stranger would: fresh phone, no cached session, real network. Every release I have shipped, this step found something the emulator hid.',
      'The listing is part of the engineering: a title that says what the app does, four honest screenshots, a short description in plain language, and a privacy policy URL that actually loads. Reviewers reject on the boring details.',
      'Roll out to 10% or 20% at first and watch the crash rate and review sentiment for a day. A bad release seen by 20% of users is recoverable; the same release at 100% is a very long night.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Back up your signing key in two places. You cannot update without it.', es: 'Guarda tu clave de firma en dos lugares.', fr: 'Sauvegardez votre clé de signature à deux endroits.', yo: 'Fi kọ́kọ́rọ́ ìfọwọ́sí pamọ́ ní ibi méjì.' },
      { time: '08:30', seconds: 510, en: 'Ship to 10% first. A mistake at 10% is a Tuesday; at 100% it is a crisis.', es: 'Publica al 10% primero.', fr: 'Déployez d\u2019abord à 10 %.', yo: 'Gbé e jáde fún 10% kọ́kọ́.' },
    ],
    quiz: [
      { prompt: 'Which format does Google Play require?', options: ['APK', 'AAB', 'ZIP', 'IPA'], correctIndex: 1, explanation: 'Android App Bundles.' },
      { prompt: 'Why perform a staged rollout?', options: ['To save money', 'To catch release problems before all users see them', 'To satisfy the store', 'To increase downloads'], correctIndex: 1, explanation: 'Limit the blast radius.' },
    ],
  },
  {
    id: 'mob-126', moduleId: 'mm-m7', minutes: 24,
    title: 'Level 4 · Shipping to iPhone',
    summary: 'No Mac required any more, but the rules are stricter: TestFlight, review notes, and a rejection you should expect at least once.',
    video: { id: 'VZL_e0cEwo8', title: 'How to create a production build for iOS | EAS Tutorial', channel: 'Expo' },
    takeaways: [
      'TestFlight is your safety net \u2014 run it for a week with five real people before submitting for review.',
      'Apple reviewers need a demo account and a note explaining anything unusual, or they will reject for "cannot evaluate".',
      'A rejection is normal. Read the guideline number, fix exactly that, reply politely, resubmit.',
    ],
    body: [
      'Cloud build services mean you can produce an iOS build without owning a Mac, but you still need an Apple Developer account, and the annual fee is real money. Budget it before promising an iOS release to a client.',
      'The most common rejections are mundane: a missing privacy policy, a sign-in screen with no test credentials, screenshots that do not match the app, or a paid feature described vaguely. Every one of them is preventable in an afternoon.',
      'Use TestFlight like a professional: a fresh install on a device that has never seen the app, one full pass through the main flow, and a note of how long it took. Feedback from five people on TestFlight is worth more than a month of guessing.',
      'And keep the release notes human. "Faster job list, fixed the crash when uploading a photo" tells a user something; "Performance improvements and bug fixes" tells them nothing.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'TestFlight with five real people before you ask Apple for review.', es: 'TestFlight con cinco personas reales antes de la revisión.', fr: 'TestFlight avec cinq vraies personnes avant la revue.', yo: 'Lo TestFlight pẹ̀lú ènìyàn márùn-ún kí o tó béèrè.' },
      { time: '06:40', seconds: 400, en: 'Give reviewers a demo account. "Cannot evaluate" is the most common rejection.', es: 'Da a los revisores una cuenta de prueba.', fr: 'Donnez un compte de démonstration aux réviseurs.', yo: 'Fi àkọsílẹ̀ ìdánwò fún àwọn olùṣàyẹ̀wò.' },
    ],
    quiz: [
      { prompt: 'What does Apple need to test a login-gated app?', options: ['Your password', 'A demo account and notes', 'A screenshot', 'A video'], correctIndex: 1, explanation: 'Otherwise they cannot evaluate it.' },
      { prompt: 'What is a normal response to a rejection?', options: ['Give up', 'Read the guideline, fix that, resubmit', 'Change the app name', 'Publish on Android only'], correctIndex: 1, explanation: 'Fix and resubmit politely.' },
    ],
  },
  {
    id: 'mob-127', moduleId: 'mm-m7', minutes: 22,
    title: 'Level 4 · The Data Safety Form, Answered Honestly',
    summary: 'Both stores now make you declare what you collect and why. Getting this wrong is a policy problem; guessing is worse than saying less.',
    video: { id: '4rfF3y4xchU', title: 'Google Play PolicyBytes - Data safety form walkthrough', channel: 'Android Developers' },
    takeaways: [
      'The data safety form must match what your app and its SDKs actually collect \u2014 analytics and crash tools count.',
      'Collect less and the form gets shorter: deleting an unused SDK is easier than declaring and defending it.',
      'Your privacy policy must be a real page you control, listing what you collect, why, and how a user can ask for deletion.',
    ],
    body: [
      'The form is a promise in writing. Declare that you do not collect location, and a reviewer finding a location SDK creates a mismatch that can suspend the listing \u2014 auditing your dependencies before filling the form is the professional order of work.',
      'Third-party SDKs are the usual surprise. Ad networks, analytics, crash reporters and push providers all collect something; each one changes the answers, and each one is now your responsibility in the eyes of the store.',
      'Write the privacy policy in plain sentences and give a contact address that a person reads. If you cannot describe what happens to a user\u2019s photo, you do not yet know what your app does \u2014 that is an engineering finding, not a legal chore.',
      'Revisit the form every time you add an SDK. It takes ten minutes and prevents the kind of email nobody wants: your app has been removed pending a policy review.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Analytics and crash SDKs collect data too. Declare them.', es: 'Los SDK de analítica y fallos también recogen datos.', fr: 'Les SDK d\u2019analyse et de crash collectent aussi des données.', yo: 'Àwọn SDK ìtúpalẹ̀ náà ń gba dátà pẹ̀lú.' },
      { time: '04:30', seconds: 270, en: 'Deleting an unused SDK is easier than defending it in the form.', es: 'Borrar un SDK sin usar es más fácil que justificarlo.', fr: 'Supprimer un SDK inutilisé est plus simple que le justifier.', yo: 'Yíyọ SDK tí a kò lò rọrùn ju láti ṣàlàyé rẹ̀.' },
    ],
    quiz: [
      { prompt: 'Which collections must be declared?', options: ['Only what you wrote yourself', 'Anything you or your SDKs collect', 'Nothing if it is anonymous', 'Only payments'], correctIndex: 1, explanation: 'Third-party SDKs count.' },
      { prompt: 'What must your privacy policy be?', options: ['A PDF in the repo', 'A live page you control with contact details', 'A paragraph in the store description', 'Optional'], correctIndex: 1, explanation: 'A real, reachable page.' },
    ],
  },
  {
    id: 'mob-128', moduleId: 'mm-m8', minutes: 24,
    title: 'Level 4 · Junior to Senior: What Actually Changes',
    summary: 'The roadmap past tutorials: architecture, release ownership, debugging under pressure, and the judgement to say no to a feature.',
    video: { id: 'h5HE0Lu1--U', title: 'React Native Roadmap 2025 | Become a Senior Mobile Dev', channel: 'notJust\u2024dev' },
    takeaways: [
      'Juniors finish screens. Seniors own a release, a crash rate and a decision with a written reason.',
      'Depth beats breadth: one stack you can debug at 2 a.m. is worth more than five you have watched videos about.',
      'The highest-paid skill is diagnosis: reproducing a bug from a vague user report, quickly.',
    ],
    body: [
      'The jump is not about knowing more APIs. It is about being trusted with ambiguity: given "the app feels slow on cheap phones", a senior measures, finds the cause, proposes a fix with a cost, and ships it without hand-holding.',
      'Build a habit of written decisions: one page per non-obvious choice, the options considered, and why. Six months later that file answers the question you will otherwise argue about again.',
      'Practice reading other people\u2019s code and crash logs. Both are skills you can drill this month: pick an open-source React Native app, find a closed issue, and follow how it was fixed.',
      'And keep a live app in the store, however small. Nothing teaches production like a stranger using your software, and nothing in an interview beats "here is something I shipped and maintain".',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Seniors own a release and a decision, not just a screen.', es: 'Los senior poseen un lanzamiento y una decisión.', fr: 'Les seniors possèdent une mise en production et une décision.', yo: 'Àwọn agbára ń ṣàkóso ìgbéjáde àti ìpinnu.' },
      { time: '07:20', seconds: 440, en: 'One stack you can debug at 2 a.m. beats five you have watched.', es: 'Un stack que puedes depurar de madrugada vale más.', fr: 'Une stack que vous savez déboguer vaut mieux que cinq vues.', yo: 'Èyí tí o lè ṣàtúnṣe ní òru ju máràárùn-ún tí o kàn wò.' },
    ],
    quiz: [
      { prompt: 'What separates a senior from a junior?', options: ['More frameworks', 'Owning a release and defending a decision', 'Faster typing', 'More certificates'], correctIndex: 1, explanation: 'Ownership and judgement.' },
      { prompt: 'What is the most valuable debugging skill?', options: ['Memorising APIs', 'Reproducing a vague report quickly', 'Writing long code', 'Design tools'], correctIndex: 1, explanation: 'Diagnosis is the scarce skill.' },
    ],
  },
  {
    id: 'mob-129', moduleId: 'mm-m8', minutes: 30,
    title: 'Level 4 · Build the App You Will Show People',
    summary: 'A complete CRUD app \u2014 list, detail, create, edit, delete, with loading and error states \u2014 built end to end and then written up properly.',
    video: { id: 'FRpLxVuIhSw', title: 'React Native CRUD App | Build a Complete Project', channel: 'Dave Gray' },
    takeaways: [
      'A CRUD app with all four states working is a portfolio piece; a beautiful screen with fake data is a screenshot.',
      'Ship it: a public store link or a downloadable build beats a repository nobody can run.',
      'Write the README a hiring manager needs \u2014 what it does, screenshots, how to run it, what you would do next.',
    ],
    body: [
      'Follow the build, then change it. Pick a domain you actually know \u2014 a market price tracker, a church rota, a study planner \u2014 and rebuild the CRUD logic for that. Copying teaches syntax; changing it teaches design.',
      'Make the boring parts real: an empty state with a call to action, an error state with retry, a confirmation before delete, and a loading skeleton. Those four decisions are what interviewers look for when they open your app on their phone.',
      'Then record a three-minute demo video: the problem, the app, one interesting technical decision. Post it publicly. Most candidates send a CV; you will send evidence.',
      'Keep the scope small enough to finish. An app with five screens that works is worth ten with twenty screens that half-work, and "finished" is a skill you are actually being hired for.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Load, empty, error, success. Build all four before you polish one.', es: 'Carga, vacío, error, éxito. Construye los cuatro estados.', fr: 'Chargement, vide, erreur, succès. Construisez les quatre états.', yo: 'Ìgbéwọ́lé, òfo, àṣìṣe, àṣeyọrí. Kọ́ gbogbo wọn.' },
      { time: '10:15', seconds: 615, en: 'A store link beats a repository nobody can run.', es: 'Un enlace a la tienda vale más que un repositorio.', fr: 'Un lien vers le magasin vaut mieux qu\u2019un dépôt.', yo: 'Ìjápọ̀ sí ilé ìtajà dára ju repository.' },
    ],
    quiz: [
      { prompt: 'What makes a portfolio app credible?', options: ['Fancy animations', 'All four states working and a real link', 'A long README', 'A dark theme'], correctIndex: 1, explanation: 'Working states plus shippable link.' },
      { prompt: 'What belongs in the README first?', options: ['Your life story', 'What the app does and how to run it', 'Licence text', 'Every dependency'], correctIndex: 1, explanation: 'Purpose and run instructions.' },
    ],
  },
  {
    id: 'mob-130', moduleId: 'mm-m8', minutes: 26,
    title: 'Level 4 · The Mobile Interview, Honestly',
    summary: 'What you will actually be asked: JavaScript fundamentals, layout, list performance, offline behaviour, and how you would debug a crash you cannot reproduce.',
    video: { id: 'LMCzA-DJ3bc', title: 'React Native Mock Interview with a Senior Software Engineer', channel: 'webdecoded' },
    takeaways: [
      'Prepare stories, not definitions: a bug you fixed, a release you shipped, a decision you defended.',
      'Expect fundamentals \u2014 closures, async, memoisation \u2014 plus platform questions about back buttons, permissions and app size.',
      'Ask about release process, crash monitoring and review cadence. Their answers tell you whether the team is real.',
    ],
    body: [
      'A good interviewer is testing whether you can be trusted with a production app: can you reason about a bug you have never seen, do you write code a colleague can read, do you know where the limits are.',
      'Practise out loud. Pick three projects and be ready to spend five minutes on each: the problem, the architecture, the hardest bug, what you would change. Rambling about frameworks is the most common way strong candidates lose offers.',
      'On salary, ask about the range first and answer with a range and a reason. In Lagos, entry-level mobile roles commonly sit around \u20a6150,000\u2013\u20a6400,000 a month, mid-level around \u20a6400,000\u2013\u20a6800,000, and senior work with release ownership goes above \u20a61m \u2014 remote roles paid in dollars are several times higher, and correspondingly more competitive.',
      'Interview the employer too: how do releases ship, who watches the crash dashboard, what happened in the last incident. Teams that cannot answer are teams where you will be firefighting alone.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Tell me about a bug you fixed. That question decides most interviews.', es: 'Cuéntame un error que arreglaste. Esa pregunta decide.', fr: 'Parlez-moi d\u2019un bug corrigé. Cette question décide.', yo: 'Sọ nípa ìṣòro tí o ṣàtúnṣe. Ìbéèrè yìí ń pinnu.' },
      { time: '09:40', seconds: 580, en: 'Ask who watches the crash dashboard. Silence is an answer.', es: 'Pregunta quién vigila los fallos. El silencio responde.', fr: 'Demandez qui surveille les crashs. Le silence répond.', yo: 'Bèèrè ẹni tí ń wo àwọn ìkùnà. Ìdákẹ́ jẹ́ ìdáhùn.' },
    ],
    quiz: [
      { prompt: 'What should you prepare for an interview?', options: ['Framework definitions', 'Specific stories about bugs and releases', 'A list of libraries', 'Design trends'], correctIndex: 1, explanation: 'Stories prove judgement.' },
      { prompt: 'What should you ask the employer?', options: ['Nothing', 'How releases ship and who watches crashes', 'Their budget for snacks', 'Their competitor list'], correctIndex: 1, explanation: 'Reveals whether the team is real.' },
    ],
  },
  {
    id: 'mob-901', moduleId: 'mm-m8', minutes: 60, studio: true,
    title: 'Capstone · Ship an App a Stranger Can Install',
    summary: 'The final submission: a working app with real users, a store or TestFlight link, a privacy note and a demo video you can send to an employer.',
    takeaways: [
      'Finished beats ambitious. One flow that works end to end, on a real phone, with real data.',
      'Everything a reviewer needs is on one page: link, screenshots, three minutes of video, what you built and why.',
      'Get five strangers to install it and watch them use it without your help. That session is your grade.',
    ],
    body: [
      'Choose a task you can complete in the time you have: a job application tracker, a price list for a family business, a study timer with offline notes. Write the user sentence first \u2014 "Amaka can add a job and see which applications she has not followed up" \u2014 then build only what serves it.',
      'Ship it through the full path: internal testing build, install on a phone that has never run it, fix what breaks, then a staged release. Record the crash-free session rate you see before and after you fix things.',
      'Write a one-page submission document: the problem, the users, the screens, the hardest technical decision with its trade-off, and what you would build next. This page is what turns an app into evidence of judgement.',
      'Submit the link, the demo video and the page together. Anything less and a busy reviewer will bounce; this is the difference between "did a course" and "can be trusted with a release".',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Finished beats ambitious. One flow, working, on a real phone.', es: 'Terminado vale más que ambicioso.', fr: 'Terminé vaut mieux qu\u2019ambitieux.', yo: 'Píparí sàn ju ìfẹ́ ńlá lọ.' },
      { time: '20:00', seconds: 1200, en: 'Watch five strangers use it without your help. That is the grade.', es: 'Mira a cinco desconocidos usarlo sin ayuda.', fr: 'Regardez cinq inconnus l\u2019utiliser sans aide.', yo: 'Wo bí ènìyàn márùn-ún ṣe ń lò ó láìsí ìrànlọ́wọ́.' },
    ],
    quiz: [
      { prompt: 'What is the capstone standard?', options: ['The most features possible', 'One flow that works end to end on a real device', 'The prettiest prototype', 'A written report only'], correctIndex: 1, explanation: 'Working and shipped beats ambitious.' },
      { prompt: 'What must be in the submission?', options: ['Only the code', 'Link, demo video and a one-page write-up', 'A CV', 'A design file'], correctIndex: 1, explanation: 'Evidence of judgement.' },
    ],
  },
];
