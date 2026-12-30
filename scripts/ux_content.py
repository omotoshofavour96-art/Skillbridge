# Compact source for the Product & UX lessons -> src/data/uxContent.json
import json
D=[]
def L(id,m,title,summary,mins,take,note,en,es,fr,yo,q1,q2):
    D.append(dict(id=id,m=m,title=title,summary=summary,mins=mins,take=take,note=note,cue=[en,es,fr,yo],q=[q1,q2]))
# q = [prompt, correct, wrong1, wrong2, why]
L('ux-001','ux-m1','Level 1 · What UX and UI Really Mean','The difference between how a product works and how it looks, and why both matter.',10,
['UX is the whole experience; UI is the screen you touch.','A beautiful screen that confuses people is bad design.','Designers start from the person, not from colours.'],
['Think of the last app that made you angry. Write down the exact moment — that is a UX problem.'],
'UX is how it works for a person. UI is what they see and tap.','UX es cómo funciona; UI es lo que se ve.','L’UX, c’est le fonctionnement ; l’UI, ce qu’on voit.','UX ni bí ó ṣe ń ṣiṣẹ́; UI ni ohun tí a rí.',
['A lovely app where nobody can find the pay button has a problem in…','UX','Logo colour','Server speed','People cannot finish the task.'],
['Where does design start?','The person and their task','A font','A trend','Needs come first.'])
L('ux-002','ux-m1','Level 1 · The Design Process, Start to Finish','Empathise, define, ideate, prototype and test — and why you loop back.',12,
['Understand the problem before drawing the answer.','Make many rough ideas before polishing one.','Testing sends you backwards, and that is normal.'],
['Practice task: pick one daily frustration and write one line for each of the five steps.'],
'Understand, define, imagine, make, test. Then go round again.','Comprender, definir, idear, prototipar, probar.','Comprendre, définir, imaginer, prototyper, tester.','Lóye, ṣàlàyé, ronú, ṣe àpẹẹrẹ, dán wò.',
['What comes before ideas?','Understanding and defining the problem','Final colours','Coding','Otherwise you solve the wrong thing.'],
['A test fails. You should…','Go back and improve the design','Blame the user','Ship anyway','Iteration is the method.'])
L('ux-003','ux-m1','Level 1 · Psychology Laws Designers Use','Why fewer choices, familiar patterns and bigger targets make products easier.',10,
['More choices means slower decisions (Hick’s Law).','Big, near buttons are easier to hit (Fitts’s Law).','People expect your app to work like others they know (Jakob’s Law).'],
['Open any app and find one example of each law. Screenshot all three.'],
'Fewer choices, bigger targets, familiar patterns.','Menos opciones, botones grandes, patrones conocidos.','Moins de choix, de grandes cibles, des repères connus.','Àṣàyàn díẹ̀, bọ́tìnì ńlá, ìlànà tí a mọ̀.',
['Ten equal buttons on one screen mainly causes…','Slower decisions','Faster checkout','Better trust','Hick’s Law.'],
['Why copy familiar patterns?','Users already know how they work','It is illegal not to','It looks trendy','Jakob’s Law.'])
L('ux-103','ux-m2','Level 2 · Surveys That Do Not Lie to You','Writing neutral questions and knowing what a survey can and cannot tell you.',12,
['Ask one thing per question.','Never suggest the answer inside the question.','Surveys count how many; interviews explain why.'],
['Rewrite this: “How much do you love our fast new checkout?” Make it neutral.'],
'One question, one idea, no hints.','Una pregunta, una idea, sin pistas.','Une question, une idée, sans indice.','Ìbéèrè kan, èrò kan, láìsí ìtọ́ka.',
['Which question is neutral?','How was checkout for you?','Was checkout great?','Don’t you love checkout?','No answer is suggested.'],
['“Was it fast and easy?” is wrong because…','It asks two things','It is short','It uses “it”','Double-barrelled.'])
L('ux-104','ux-m2','Level 2 · Studying the Competition','Learning from similar products without copying them.',11,
['Compare the same task across three products.','Note what confuses, not only what looks good.','Look for the gap nobody is serving.'],
['Sign up on three food or transport apps. Count the taps each needs. Which wins and why?'],
'Same task, three products, count the pain.','La misma tarea en tres productos.','La même tâche sur trois produits.','Iṣẹ́ kan náà lórí ọjà mẹ́ta.',
['The fairest comparison is…','The same task in each product','Each logo','Company size','Like with like.'],
['The point of competitor study is…','To find strengths and gaps','To copy screens','To mock rivals','Learn, then differ.'])
L('ux-105','ux-m3','Level 2 · Affinity Mapping: From Notes to Insights','Grouping research notes until the real problems appear.',8,
['One observation per sticky note.','Group by what people meant, then name the group.','An insight says what happens and why it matters.'],
['Take ten complaints about your school or office and group them into three themes.'],
'One note, one fact. Group, then name.','Una nota, un hecho. Agrupa y nombra.','Une note, un fait. Regroupez, nommez.','Àkọsílẹ̀ kan, òtítọ́ kan. Kó jọ, sọ ní orúkọ.',
['When do you name the groups?','After notes are grouped','Before research','Never','Let themes emerge.'],
['A good insight includes…','What happens and why it matters','Only a number','A colour choice','It guides action.'])
L('ux-106','ux-m3','Level 2 · Personas Built on Evidence','Describing a user by goals and struggles, not invented hobbies.',9,
['Base every line on research.','Goals and frustrations matter more than age.','Two or three personas are usually enough.'],
['Write a one-page persona from two real people you have spoken to.'],
'A persona is evidence with a face.','Una persona es evidencia con rostro.','Un persona, ce sont des preuves avec un visage.','Persona jẹ́ ẹ̀rí tí ó ní ojú.',
['A persona built on guesses is…','Risky fiction','Ideal','Required','No evidence, no value.'],
['Most useful field?','Goals and frustrations','Favourite food','Zodiac sign','They drive design.'])
L('ux-107','ux-m3','Level 2 · Journey Maps','Following one person through every step and feeling of a task.',8,
['Map steps, thoughts, feelings and pain points.','Include what happens before and after the screen.','The lowest moment is your best opportunity.'],
['Map your own journey of sending money, from the need to the confirmation alert.'],
'Follow the person; mark where it hurts.','Sigue a la persona y marca el dolor.','Suivez la personne, notez la douleur.','Tẹ̀lé ènìyàn náà; sàmì ibi ìrora.',
['A journey map shows…','Steps and feelings over time','Database tables','Brand colours only','It is the story of a task.'],
['Where do you focus first?','The most painful moment','The nicest screen','The footer','Biggest gain.'])
L('ux-108','ux-m3','Level 2 · Problem Statements and “How Might We”','Turning research into a clear, solvable question.',8,
['Name the user, the need and the reason.','Do not hide a solution inside the problem.','“How might we” opens many answers.'],
['Turn “people hate queues at the bank” into three How Might We questions.'],
'User, need, reason — then ask how might we.','Usuario, necesidad, razón.','Utilisateur, besoin, raison.','Olùlò, àìní, ìdí.',
['Which is a good problem statement?','Traders need to confirm payment fast so queues keep moving','Build a QR button','Make it blue','No solution hidden inside.'],
['“How might we” helps you…','Explore many solutions','Skip research','Set prices','It opens ideation.'])
L('ux-204','ux-m4','Level 3 · Information Architecture','Organising content so people find it on the first try.',17,
['Group things the way users think, not the company chart.','Labels should be plain words.','People should always know where they are.'],
['List everything on your school website and regroup it for a first-year student.'],
'Organise for the finder, not the owner.','Organiza para quien busca.','Organisez pour celui qui cherche.','Ṣètò fún ẹni tí ń wá a.',
['Menu labels should use…','Words users say','Internal team names','Codes','Plain language is findable.'],
['Good architecture means users…','Find things without guessing','Read everything','Need training','Findability.'])
L('ux-205','ux-m4','Level 3 · Card Sorting','Letting users show you how your menu should be grouped.',6,
['Open sort: users name the groups.','Closed sort: groups are fixed.','Look for patterns across several people.'],
['Write 20 items on paper and ask three friends to sort them. Compare the piles.'],
'Let users build the groups.','Deja que los usuarios agrupen.','Laissez les utilisateurs regrouper.','Jẹ́ kí olùlò ṣe àkójọ.',
['In an open card sort, who names groups?','The participant','The designer','The developer','That reveals their thinking.'],
['One person’s sort is…','Not enough to decide','Final proof','Useless always','Patterns need several.'])
L('ux-206','ux-m4','Level 3 · User Flows','Drawing each decision from entry to success, including what goes wrong.',10,
['One flow serves one goal.','Diamonds are decisions; boxes are screens or actions.','Draw the error path too.'],
['Draw the flow for “forgot password”. Include a wrong email.'],
'One goal, every step, including failure.','Un objetivo, cada paso, también el error.','Un objectif, chaque étape, l’échec aussi.','Ète kan, ìgbésẹ̀ gbogbo, àti àṣìṣe.',
['A diamond in a flow means…','A decision','A colour','An image','Branching point.'],
['Which path is often forgotten?','The error path','The start','The title','Real users make mistakes.'])
L('ux-207','ux-m4','Level 3 · Wireframing','Planning layout with boxes before colour and images.',13,
['Grey boxes keep feedback on structure.','Sketch on paper before opening Figma.','Design the smallest screen first.'],
['Sketch three different home screens in ten minutes. Pick one and explain why.'],
'Structure first, decoration later.','Primero estructura, luego adorno.','La structure d’abord, le décor ensuite.','Ètò kọ́kọ́, ẹ̀ṣọ́ lẹ́yìn.',
['Why wireframe without colour?','To focus on layout and tasks','Colour is expensive','Rules forbid it','Feedback stays useful.'],
['Fastest first tool?','Pen and paper','Production code','Video editor','Cheap to throw away.'])
L('ux-301','ux-m5','Level 4 · Figma from Zero','Frames, shapes, text and styles — the everyday tools of a product designer.',13,
['A frame is a screen.','Save colours and text as styles.','Name your layers so others can read your file.'],
['Rebuild one screen from an app you use. Do not invent — copy to learn the tool.'],
'Frames, layers, styles. Name things.','Marcos, capas, estilos.','Cadres, calques, styles.','Férémù, ìpele, ara.',
['In Figma a phone screen is usually a…','Frame','Comment','Plugin','Frames hold the design.'],
['Why use styles?','Change once, update everywhere','Slower work','Bigger files only','Consistency.'])
L('ux-302','ux-m5','Level 4 · Auto Layout','Making buttons and lists that resize themselves.',9,
['Auto layout manages spacing for you.','Use a simple spacing scale such as 8, 16, 24.','Test with long text.'],
['Build a button that still looks right with a very long Yoruba or French label.'],
'Let the layout resize itself.','Que el diseño se adapte solo.','Laissez la mise en page s’adapter.','Jẹ́ kí ètò ṣàtúnṣe ara rẹ̀.',
['Auto layout helps when…','Content changes length','You export a logo','You pick fonts','It reflows.'],
['A good spacing habit is…','A consistent scale','Random gaps','No gaps','Rhythm and speed.'])
L('ux-303','ux-m5','Level 4 · Components and Design Systems','Reusable parts that keep a whole product consistent.',15,
['Build once, reuse everywhere.','Variants cover states: default, pressed, disabled, error.','A system is parts plus rules for using them.'],
['Make a button component with four states and use it on three screens.'],
'One source, many copies, every state.','Una fuente, muchas copias.','Une source, plusieurs copies.','Orísun kan, ẹ̀dà púpọ̀.',
['Editing the main component…','Updates its instances','Deletes them','Does nothing','That is the point.'],
['Which state is often missed?','Error or disabled','Default','Visible','Real products need them.'])
L('ux-304','ux-m5','Level 4 · Clickable Prototypes','Linking screens so people can try the idea before it is built.',6,
['Prototype only what you need to test.','Every dead end will confuse a tester.','Use real-looking words, not filler text.'],
['Link your sign-up screens and watch a friend use it on their own phone.'],
'Make it clickable, then watch.','Hazlo clicable y observa.','Rendez-le cliquable, puis observez.','Jẹ́ kí ó ṣeé tẹ̀, kí o sì wò.',
['A prototype is mainly for…','Testing before building','Final hosting','Billing','Cheap learning.'],
['How much should you prototype?','The tasks you will test','Every possible screen','Nothing','Stay focused.'])
L('ux-305','ux-m6','Level 5 · Accessible Design','Contrast, target size, labels and keyboard use — design that includes everyone.',9,
['Aim for 4.5:1 contrast for normal text.','Never rely on colour alone.','Make touch targets about 44px or more.'],
['Use your phone in bright sunlight. Which text disappears? Fix that in your design.'],
'Readable, reachable, not colour alone.','Legible, alcanzable, no solo color.','Lisible, accessible, pas la couleur seule.','Ó ṣeé kà, ó ṣeé dé, kì í ṣe àwọ̀ nìkan.',
['An error shown only in red fails because…','Some people cannot see the difference','Red is ugly','It is too big','Add text or an icon.'],
['Recommended contrast for body text?','4.5:1','1.5:1','2:1','WCAG AA.'])
L('ux-306','ux-m6','Level 5 · Handing Off to Developers','Delivering designs that get built the way you meant.',7,
['Show states, spacing and behaviour, not only the happy screen.','Talk to developers early.','Check the built product yourself.'],
['Write notes for one screen: empty, loading, error and success.'],
'Specify every state; check the build.','Especifica cada estado.','Précisez chaque état.','Ṣàlàyé ipò kọ̀ọ̀kan.',
['Which should be in a handoff?','Loading and error states','Only the final screen','Your mood board only','Developers must build them.'],
['After release you should…','Check the real product','Disappear','Delete files','Design QA.'])
L('ux-307','ux-m6','Level 5 · UX Writing','Buttons, errors and empty screens written so people know what to do.',5,
['Say the action: “Send money”, not “Submit”.','Errors explain what happened and how to fix it.','Short and polite beats clever.'],
['Find three confusing messages on apps you use and rewrite them.'],
'Plain words that tell people what to do next.','Palabras claras que guían.','Des mots simples qui guident.','Ọ̀rọ̀ tó ṣe kedere tí ń tọ́ni.',
['Best error message?','Card expired. Use another card.','Error 402','Something went wrong','Cause and fix.'],
['Best button label?','Save changes','OK','Click here','It names the action.'])
json.dump(D,open('/home/user/src/data/uxContent.json','w'),ensure_ascii=False,indent=1)
print(len(D),'ux lessons')
