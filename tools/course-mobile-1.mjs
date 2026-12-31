// Mobile App Development — modules 1-3 (lessons 101-113)
export const PART1 = [
  {
    id: 'mob-101', moduleId: 'mm-m1', minutes: 18,
    title: 'Level 1 · What Actually Gets Installed on the Phone',
    summary: 'A quick, honest look at what a mobile app really is before you type a single line: a package, a runtime and a set of permissions the operating system refuses to hand over without asking.',
    video: { id: 'gvkqT_Uoahw', title: 'React Native in 100 Seconds', channel: 'Fireship' },
    takeaways: [
      'An app is not a website in a frame. It is a signed package the phone installs, sandboxed from other apps and from the file system.',
      'Every app runs on a borrowed budget: the operating system can kill it for memory, battery or background data at any moment.',
      'The same code can ship to Android and iOS only where the platform features you use have a plug-in that exists on both.',
    ],
    body: [
      'When a user taps Install, the store hands the phone a signed bundle: compiled code, images, fonts and a manifest that lists every permission the app is allowed to ask for. The phone checks the signature, then runs that code inside a sandbox that cannot read another app\u2019s files.',
      'That sandbox is why mobile is not "the web on a small screen". You have no server you control, no unlimited memory, and no guarantee your process survives the next phone call. Everything you build has to assume it can be paused and restarted.',
      'The platforms also differ in the boring places: how back buttons behave, how notifications are approved, how the store reviews your release. Knowing this on day one saves you from re-writing half an app in month three.',
      'For the phones most of your users actually hold \u2014 mid-range Android with 3 GB of RAM, storage that is nearly full, and data bought in small bundles \u2014 "it runs on my laptop" is not a test. The phone is the test.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'One codebase, two app stores, or two codebases. That is the real decision.', es: 'Un código, dos tiendas, o dos códigos. Esa es la decisión real.', fr: "Un code, deux magasins d'applis, ou deux codes. C'est le vrai choix.", yo: 'Kóòdù kan, ibi ìtajà méjì, tàbí kóòdù méjì.' },
      { time: '01:10', seconds: 70, en: 'The phone is slower, smaller and less patient than your laptop. Build for that phone.', es: 'El teléfono es más lento y menos paciente que tu portátil.', fr: 'Le téléphone est plus lent et moins patient que votre ordinateur.', yo: 'Fọ́nù ló máa ń lọ jẹ́jẹ́ ju kọ̀mpútà rẹ.' },
    ],
    quiz: [
      { prompt: 'What does installing an app actually put on the phone?', options: ['A bookmark to a website', 'A signed package of code and assets that runs in a sandbox', 'A browser tab', 'A copy of the developer\u2019s server'], correctIndex: 1, explanation: 'Code plus assets, signed and sandboxed.' },
      { prompt: 'Why should you test on a mid-range Android?', options: ['Because it looks nicer', 'Because the store requires it', 'Because that is the phone most of your users actually have', 'Because emulators are banned'], correctIndex: 2, explanation: 'Real devices, real limits.' },
    ],
  },
  {
    id: 'mob-102', moduleId: 'mm-m1', minutes: 22,
    title: 'Level 1 · Choosing Your Stack Without Regret',
    summary: 'React Native, Flutter or fully native \u2014 decided in one sitting by looking at the jobs you want, the hardware you need and the time you have.',
    video: { id: '2keMefdv9s4', title: 'React Native VS Flutter | I analysed the app development market for both', channel: 'GeeksforGeeks' },
    takeaways: [
      'Pick the stack your current skills transfer into. React Native reuses JavaScript; Flutter asks you to learn Dart properly.',
      'Check the one hardware feature your app cannot live without before you commit \u2014 then check that a maintained plug-in exists for it on both platforms.',
      'Write the decision down with its reason and the date. Re-deciding every month is how side projects die.',
    ],
    body: [
      'Both cross-platform stacks give you one codebase and two stores. The differences that bite are build time, how much of the UI you can customise without dropping into native code, and how quickly the ecosystem answers a problem you hit at 1 a.m.',
      'React Native suits anyone already comfortable with JavaScript or React: your components look familiar and the learning curve is mostly about layout and native modules. Flutter gives you pixel-identical screens and a very consistent widget system, at the cost of learning a new language.',
      'Native (Kotlin for Android, Swift for iOS) is the right call for games, heavy camera or audio work, and anything that must squeeze the last 10% of performance. It is the wrong call for a first app when you have six weeks and one pair of hands.',
      'Whichever you choose, the portable skill is the same: thinking in screens, state and data flow. That transfers to every stack you touch afterwards \u2014 so do not agonise, commit, and start building.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Both stacks ship to both stores. The real difference is how fast you can fix what breaks.', es: 'Ambos stacks llegan a las dos tiendas. La diferencia real es la velocidad de arreglo.', fr: 'Les deux stacks vont sur les deux magasins. La différence, c\u2019est la vitesse de correction.', yo: 'Àwọn méjèèjì lọ sí ibi ìtajà méjì.' },
      { time: '03:40', seconds: 220, en: 'Choose the one your existing skills make cheaper this month, not the one that wins arguments online.', es: 'Elige la que tus habilidades actuales hacen más barata este mes.', fr: 'Choisissez celle que vos compétences rendent moins chère ce mois-ci.', yo: 'Yan èyí tí ìmọ̀ rẹ ti ń ṣe rọrùn báyìí.' },
    ],
    quiz: [
      { prompt: 'Which is the strongest reason to choose React Native first?', options: ['It is always faster', 'You already write JavaScript and React', 'It needs no testing', 'It avoids the app stores'], correctIndex: 1, explanation: 'Reuse what you know; momentum beats purity.' },
      { prompt: 'When is native the right answer?', options: ['For every first app', 'When you have no designer', 'For games and heavy camera or audio work', 'When you want fewer downloads'], correctIndex: 2, explanation: 'Heavy hardware work justifies native.' },
    ],
  },
  {
    id: 'mob-103', moduleId: 'mm-m1', minutes: 24,
    title: 'Level 1 · A Green Build on Your Own Phone in One Sitting',
    summary: 'Install Expo, start the dev server, scan a QR code and see your first screen running on the phone in your hand \u2014 no emulator, no Android Studio.',
    video: { id: 'J2j1yk-34OY', title: 'Complete React Native Tutorial #1 - Introduction & Setup (Expo)', channel: 'Net Ninja' },
    takeaways: [
      'Expo Go on a real phone is the fastest possible feedback loop. Ship the boring setup before you design anything.',
      'Learn where the logs are before you need them: the terminal for the bundler, the shaking-device menu for runtime errors.',
      'Commit a project that runs on someone else\u2019s machine \u2014 that is the first proof you can work on a team.',
    ],
    body: [
      'Run the create command, start the server, install Expo Go on the phone and scan the code. Within a minute you should be looking at a blank screen with text on it that you wrote. That loop \u2014 save, see it on the phone \u2014 is the whole job compressed into ten seconds.',
      'If the phone and the laptop are on different networks, the QR will time out. Same Wi-Fi first; tunnel mode only when you have to demo away from home. When a build fails, read the first red line, not the last one \u2014 the cause is nearly always at the top.',
      'Set up version control immediately and push. A repository with one honest commit that installs and runs is worth more in an interview than three abandoned projects you cannot reproduce.',
      'Keep a short setup note in the README: which command starts it, which version of Node, and the one error you hit and how you fixed it. Future you, and every teammate, will thank you.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Install Expo Go, scan the code, and your phone becomes the preview.', es: 'Instala Expo Go, escanea el código y tu teléfono es la vista previa.', fr: 'Installez Expo Go, scannez le code, votre téléphone devient l\u2019aperçu.', yo: 'Fi Expo Go sórí fọ́nù, kí o sì ya kóòdù náà.' },
      { time: '05:20', seconds: 320, en: 'When it goes red, the cause is usually the first line of the stack, not the last.', es: 'Cuando sale en rojo, la causa suele ser la primera línea del stack.', fr: "Quand c\u2019est rouge, la cause est souvent la première ligne de la pile.", yo: 'Ìdí rẹ̀ máa ń wà ní ìlà àkọ́kọ́.' },
    ],
    quiz: [
      { prompt: 'What is the fastest way to see your first screen on a real phone?', options: ['Build a signed APK', 'Expo Go plus the dev server QR code', 'Wait for store review', 'Upload to a website'], correctIndex: 1, explanation: 'Expo Go gives an instant loop.' },
      { prompt: 'A red error appears. Where is the cause?', options: ['The last line of the stack', 'Usually the first line of the stack trace', 'In the store listing', 'In the phone\u2019s settings'], correctIndex: 1, explanation: 'Read the top of the trace first.' },
    ],
  },
  {
    id: 'mob-104', moduleId: 'mm-m1', minutes: 20,
    title: 'Level 1 · The Budget the Phone Never Tells You About',
    summary: 'Battery, data and memory are the limits nobody warns beginners about. Waking a sensor in the background is what gets your app uninstalled.',
    video: { id: '-6mEvkLOlno', title: 'Optimize your app battery drain using Android Vitals wake lock metric', channel: 'Android Developers' },
    takeaways: [
      'A wake lock held in the background is the single most common reason users see your app in the battery list and delete it.',
      'Android and iOS both publish per-app vitals \u2014 learn to read them instead of guessing where the drain comes from.',
      'Assume the network disappears mid-request: queue the work, show the user what happened, retry politely.',
    ],
    body: [
      'A phone treats your app as a guest. If the guest keeps the lights on, the platform notices: Android Vitals and iOS battery screens log exactly how many wake locks, crashes and excessive wake-ups your app caused, and the store uses those numbers when it decides whether to feature you.',
      'The rule that follows is simple: do heavy work while the screen is open, and hand the rest to the platform\u2019s scheduling APIs (WorkManager on Android, background tasks on iOS) so the system can batch it with everything else instead of waking the phone for you alone.',
      'Data is the same story with naira attached. A request that returns 2 MB of unused JSON costs your user money on every open. Ask the API for the fields you render, cache what does not change, and compress images before upload.',
      'Memory is quieter but deadlier on cheap phones: one large image held in a list row can crash the app on a 2 GB device while running perfectly on yours. Test with the phone you can borrow, not the one you wish you had.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Holding a wake lock in the background is how an app gets uninstalled.', es: 'Mantener un wake lock en segundo plano es cómo una app se desinstala.', fr: 'Garder un wake lock en arrière-plan fait désinstaller une app.', yo: 'Fífi ìmọ́lẹ̀ dúró ní ẹ̀yìn ni ó ń mú kí wọ́n yọ app kúrò.' },
      { time: '02:30', seconds: 150, en: 'Read the vitals the store already gives you instead of guessing.', es: 'Lee los vitales que la tienda ya te da en lugar de adivinar.', fr: 'Lisez les statistiques déjà fournies au lieu de deviner.', yo: 'Ka àwọn ìsirò tí ilé ìtajà fi fún ọ.' },
    ],
    quiz: [
      { prompt: 'What most reliably gets an app uninstalled for battery use?', options: ['A dark theme', 'A background wake lock held for no good reason', 'Too many screens', 'Using flexbox'], correctIndex: 1, explanation: 'Unnecessary wake locks burn battery and trust.' },
      { prompt: 'Where do you find real battery and crash numbers per app?', options: ['In the code comments', 'Nowhere', 'Android Vitals and the iOS battery settings', 'In the app store title'], correctIndex: 2, explanation: 'Both platforms publish per-app vitals.' },
    ],
  },
  {
    id: 'mob-105', moduleId: 'mm-m2', minutes: 26,
    title: 'Level 2 · Your First Real Screen: Components and JSX',
    summary: 'The whole of React Native UI in one idea: a screen is a tree of small components, each returning a description of what should appear.',
    video: { id: '0-S5a0eXPoc', title: 'React Native Tutorial for Beginners - Build a React Native App', channel: 'Programming with Mosh' },
    takeaways: [
      'There is no HTML on a phone. View, Text, Image, ScrollView and TextInput replace div, span and p.',
      'Every component is a function that returns markup and takes props \u2014 keep them small enough to read in one screen.',
      'State lives in the component that owns it and flows downward; if two siblings need it, lift it to their parent.',
    ],
    body: [
      'Follow along with a real build rather than reading ten tutorials. Type the screen yourself, break it deliberately, and watch which line goes red \u2014 that is how the mental model sticks.',
      'Name components after what the user sees (JobCard, PriceRow, EmptyState), not after what they contain. A folder of ScreenHeader, JobCard and PrimaryButton is immediately understandable to the next developer; a folder of Component1, Component2 is a resignation letter.',
      'Early on, resist adding a styling library or a state library. Plain StyleSheet and useState get you through your first two screens and teach you what the libraries are actually solving.',
      'The moment your screen file passes about 200 lines, split it. Small components are easier to reason about, easier to test and cheaper to re-render.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'View and Text are your div and span on a phone.', es: 'View y Text son tu div y span en el teléfono.', fr: 'View et Text sont vos div et span sur téléphone.', yo: 'View àti Text ni div àti span lórí fọ́nù.' },
      { time: '08:15', seconds: 495, en: 'If two screens need the same data, lift it up to their parent.', es: 'Si dos pantallas necesitan los mismos datos, súbelos al padre.', fr: 'Si deux écrans ont besoin des mêmes données, remontez-les au parent.', yo: 'Tí ojú-ìwé méjì bá nílò dátà kan náà, gbé e sókè.' },
    ],
    quiz: [
      { prompt: 'Which component replaces a div in React Native?', options: ['Text', 'View', 'Image', 'Input'], correctIndex: 1, explanation: 'View is the box; Text is for words.' },
      { prompt: 'Two sibling components need the same value. What do you do?', options: ['Duplicate it in both', 'Put it in a global variable', 'Lift it to their parent and pass it down', 'Store it in a file'], correctIndex: 2, explanation: 'Lift state to the closest common parent.' },
    ],
  },
  {
    id: 'mob-106', moduleId: 'mm-m2', minutes: 22,
    title: 'Level 2 · Laying Out Screens with Flexbox',
    summary: 'No floats, no percentages, no margins fighting each other. Flexbox does layouts on mobile, and five properties cover almost everything you will build.',
    video: { id: 'z41nmI5UMMI', title: 'React Native Tutorial - 25 - Layout with Flexbox', channel: 'Codevolution' },
    takeaways: [
      'Every View is a flex container by default with a column direction \u2014 that one default explains most beginner confusion.',
      'flexDirection, justifyContent, alignItems, gap and flex cover the overwhelming majority of mobile layouts.',
      'Give lists and long screens flex: 1 so they take the space left over instead of guessing pixel heights.',
    ],
    body: [
      'Think of every view as a shelf. justifyContent moves items along the shelf; alignItems moves them across it; gap puts breathing room between them. Once you can picture the shelf, you can read any layout bug in seconds.',
      'Avoid fixed heights on anything that contains text. Fonts scale when a user turns up text size, and a 48-pixel row becomes a clipped, unreadable one. Use padding and let content decide the height.',
      'Percentages mostly get replaced by flex values and gap. If you find yourself computing a width with a calculator, there is almost always a flex answer that also survives a different screen width.',
      'Then check it on the three sizes that matter: a small 360-wide Android, a tall modern phone, and a tablet. One screenshot of each belongs in your pull request.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Every view is a column by default. That is the whole trap.', es: 'Cada vista es una columna por defecto. Ese es el truco.', fr: 'Chaque vue est une colonne par défaut. C\u2019est le piège.', yo: 'Gbogbo view jẹ́ ọ̀wọ̀n-ìlà ní ìpilẹ̀.' },
      { time: '06:00', seconds: 360, en: 'Use padding instead of fixed heights so text can breathe.', es: 'Usa padding en lugar de alturas fijas.', fr: 'Utilisez du padding au lieu de hauteurs fixes.', yo: 'Lo padding dípò gíga tí ó dúró ṣinṣin.' },
    ],
    quiz: [
      { prompt: 'What is the default flexDirection of a View?', options: ['row', 'column', 'row-reverse', 'none'], correctIndex: 1, explanation: 'Column is the default on mobile.' },
      { prompt: 'Why avoid fixed heights on text rows?', options: ['They slow the app', 'Larger system text gets clipped', 'The store rejects them', 'They break flexbox'], correctIndex: 1, explanation: 'Accessibility text sizes will overflow.' },
    ],
  },
  {
    id: 'mob-107', moduleId: 'mm-m2', minutes: 24,
    title: 'Level 2 · Lists That Survive a Thousand Items',
    summary: 'FlatList only renders what is on screen. Get keyExtractor, pagination and pull-to-refresh right and your feed feels instant even on a weak phone.',
    video: { id: 'i4jKoTlSqvI', title: 'Infinite Scroll in React Native: Pagination with FlatList', channel: 'notJust\u2024dev' },
    takeaways: [
      'Never map a long array inside a ScrollView \u2014 FlatList recycles rows and is the difference between 60 fps and a frozen screen.',
      'keyExtractor must return a stable unique id. Row index as a key is a bug waiting for its first delete.',
      'Paginate on onEndReached with a guard flag so scrolling does not fire three identical requests.',
    ],
    body: [
      'A FlatList asks you three questions: which data, how to draw one row, and how to identify a row. Answer those well and the list handles memory for you, mounting a window of rows around the viewport instead of the whole array.',
      'Pagination is a small state machine: page number, loading flag, and "no more results". Without the loading guard, one flick at the bottom triggers several requests and your server sees duplicates with the same data.',
      'Use onRefresh plus refreshing for pull-to-refresh, and always give the empty state real words \u2014 "No jobs match yet" beats a blank white screen that looks broken. Show the error state too, with a retry button.',
      'Then measure it. Ten thousand rows on a borrowed mid-range phone, profiled once, will teach you more about mobile performance than any article.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'FlatList draws a window of rows, not the whole list.', es: 'FlatList dibuja una ventana de filas, no toda la lista.', fr: 'FlatList dessine une fenêtre de lignes, pas toute la liste.', yo: 'FlatList kì í ya gbogbo ìlà, ojú fèrèsé ni.' },
      { time: '09:30', seconds: 570, en: 'One guard flag stops the same page loading three times.', es: 'Un flag de guardia evita cargar la misma página tres veces.', fr: 'Un seul drapeau empêche de charger trois fois la même page.', yo: 'Àmì kan ṣoṣo máa ń dẹ́kun ìgbà mẹ́ta.' },
    ],
    quiz: [
      { prompt: 'Why not render a long array with map inside a ScrollView?', options: ['It looks wrong', 'Everything mounts at once and the phone struggles', 'The store rejects it', 'Keys stop working'], correctIndex: 1, explanation: 'FlatList virtualises rows.' },
      { prompt: 'What causes duplicate page loads on scroll?', options: ['keyExtractor', 'Missing loading guard on onEndReached', 'gap in styles', 'flex: 1'], correctIndex: 1, explanation: 'Guard the request with a flag.' },
    ],
  },
  {
    id: 'mob-108', moduleId: 'mm-m2', minutes: 20,
    title: 'Level 2 · Text Input and the Keyboard That Covers It',
    summary: 'Half of all "the app is broken" reports on phones are actually a keyboard sitting on top of a button. Fix it properly once.',
    video: { id: 'Y51mDfAhd4E', title: 'Keyboard Handling tutorial for React Native apps', channel: 'Expo' },
    takeaways: [
      'Wrap form screens in KeyboardAvoidingView with the right behaviour per platform (padding on iOS, height on Android).',
      'Set keyboardType, autoCapitalize and returnKeyType on every input \u2014 users notice and stop making typo-driven complaints.',
      'Dismiss the keyboard deliberately: returnKeyType="done", tapping outside, and scrolling all should close it.',
    ],
    body: [
      'On iOS the keyboard overlays your content; on Android it usually resizes the window. That is why the same screen behaves differently on two phones, and why you test both before calling a form finished.',
      'Use the right keyboard for the data: a phone field should open the number pad, an email field must not capitalise the first letter, and a PIN field should not offer a dictionary. These attributes cost one line each and remove a whole class of support messages.',
      'Give every input a visible label \u2014 not only placeholder text, which disappears the instant someone starts typing \u2014 and show validation messages directly under the field that failed.',
      'Finally, keep the primary button reachable. If the action sits at the bottom of a long form, put the whole screen in a scroll view and let KeyboardAvoidingView lift it, so the last thing a user does is not a guessing game.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'iOS overlays the keyboard, Android resizes the window. Test both.', es: 'iOS superpone el teclado, Android redimensiona. Prueba ambos.', fr: 'iOS superpose le clavier, Android redimensionne. Testez les deux.', yo: 'iOS fi keyboard bo, Android yí ojú fèrèsé padà.' },
      { time: '04:20', seconds: 260, en: 'A label above the field survives typing. A placeholder does not.', es: 'Una etiqueta sobre el campo sobrevive a escribir.', fr: 'Un libellé au-dessus du champ survit à la saisie.', yo: 'Orúkọ tí ó wà lókè pápá kì í pòó.' },
    ],
    quiz: [
      { prompt: 'Which component keeps a form above the keyboard?', options: ['ScrollView only', 'KeyboardAvoidingView', 'SafeAreaView', 'FlatList'], correctIndex: 1, explanation: 'KeyboardAvoidingView adjusts for the keyboard.' },
      { prompt: 'Why give an email input autoCapitalize="none"?', options: ['It looks modern', 'Capitalised emails get typed wrong', 'It saves battery', 'It enables validation'], correctIndex: 1, explanation: 'Wrong caps cause failed sign-ins.' },
    ],
  },
  {
    id: 'mob-109', moduleId: 'mm-m3', minutes: 24,
    title: 'Level 3 · Navigation with Expo Router',
    summary: 'A file in the app folder is a screen; a folder is a section. Routing you can read at a glance beats a config file you cannot.',
    video: { id: 'cRuChlT5LBU', title: 'Expo Router Tutorial - 3 - File-based Routing', channel: 'Codevolution' },
    takeaways: [
      'Every file in app/ becomes a route, and the file name becomes the URL \u2014 which makes deep links work without extra wiring.',
      'A _layout file wraps everything beneath it: that is where you put a stack, tabs or a shared header.',
      'Dynamic segments like [id] turn one file into a screen for every record instead of copy-pasting a screen per item.',
    ],
    body: [
      'File-based routing removes the map-versus-reality problem. Instead of hunting for where a screen is registered, you open the folder and read it like a table of contents.',
      'Group routes in parentheses \u2014 (tabs), (auth) \u2014 when you want them organised without changing the URL. That is how you get a logged-out auth flow that never appears in the main tab bar.',
      'Keep the layout thin. Layouts should compose navigators and providers, not fetch data; a layout that does network work will re-run on every route change and confuse you at the worst moment.',
      'Learn one debugging rule early: if a new screen does not appear, check the file is inside app/, is not named with an underscore, and exports a default component. That covers nearly every "routing is broken" hour.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Each file in the app folder is a screen. The folder is your sitemap.', es: 'Cada archivo en la carpeta app es una pantalla.', fr: 'Chaque fichier du dossier app est un écran.', yo: 'Fáìlì kọ̀ọ̀kan nínú app jẹ́ ojú-ìwé.' },
      { time: '05:40', seconds: 340, en: 'A layout wraps everything under it \u2014 put tabs and providers there.', es: 'Un layout envuelve todo debajo: pon tabs y providers ahí.', fr: 'Un layout enveloppe tout en dessous : mettez-y les onglets.', yo: 'Layout máa ń yí gbogbo nǹkan tí ó wà nísàlẹ̀.' },
    ],
    quiz: [
      { prompt: 'In Expo Router, what does a file inside app/ become?', options: ['A component library', 'A route', 'A test', 'An asset'], correctIndex: 1, explanation: 'Files are routes.' },
      { prompt: 'What is a _layout file for?', options: ['Styling only', 'Wrapping the routes below it with shared navigation and providers', 'Storing secrets', 'Building the APK'], correctIndex: 1, explanation: 'Layouts compose navigators and providers.' },
    ],
  },
  {
    id: 'mob-110', moduleId: 'mm-m3', minutes: 26,
    title: 'Level 3 · Stacks, Tabs and Passing Parameters',
    summary: 'Two navigators cover most apps: a stack for depth and tabs for breadth. Learn how params travel and how the back button should behave.',
    video: { id: 'zUfPhL_EU2Y', title: 'React Navigation v8 Crash Course \u2014 Liquid Glass, Tabs & More', channel: 'Code with Beto' },
    takeaways: [
      'Tabs are for destinations that are always available; a stack is for drilling into one item and coming back.',
      'Navigation params carry ids, not whole objects \u2014 the destination screen fetches fresh data from the id.',
      'Decide what the hardware back button does on Android before a user discovers it for you.',
    ],
    body: [
      'A tab bar answers "where can I go?" and a stack answers "how did I get here?". Mixing them up produces the two classic bad apps: everything in one giant stack with no way home, or tabs inside tabs until the back button is meaningless.',
      'Pass the smallest possible parameter: an order id, a job id, a slug. On the destination screen, fetch the record by that id so the screen is always correct even when the data changed while the user was reading the list.',
      'Handle the Android back button explicitly on screens with unsaved input \u2014 confirm before discarding \u2014 and make sure returning to a tab keeps its scroll position instead of resetting to the top.',
      'When a flow has more than three steps (a checkout, an application), model it in a stack of its own so it can be entered and exited cleanly. "You cannot get here from there" bugs are almost always a missing nested navigator.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Tabs are breadth. Stacks are depth. Do not mix them blindly.', es: 'Las pestañas son amplitud. Las pilas son profundidad.', fr: 'Les onglets sont la largeur. Les piles sont la profondeur.', yo: 'Tabs jẹ́ ìbòò, stack jẹ́ jíjìn.' },
      { time: '07:10', seconds: 430, en: 'Pass the id, fetch the record on the next screen.', es: 'Pasa el id, busca el registro en la siguiente pantalla.', fr: 'Passez l\u2019identifiant, récupérez l\u2019enregistrement ensuite.', yo: 'Fi id ránṣẹ́, kí ojú-ìwé tó ń bọ̀ wá dátà náà.' },
    ],
    quiz: [
      { prompt: 'What should you pass between screens?', options: ['The whole object', 'An id the next screen fetches by', 'A global variable', 'The previous screen\u2019s state'], correctIndex: 1, explanation: 'Ids keep data fresh.' },
      { prompt: 'When do you need a nested navigator?', options: ['Never', 'For flows of several steps that start and end together', 'For every screen', 'Only on iOS'], correctIndex: 1, explanation: 'Multi-step flows deserve their own stack.' },
    ],
  },
  {
    id: 'mob-111', moduleId: 'mm-m3', minutes: 22,
    title: 'Level 3 · State Without the Ceremony',
    summary: 'useState for one screen, context for a theme or session, a tiny store when several screens share the same facts. Anything more is decoration.',
    video: { id: 'KCr-UNsM3vA', title: 'React state management crash course | Zustand', channel: 'Hitesh Choudhary' },
    takeaways: [
      'Start with useState. Move to context or Zustand only when three or more distant screens need the same value.',
      'Separate server data from UI state: server data needs caching and refetching, UI state does not.',
      'Never store what you can derive. Total, count and "all selected" should be computed, not held in a second variable.',
    ],
    body: [
      'The most expensive state bug is duplication: the same fact stored twice, drifting apart silently. If a value can be calculated from others, calculate it in render and delete the copy.',
      'Context is not a state manager; it is a delivery mechanism. It re-renders every consumer when the value changes, so keep the value small and memoise it or your whole app redraws on one keystroke.',
      'A tiny store earns its place when unrelated screens share the same facts \u2014 session, cart, offline queue \u2014 and you are tired of threading props through five layers. Zustand gets you there in a dozen lines with no ceremony.',
      'Whatever you choose, write one rule in the README: where each kind of state lives. Team arguments about state are usually arguments about undeclared ownership.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'Duplicated state is the bug you will debug longest.', es: 'El estado duplicado es el error que más tiempo cuesta.', fr: "L\u2019état dupliqué est le bug le plus long à corriger.", yo: 'Ìsọfúnni tí a tún ṣe lẹ́ẹ̀mejì ni ó ń fa ìṣòro.' },
      { time: '06:30', seconds: 390, en: 'Context delivers; it does not manage. Keep the value small.', es: 'El contexto entrega; no gestiona. Mantenlo pequeño.', fr: 'Le contexte livre ; il ne gère pas. Gardez-le petit.', yo: 'Context kì í ṣàkóso, ó ń fi nǹkan ránṣẹ́.' },
    ],
    quiz: [
      { prompt: 'When should you stop using useState alone?', options: ['Immediately', 'When several distant screens need the same value', 'When you have more than one file', 'Never'], correctIndex: 1, explanation: 'Shared, distant state is the trigger.' },
      { prompt: 'Which value should NOT be stored in state?', options: ['The typed search text', 'A derived total you can compute', 'The selected tab', 'A loading flag'], correctIndex: 1, explanation: 'Derive instead of duplicating.' },
    ],
  },
  {
    id: 'mob-112', moduleId: 'mm-m3', minutes: 22,
    title: 'Level 3 · Fetching Data: Loading, Error, Retry',
    summary: 'Every network call is three screens: loading, success, failure. Most apps build only the middle one and then blame the network.',
    video: { id: 'DTBta08fXGU', title: 'Full React Tutorial #19 - Handling Fetch Errors', channel: 'Net Ninja' },
    takeaways: [
      'A request needs four states: loading, data, error and empty. Build all four on purpose.',
      'Check response.ok \u2014 fetch does not throw on a 500, it happily hands you an error page as data.',
      'Always attach an abort controller and a timeout; a hanging spinner on a weak network is a bug, not a waiting room.',
    ],
    body: [
      'On a good connection the failure path never runs, so it is never tested. On the network your users actually have, it runs constantly. Show a clear message, show a retry button, and keep the last successful data on screen instead of replacing it with an error.',
      'Wrap the fetch in a try/catch and parse defensively: the response may be HTML from a captive-portal Wi-Fi login page, not the JSON you expected. A parse failure should read "we could not load this" rather than crashing the screen.',
      'Abort the request when the screen unmounts or when the user pulls to refresh again, otherwise a slow response arrives after you moved on and overwrites fresher data \u2014 the classic ghost update.',
      'Turn the three states into components (LoadingBlock, ErrorBlock, EmptyBlock) once and reuse them everywhere. Consistency across screens is what makes an app feel finished rather than assembled.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'fetch does not throw on a server error. Check response.ok yourself.', es: 'fetch no lanza error del servidor. Revisa response.ok.', fr: 'fetch ne lève rien sur une erreur serveur. Vérifiez response.ok.', yo: 'fetch kì í sọ ìṣòro 500. Ṣàyẹ̀wò response.ok.' },
      { time: '03:50', seconds: 230, en: 'Abort the request when the screen closes, or old data overwrites new.', es: 'Cancela la petición al cerrar la pantalla.', fr: 'Annulez la requête à la fermeture de l\u2019écran.', yo: 'Pa ìbéèrè náà tí ojú-ìwé bá tiì.' },
    ],
    quiz: [
      { prompt: 'Does fetch throw on a 500 response?', options: ['Yes', 'No \u2014 you must check response.ok', 'Only on Android', 'Only with POST'], correctIndex: 1, explanation: 'fetch resolves on HTTP errors.' },
      { prompt: 'Why use an AbortController?', options: ['To speed up the request', 'To cancel stale requests when the screen closes', 'To parse JSON', 'To cache'], correctIndex: 1, explanation: 'Prevents ghost updates.' },
    ],
  },
  {
    id: 'mob-113', moduleId: 'mm-m3', minutes: 24,
    title: 'Level 3 · Forms People Actually Finish',
    summary: 'Validate on submit, show errors next to the field, and never punish a user for a mistake you could have prevented with the right keyboard.',
    video: { id: '9KVjLjAPhig', title: 'React Native Tutorial - 64 - Form Validation', channel: 'Codevolution' },
    takeaways: [
      'Prevent where you can (keyboard type, maxLength, toggles), validate where you must (submit), and explain in plain words.',
      'One error at a time, attached to its field, in the language the user speaks \u2014 not a red banner at the top of the screen.',
      'Disable the submit button while submitting, and keep the values if the request fails so nobody retypes a form.',
    ],
    body: [
      'A form is a conversation. Each field asks one question, and the answer is checked at the moment the user tries to move on \u2014 not five fields later in a summary that makes them hunt for the mistake.',
      'Write the validation rules in one place so the same rule feeds the error message and, later, the server-side check. Duplicated rules drift, and a client that disagrees with the server produces the worst message in software: "something went wrong".',
      'Errors must survive translation. "Invalid input" tells nobody anything; "Enter a phone number like 0801 234 5678" tells a user exactly what to type. Write the second version.',
      'Then test with the keyboard open, the screen half-scrolled and the network off. That is the real environment, and the only test that predicts what your users will report.',
    ],
    cues: [
      { time: '00:00', seconds: 0, en: 'One error per field, right under the field that caused it.', es: 'Un error por campo, justo debajo del campo.', fr: 'Une erreur par champ, juste sous le champ.', yo: 'Àṣìṣe kan fún pápá kọ̀ọ̀kan.' },
      { time: '05:15', seconds: 315, en: 'Keep the typed values when the request fails. Never make them retype.', es: 'Conserva los valores si la petición falla.', fr: 'Conservez les valeurs si la requête échoue.', yo: 'Pa àwọn àkọsílẹ̀ mọ́ tí ìbéèrè bá kùnà.' },
    ],
    quiz: [
      { prompt: 'Where should a field error appear?', options: ['In a banner at the top', 'Under the field that caused it', 'In a console log', 'In an email'], correctIndex: 1, explanation: 'Errors belong next to their field.' },
      { prompt: 'Why keep form values after a failed submit?', options: ['To save memory', 'So the user does not retype everything', 'For analytics', 'To retry automatically'], correctIndex: 1, explanation: 'Retyping is why users abandon forms.' },
    ],
  },
];
