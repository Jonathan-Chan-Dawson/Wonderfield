# WONDERFIELD   /   The second shoreline

**Creative and production playbook · Review edition · December 25, 2026**  
SyntaxHacks · Jonathan, Rahma, Saihan and CD · Planning only

> An empty boat sails up the western canal every morning. It delivers eight blankets to a village with two lit windows. Someone is very sure about something.

You stand on a seawall small enough to see both sides of the problem. To the west the brass signs say **8 or 2**. To the east they say **4 or 6**. You choose a canal. A keeper downstream sends as little power as possible through one of its two outlets. The signs are honest. So is the keeper.

**Which way would you go?**

Make your choice. The island answers with lit windows. Touch the brass ring and the river becomes a decision tree. Your finger is still on the same fork. You can see the exact detail you overlooked or the reason you were right. On the hill stands a lamp shop with a sign in the window.

> WANTED. A day on which my terrible advice works.

The shopkeeper always takes the largest number on the board. The shop is the next game. Can you change one outlet so that even this ridiculous rule picks the best canal? Can you make it fail again? Could you design a test that tells two rules apart?

This is the part of Wonderfield I would open again tomorrow. I can make a counterexample, save it in a bottle and eventually send it to a friend. My question has turned into something another person can play.

## The decision in one page

**Product promise.** Ask a question. Try an idea in a place you can change. Carry what you learned to somewhere it looks different.

**January audience.** A beginner who knows Python lists and loops and has memorized the words MAX and MIN without understanding why the computer turns down an eight. A second visitor might be a judge with thirty seconds and no programming background. Both should get to make the same choice.

**Build after review.** One illustrated crossing, one diagram of the exact same event, one fresh challenge and one live, constrained change to a world. Use the existing guest website, library, progress and activities. A learner can go straight to the answer. A world feels alive when it remembers a decision, even if every tree stands perfectly still.

**Preserve the longer bet.** A player can eventually put two explanations side by side and design the smallest experiment that makes their predictions disagree. This turns AI-generated study material into a collection of playable questions. The January version needs two prewritten rules and the existing four scores.

**Retire the earlier three-engine estimate.** There is no measured team velocity, API reliability figure or device benchmark to justify the old 40–75 hour estimate. The checked-in web service still uses a mock. Give design and integration a single shared example before committing to a generalized interpreter. A usable second subject is a better expansion milestone than a component count.

**First decision gate.** Review the folder and ownership plan in chapter 2. No implementation has been authorized by this document. Every pass after zero describes a future option.

### Reading routes

- **Team meeting** · 1–2, 5, 14. What exists, what needs deciding and what each person could own.
- **Design and illustration** · 3–9. Research, competing directions, companion, landmarks, navigation and interaction.
- **Lesson design** · 9–11. The first playable story, other subjects and the rules for generating a fair problem.
- **Engineering** · 2, 11–14. Data boundaries, AI, mobile, release gates and tests.
- **Demo and future** · 15–16. What to show, when to cut and the evidence behind the decisions.

This edition revises the December 25 V2 Field Guide. It keeps its Lowglass setting, Mote, the second shoreline and selected production notes. New decisions include the lamp shop, the trial of two keepers, a revised progress contract, field research on contrasting cases, a smaller AI commitment and a review of the actual Vite code. Where drafts differ, use this edition for discussion. The earlier file remains intact.

---

## 1 · What we would lose by starting over

### What I verified

There is no local Wonderfield checkout in the supplied workspace. I read the existing field guide, inspected the default GitHub branch, reviewed the six returned branch names and examined the deployed Home and Create screens without generating a saved world. I used the supplied map image and the web components to assess the deeper flow. I did not run the app locally, examine unpublished edits, verify native persistence on hardware or test a paid provider. The project links at the end are live references. Trello ownership is proposed from prior planning. The guide and context supplied the board and Google document history.

### One visit, two impressions

On Home the forest navigation, chunky lime button, ivory background and Fraunces heading immediately feel related. Keep the italic accent in “discover.” Keep that little three-point orbit. The first screen also shows an empty Jump back in area, a zero streak, level and XP, daily goal, an empty search box and two invitations to create. An empty visitor has no way to act on most of this information.

I would keep the left rail in the returning library. On a first visit move the empty search, targets and statistics out of the central scene. Reuse the large dark rectangle for the view from the seawall. Where the streak panel used to be, place the lighted windows. The dotted area beneath could become the open notebook with a one-line prompt. A visible sample can be played without turning it into a permanent library entry. Save it on an explicit Keep or a meaningful attempt with clear messaging.

On Create the first sentence tells the truth about local samples. The lower note explains that five curricula are handwritten and the rest get a generic outline. That is valuable. Keep it close to the action. Replace “Discover the secrets of space” with a real question such as “Why does the Moon keep missing Earth?” Keep the literal subject below it. Give the user permission to ask something tiny.

The map screenshot already shows strong contrast, attractive edges and a useful right panel. The first selected object tells me how many minutes, objectives and terms it has. I want to know what I can actually do to it. Put “Choose which bank gets the generator” above the fold. Keep duration and objectives under Details. On a phone the same invitation opens in a full-width sheet.

### The code tells a more interesting story

| Existing piece | Evidence on main | Editorial decision |
| --- | --- | --- |
| Browser generation | CreateWorldPage → useCreateWorld → services/ai.ts. All three service operations delegate to the local generator. | Preserve the service interface. Replace one operation at a time. Maintain honest source badges. |
| Existing creation guard | The hook checks a pending ref before calling the service and saves before navigation. | Keep double-click protection. A preview must occur before addWorld if cancellation promises no save. |
| Selection and map | KnowledgeMap uses React Flow, custom nodes and edges, status, a minimap, focus and unlock behavior. | Keep the camera. Use two art layers for location and trace. Free camera motion from node repositioning. |
| Learning panel | ModulePanel explicitly displays Cards, Quiz, Match, Assess. | Keep this path for legacy material. New places get one action and a plain name. |
| Rewards | WorldPage awards five XP on adding or expanding. stats.ts derives stats from saved history and supplies older XP defaults. | Old records keep their value. Never award new points for requesting text, reopening a panel or retrying an operation. |
| Progress | utils/world.ts treats all incoming edges as prerequisites, assumes root is complete, and counts every non-root module. | Introduce explicit route membership and edge meaning for new worlds. This is more urgent than new terrain. |
| Local data | storage.ts uses wonderfield.worlds.v1, remaps older colors, returns an empty list on failed read and silently catches failed writes. | Distinguish an empty library from a failed read. Preserve original data on failure and show a session-only message. |
| Backend | FastAPI reports demo mode. generation.py reads shared Expo examples and contains a structured provider factory. | A provider boundary exists. A live connection remains to be demonstrated. |
| Expo | Its README describes a registry, tested sample catalog, Minimax prototype and temporary native sessions. | Preserve these references. A browser export cannot establish native device parity. |

GitHub returned main, chore/vite-first-layout, feature/byte-learning-paths, feature/python-world-api, feature/wonderfield-phase2 and feature/wonderfield-professional-redesign. A branch name reveals little about current ownership or whether its work has merged. I did not see feat/wonderfield-v2 there. Treat it as a proposed workspace and check with teammates before any future edits.

### The easy mistake

On the full reviewed Minimax route, both the terms and the experiment connect to the finale. Both edges are labeled practice. Today's web rules would interpret those incoming edges as two required parents. Imagine opening the last crossing, asking about the word “leaf,” and then being locked out until you finish vocabulary. That one mismatch would undermine the promise of free exploration.

In the quick route there are three stops, including a root already treated as complete. Advertising three assignments would produce a mismatch with the web denominator of two. Use **three places · two challenges**. The overview can be visited without earning a fake success. The two challenges can be taken in either order. This tiny naming choice aligns the product, the map and the implementation.

## 2 · Pass zero • the proposed folder and interface review

The current top level is adequate. Preserve both Vercel roots. The primary project builds web-frontend to dist and uses hash routing. The legacy project runs from the repository root and exports Expo to its own root dist through vercel.json. The API imports the catalog under expo/shared at startup. Removing that directory could break an apparently independent backend.

Before proposing directories, name the owners. FastAPI documents router-based organization for larger services. This service has three endpoints, so a separate service for each AI function would make it harder for a new contributor to trace one request [R12]. Keep two independent client installs and their lockfiles. Do not restructure the repository to make a screenshot of the tree look cleaner.

**Proposed structure for review.** Indentation shows ownership. Items with + are future candidates. No folders are created by this document.

~~~text
Wonderfield/
  web-frontend/                     primary Vite deployment root
    src/
      pages/                         route composition
      map/                           camera, paths, landmarks, art
      modules/                       selection, details, editing
      activities/                    existing activity renderers
        + crossing/                  one deterministic experience, two views
      world/                         list, dock, loading, history
      common/                        reusable controls, mascot artwork
      hooks/                         world lifecycle, pending operations
      services/
        ai.ts                        public generation boundary
        generator.ts                 explicit local fallback
        worldOps.ts                  apply accepted changes
        + worldAdapter.ts            wire data to saved web model
      utils/storage.ts               versioned local saves and recovery
      types.ts                       browser-owned types
  backend/
    main.py                          routes, HTTP failures and health
    contracts.py                     strict request and response definitions
    generation.py                    provider selection and plan generation
    + provider.py                    server-only model adapter, when needed
    + checks.py                      domain checks once large enough
    + tests/                         organized tests when existing tests grow
  expo/                              preserved secondary app
    shared/                          reviewed fixtures still consumed by API
  docs/                              roadmap, decisions and examples
  vercel.json                        existing legacy build routing
~~~

Keep existing tests discoverable. Do not create empty placeholder directories. Do not relocate fixtures, introduce a top-level AI service, rename web-frontend, merge lockfiles or replace either deployment during the initial pass. If the sample catalog later becomes platform-neutral, agree on packaging and imports, then move it in a dedicated change with both build checks. A root-level shared folder can look tidy but still be outside a deployment's build context.

### Separate four kinds of state

| Layer | Authority | Examples | Lifetime |
| --- | --- | --- | --- |
| World plan | Validated backend proposal | Objective, route, relationships, story model, allowed activities | Versioned content |
| Experiment | Trusted local rules | Current scores, selected branch, reply, computed guarantee | Per attempt |
| Presentation | Web client | Landmark positions, asset IDs, camera, selected lens | Per world and device |
| Learner evidence | Local progress service initially | Guesses, assistance, completion, applied operation IDs | Persistent when storage works |

The model is allowed to propose an explanation. It never writes earned XP, overwrites coordinates, decides whether a checked result is true or removes existing work. A future server-hosted profile would require its own authorization and ownership checks.

### A contract the four of us can review on paper

    Create or Try → one client service → reviewed catalog OR server proposal
                                      ↓
                  shape + rule + route + compatibility checks
                                      ↓
                     temporary preview → Keep → local world
                                      ↓
                       map ↔ activity ↔ plain outline
                                      ↓
                 saved attempt → changed scenery → fresh trial

| Wire detail | Browser decision for a new world | Review example |
| --- | --- | --- |
| prompt and path | Send the existing request unchanged during integration. Keep the original wording. | “Teach me minimax in Python”, quick |
| key | Make a stable ID per world, retain source key separately. Use the same mapping for edges. | Island 17 and island 18 can each have lab without sharing progress. |
| type versus kind | Keep presentation kind separate from the interaction type and its configuration. | lab can look like a gate and run minimax. A root overview can look like a dock. |
| relationships | Practice recommends order. Related offers a detour. Only an explicit required dependency could block a specific task. | A terms link to final never forces the dictionary on someone. |
| objective and difficulty | Preserve supplied text. Display the actual capability. | The current contract accepts beginner only. Do not present an expert generator. |
| answers | Before shuffling, resolve zero-based positions into stable choice identities. | In final question two the third option is 2. Shuffling must never change that fact. |
| attempt | Keep controlled inputs, chosen action, predicted response if given, computed outcome, assistance and rule revision together. | A choice of west alone carries no prediction about which outlet. |
| visual identity | Map coordinates, layout seed, camera, timestamp and all XP stay with the client. | A late AI response has no right to rearrange Rahma's map. |

**The first miniature fixture.** The actual catalog resolves “minimax in Python” before general Python. Quick selects root → lab → final, rebuilding two practice links. Full keeps root, code, terms, lab and final. The overview uses 9/1 and 5/4, the lab uses 8/2 and 4/6, and the first final question uses 7/3 and 5/4. They are three different examples. A lens toggle must use the current lab values. Loading the overview's Python example in place would quietly change the problem. Label it Another example. For the first scene render the technical explanation from the actual four values.

**One subtle assessment problem.** The reviewed quiz's first correct side is also east. A player remembering the button could look successful twice. Keep the original fixture unchanged. Give new worlds a separate west-winning transfer check using the existing interaction with different values. The current quiz can serve as optional review. Avoid claiming that a multiple-choice correct answer demonstrates the ability to predict both moves.

**Compatibility promise.** Older saves with no relationship or route version retain their original behavior. Reading a corrupt record must offer recovery before any automatic overwrite. Deleting a place in the current editor reconnects children. In an expedition, do not infer that a practice path thereby becomes a prerequisite. Preview edits to required places, preserve the old run and make a new goal explicit. Undo restores the same IDs, closure of links and map position. An edited explanation may preserve evidence. Replacing the mathematical objective starts a new attempt history.

### Stop for review here

Approve or revise four decisions before anyone starts moving files. Keep Vite primary. Preserve the two deployment roots. Give the quick expedition two measurable actions. Let Jonathan own the small adapter boundary with frontend review. The following chapters are creative designs and evaluation plans, with no effect on the running product.

## 3 · Research that changes the design

### Learn where an explanation becomes useful

Schwartz and Bransford's contrasting-cases research [R1] describes how noticing meaningful differences can prepare someone to learn from a later explanation. It does not establish that withholding help raises performance for everyone. My design inference is to place two examples side by side, give the user something specific to notice and offer the explanation exactly where the discrepancy occurs. Study remains available up front.

The IES practice guide [R2] recommends connecting concrete and abstract representations. Our most consequential art requirement is correspondence. If an outlet becomes a leaf, it must remain identifiable when everything else changes. Try two paper printouts on top of each other. Can a person put one finger on the 2 and keep it there while the river disappears? That test is more useful than asking whether the illustration feels educational.

Bret Victor's Learnable Programming [R3] argues for making behavior and state visible as you work. Let a player inspect what each subexpression did in the current case. Never ask them to memorize an animation. Freeze, scrub and label. In a café it is enough to show the instant a ticket began service. The fixed diagram must work with every frame of motion removed.

### Design a mystery that survives spoilers

The Witness [R4] couples exploring a place with solving puzzles. Chants of Sennaar [R5] makes observing language in context central. Inkle's Heaven’s Vault [R6] pairs interpretation with archaeological discovery and a robot companion. That last similarity is a warning. An ancient robot plus ruins is familiar territory. Our specific invention should be the normal thing our machine does that another companion would never think to do.

Let Mote measure disagreements. It will solemnly refuse to certify a perfectly correct answer if the same evidence also fits an alternative. It can be persuaded by a carefully chosen test. The player who already knows Minimax can go straight to designing the test. The answer to the lesson is available on demand. The appeal of the mystery survives that answer.

The Pudding's interactive study of film dialogue [R7] demonstrates the appeal of exploring a personally recognizable example within a larger argument. Borrow the move from general claim to “does it happen in something I know?” Let a learner ask for a familiar context halfway through a world, inspect the mapping and reject it. A personal comparison should earn its place in the explanation.

### Create the appearance of scale without manufacturing facts

Red Blob Games describes terrain from noise functions [R8]. Tiled describes matching adjacent terrain patterns [R9]. These techniques can produce variety and polished joins. Neither knows which path a player must see before understanding a problem. Lay out the causal structure first, then fill unoccupied ground with scenery. Disable a decorative island if it pulls attention from the only usable gate.

Google DeepMind's Genie 3 [R10] demonstrates generated interactive environments. Gemini also offers generated interactive visualizations [R11]. Generating an impressive picture or a responsive widget by itself is a weak competition claim. Our evidence should be a saved decision that can be examined across different representations, challenged and reused on another day. Avoid promising an accurate generator for every field of knowledge.

### What these precedents cannot settle

None of these references tells us whether Jonathan's team should spend January making a huge map, whether beginners enjoy being questioned by a machine or whether a judge understands four numbers on a canal. Settle that with a cheap comparison. Give one person the diagram first and another the story first. Ask both to explain who controls the second decision. Test the new case without the art. If the diagram produces clearer reasoning, give it equal billing. If nobody chooses a second experiment, change the question before adding particle effects.

## 4 · Four incompatible bets

| Direction | First satisfying action | Why someone returns | Hardest failure |
| --- | --- | --- | --- |
| **The Tide Almanac** | Set an instrument and discover how an island behaves on different days | The world keeps the player's interventions and new questions arrive with changed conditions | Time gates become homework. Simulated days have to be freely scrubbable. |
| **The Museum of Almost** | Find the one situation where a plausible rule fails | Collect and trade beautifully compact counterexamples | Constant correction feels adversarial. A player needs ways to prove an idea works. |
| **The Night Ferry** | Swap the scenery of a problem without losing a single choice | Discover routes between distant interests and carry tools across them | Cosmetic relabeling cheats the analogy. Some topics have no honest match. |
| **The Weather Bureau** | Design an experiment that distinguishes two plausible explanations | Publish a forecast and see whether someone can find a better test | Some users want a straight answer. Scoring becomes unfair when evidence is ambiguous. |

Each direction suggests a different product. The Almanac is a persistent garden. The Museum is a puzzle anthology. The Ferry is a translation tool. The Bureau is a game about inquiry. If we launch four modes we are asking a new visitor to understand our design meeting.

**Choose the Night Ferry as the product, with a single Weather Bureau assignment as the optional endgame.** Keep Lowglass as the first port. The signature action is sliding between two pictures of the same decision. The second act asks what you would change to make two explanations give different answers. The home screen eventually becomes a harbor of questions whose vessels are moored at the last thing you actually did.

### A question worth protecting

A learner says “Why does the computer choose four when it can see eight?” The easy temptation is to generate four headings, a definition and twenty review cards. In Wonderfield, the guide should hand them control of the other player. If the first action can answer part of the question in five seconds, we shouldn't put instructions in front of it.

### New editions of a familiar world

A repair story suits broken software. Some users love a quiet field trip. Start with one relevant action and let the setting follow the intention. A player may be visiting, proving, mending or inventing. Direct study is the same content without travel. The farewell for each intent changes too. A visitor takes a sketch. A repairer sees the machine running. A skeptic saves an example that broke a claim. A maker can leave a working puzzle behind.

## 5 · WF-001 and the second shoreline

### Name it twice

| Plate | Spoken name | Personality and risk |
| --- | --- | --- |
| WF-001 | BYTE | Familiar to the team and easy to recognize. Strong continuity, fairly generic. |
| WF-001 | Pip | Tiny, eager, seedlike. Warm and easy to say. Common elsewhere. |
| WF-001 | Wick | A little flame carried from field to field. A slightly sharper sense of humor. |
| W-001 | Olo | Two lenses separated by a thin mast. Strong silhouette and wordmark. May need pronunciation help. |
| Field Recorder 01 | Rook | Observant, precise, mildly suspicious. Useful if the character is more surveyor than pet. |
| WF-001 | Mote | A drifting speck caught in a beam of light. Short, quiet and closely tied to the world's visual effect. |
| Wonder-001 | Wonderbot | Clear for an early prototype. Gives away the whole premise before the character has earned it. |

**My pick is Mote, stamped WF-001.** Keep BYTE as the existing working name until the team agrees. Preserve internal identifiers when renaming the visible character. Do not introduce two assistant personas. A tiny boot label could read “Field unit 001 · Survey instrument · Nickname pending.” Let the team pick the public name once. Check naming availability before a commercial launch.

001 identifies a physical instrument, even as the app evolves. Software releases can appear in a maintenance drawer as firmware revisions. A player who comes back after an update sees their same little companion trying out a newly installed capability. The number stays with the character throughout every release.

### Three possible histories

**The failed encyclopedia.** An institute sets out to preserve every answer. Its machine discovers that the answers keep changing. It begins preserving the questions instead. Charming and clear, though the machine that became sentient is a familiar premise.

**The rescue signal.** Every world is a reconstruction from an old distress call. A player fixes the thing that was broken when it was sent. Strong dramatic stakes, but hard to sustain during casual exploration. Reserve this for special expeditions.

**The dissenting instrument.** The old surveyors believed a map was complete when two independent instruments drew the same coast. An odd third device kept tracing coastlines that did not exist. They tried to calibrate it for decades. Its measurements became the foundation of a new field of study when a young surveyor noticed that it only drew the other coastline after someone asked “What if?”

Choose the third. The machine measures the distance between what someone expects and what happens. Its creators called the extra line an error. The player learns to call it a prediction.

### The secret of the second shoreline

At low tide, a thin gold contour sits three meters inland from the water. It looks like an ornamental highlight. On the first wrong prediction the contour moves. The river keeps its actual dark blue boundary. A tiny legend now reads “What I expected” and “What happened.” The map has been recording both.

Later the player finds an ancient harbor with two stone tide gauges. One measures depth. The other is inscribed in future tense. Somewhere farther down the coast is a harbor built entirely on dry land. It once seemed like an error in the art. It is the place where the old surveyors prepared for a sea they thought would come.

This explains the presence of abandoned machinery without requiring a catastrophic extinction. The surveyors may have left intentionally. The most interesting unanswered question is whether someone else is still making predictions on the other side of the map.

### Release arc

1. **First light.** The robot's dial is stuck between two marks. The player's first comparison frees it. No introductory cutscene.
2. **An old habit.** In a second world the robot recognizes the same pattern in a different object. It retrieves a small paper sketch from a slot in its body.
3. **The empty berth.** A docking station is labeled 001. The companion claims it has never been here. A latch opens perfectly.
4. **The quiet instruments.** Different fields reveal disconnected brass stands. Their alignment forms a set of sight lines across islands. A later update could reconnect them through a genuine shared concept.
5. **The unanswered map.** The player discovers a map of a world no one has asked about yet. It is folded around a blank piece of paper. The final interaction is writing the next question.

Do not gate a subject, a direct explanation or a saved project behind lore. The fully functional version of this arc for January is one moving line and a single inscription.

### Character design sheet

Draw an ivory ceramic oval about the width of a teacup. Flatten its bottom as if it spent centuries sitting on a shelf. A deep green glass aperture occupies the upper two thirds. One bright optical dot inside a brass ring looks through it. A bent wire at the top holds an asymmetrical triangular pennant. Two folding calipers tuck into grooves along its sides. When the robot thinks, the calipers measure the gap between two marks. From far away it should look like a drifting survey buoy with an enormous eye.

Avoid human eyebrows, a permanent grin and tiny controls that vanish at map scale. The big aperture is readable at 32 pixels. At 72 pixels the inner lens and pennant are visible. At portrait scale show a hairline crack repaired with a brass pin and the worn WF-001 plate. The crack is always in the same place.

| State | Pose and movement | Short line, if useful |
| --- | --- | --- |
| Waiting | Lands on a stone. Lens follows the next available instrument once. | “I found a lever.” |
| Considering | Calipers slowly open. Show an actual loading state separately. | “Checking the route.” |
| Uncertain | Aperture becomes a narrow oval. The flag folds down. | “That part is a guess. Want the assumptions?” |
| Unexpected result | Body stops. Lens continues for one beat. | “I had already engraved the plaque.” |
| Understood | Calipers meet with a tiny click and the path lights. | “There. Four, even on a bad day.” |
| Returning | Projects the last saved outline in place. | “You were about to try the other gate.” |
| Delight | A half-turn with one badly timed extra wobble. | Usually silence. |

Give players Quiet, Friendly and Dry voice settings eventually. For the demo, Friendly plus Mute is enough. A dance belongs as a voluntary interaction when tapped at home. The companion never sulks about time away, lies about success, mocks an incorrect answer or refers to its own invisible thought process. If someone misses twice, get more concrete and less funny.

### The best long-term character mechanic

Mote can borrow a rule. Offer two or three visible candidate instructions such as “take the largest number anywhere” and “compare what each side can guarantee.” Let the player choose what to teach. The robot follows that instruction literally on the next case. Its attempt can fail, and you can repair the rule together. The same feature can eventually support learner-written suggestions when the system can map them to a supported instruction and ask for confirmation.

A character becomes lovable when you know what it will do, and it sometimes surprises you within those limits. A chat window with a face is unlikely to accomplish this alone.

### The night ferry's secret

A competing name I like is **Tally**, because each tiny mark is something witnessed. **Ferrin** is a ferry keeper's name and hints at iron. **Mote** wins because the speck of light inside its eye can leave the body and become your cursor. The first time it does, the body goes looking for it. Use the familiar internal BYTE name until the group settles on one public identity.

The old chartmakers labeled their survey instruments WF, for Witness to a Forecast. Each important crossing required two signatures. One name belonged to the person who predicted what would happen and the other to someone who watched. WF-001 has two signature boxes on its base. They are both in the same handwriting.

For years Mote served as its own witness. It had a perfectly complete atlas and a terribly dull life. Then the boat began arriving with six unused blankets. The only place in the entire archive that disagreed with the map was the laundry ledger. The surveyors built the second shoreline to retain the distance between a confident account and an observed result. The next island's first clue is a linen receipt, signed by someone who appears in no official history.

In a later release, a child at the night café recognizes the same signature on an order that was never filled. Is someone falsifying records? A player who compares the timestamps finds two systems using “arrival” differently. One records the time of placing an order, the other when the worker begins it. The mystery has a mundane explanation with a real consequence for waiting times. It also gives the child a reason to remember the player.

Eventually the machine asks permission to leave its second signature blank. That is the emotional climax. It has learned to live with an unanswered question. Users can return to fill it, hand it to a friend or leave the open page on the desk. No guilt, no dwindling streak and no lore-blocked topic.

**What a player actually hears**

- First encounter · “I'm Mote. I measure how far off I am. Business is excellent.”
- Correct first try · “You saw the other handle. Most of my paperwork concerns that handle.”
- On a tie · “Two routes, same guarantee. You can choose the pretty one.”
- Second miss · “You choose the canal. The keeper picks one outlet. Want their controls?”
- Reopening after weeks · “You left this at five. Want to see the old two beside it?”
- No evidence · “I can draw both stories. I can't tell which one happened.”
- Asked to dance · The body makes one clean turn. The pennant needs another moment. No modal.

A human should be able to turn Mote's spoken guidance off while keeping labels, controls, hints and traces. Humor is a treatment for the situation. It never measures the player's intelligence.

## 6 · A readable wilderness

### A world drawn twice

The signature visual is a double contour. Geography is printed in dark mineral ink. A second, luminous survey line traces the future a person imagined. When a prediction is correct the two lines meet. When it is surprising, the gap between them becomes a manipulable object. Select the gap to compare the two outcomes.

Maintain the current forest and cream identity. Add warm metal, cool shadow and a deliberate absence of glow across most of the screen. If everything is magical, a discovery has no visual volume left.

| Material | Proposed color | Job |
| --- | --- | --- |
| Deep water | #0E2A21 | Outer edge, map depth and dark text |
| Canopy | #173D32 | Existing navigation and ink shadows |
| Paper | #F8F5E9 | Reading surface, robot shell |
| Moss | #A8B9A0 | Quiet terrain and intermediate depth |
| Signal | #C7F36B | Current action with dark text |
| Brass | #F2C66D | Dotted predicted line and handles |
| River glass | #7FD6C2 | Solid observed trace with end markers |
| Clay | #FF795D | Warnings or strong contrast in small doses |

Use Fraunces for place names and questions, the existing sans stack for explanations, and a system monospace for coordinate labels and code. Start with 16–18 px text, short lines and compact headings on a phone. Verify actual contrast on the final surfaces. Pattern, shape, label and icon must carry the information independently of hue. Use the same ring-and-three-points geometry as the present logo on an instrument, stamp or map compass.

### Draw the first three panels

**Panel A · The homepage, wide.** Frame the scene from a slight overhead angle. Put a warm desk lamp and a folded chart in the lower left, a round opening onto the water in the upper right and the two gates close enough to read as one choice. Nest the question “Which gate keeps more lights on?” beside the actual controls. Put “Ask your own question” immediately below. Keep the Wonderfield wordmark visible. A returning visitor sees their own map on the desk.

**Panel B · The island.** Arrange a dock southwest, a high floodgate in the middle, a low mechanism visible beneath clear water, a monolith above it and an observatory on the eastern cliff. The river splits and rejoins. The negative space between its channels forms the silhouette of Mote's calipers. Eliminate most floating badges. One visible landmark can gently move at a time.

**Panel C · The same island under the lens.** Reuse exactly the same crop. The central fork becomes MAX, the paired gates become MIN and the four beacons become leaf scores. Keep the player's dotted choice, gold pin, water level and Mote in place. On a phone, use an immediate aligned dissolve rather than a complex camera transformation. Toggle back and forth without re-running any model.

~~~text
                 THE EASTERN OBSERVATORY
                          ◇  New crossing
                         /
        old survey post ○   · · optional practice
                       /
     8   2            /           4   6
      \ /                              \ /
   west gate ─── river fork ─── east gate
                       |
                  WF-001 dock
               Home · log · study
~~~

The sketch describes relationships. The final gates each connect to the fork and have their own two outlets. Keep the geometry legible before adding trees, wildlife or fog.

### Art production constraints

For the first island request one shore silhouette, two water channel shapes, one gate with two positions, one lamp with lit and dark states, one paper panel, one contour texture and three poses of Mote. Reuse the gate and lamp. Draw a broken circular arch as the surviving monolith. Use its center as the lens button. A new biome should initially change the surface material, local object and sound, with the same interaction geometry.

Use a static deep-water backdrop, a middle ground attached to the world camera and a restrained foreground of grasses or diagram marks. Cast every shadow down and right. Make cliffs a thin darker offset beneath a light rim. That is most of the desired 2.5D effect. Keep text in screen space. Choose a single dawn or dusk lighting condition. An elaborate day cycle will make labels unpredictable.

### Motion and sound

- Start a lever response immediately. The gate clicks, the player sees which branch is chosen, then the second gate answers. Let the player step manually or skip ahead.
- Try a 150 ms control response, 350 ms water movement and 200 ms lamp reveal. These are art targets to test, not measured performance. Never wait for the character to finish speaking before accepting input.
- Use brief original effects for metal, a soft hollow knock for a distant gate and a papery rustle for the lens. Reserve silence for the moment between prediction and outcome. Keep audio opt-in and remember the preference.
- Reduced motion replaces travel with a direct state change. Provide a textual trace, keyboard controls, zoom reset and a complete list alternative. The important sound always has a visible equivalent.
- The actual reward for solving the crossing is that the lantern on the far bank stays lit in the library thumbnail. Additional XP can appear quietly in Progress.

### A practical test for environmental storytelling

Cover the instructions. Can someone point to where they are, what they can manipulate, what changed and which thing they might investigate next? Then hide the illustration. Can a person using only text reach the same conclusion? Require both before adding more scenery.

### Notes for the two art studies

The Lowglass painting is a mood and composition study. For production, the two gates must clearly mediate four outlets. Avoid suggesting ordinary water can decide to be hostile. Show a rival at the second control. The towers indicate possible outcomes. A separate bank of small windows displays the actual number lit. This prevents a drawing with four towers from contradicting an outcome of eight. Use real text for numbers. On narrow devices, hide distant roofs before shrinking labels.

The Midnight Counter sketch is a visual translation of queue order. Its hand-painted ticket lengths are approximate. The final interface should compute lengths on a shared nine-unit axis with boundaries 0, 6, 7, 9 and 0, 1, 3, 9. Never bake visual estimates of a measured quantity into the final background. The moon should still be in the same window after the learner switches policies.

### A small grammar of places

Each island needs an arrival, a question visible from arrival, one place high enough to orient by and one surprising route home. Draw the skyline as a simple silhouette at thumbnail scale. An arch with a cut at the top means change your view. A paired brass handle means you can change something. A folded flag means a saved experiment. The only moving lamp means a new observation awaits. Use labels even after the symbols become familiar.

Give reality and speculation different materials. Worked stone carries a reviewed premise. A transparent sheet means the learner can change it. A pencil line marks an AI suggestion. A date and page tab indicate supplied evidence. A theatrical curtain distinguishes fictional roleplay. These are metaphors backed by visible labels, never a color code a visitor must decode to assess reliability.

**Living things need jobs.** A moth follows the last energized channel, giving a cue to revisit it. At the café a snail carries the oldest outstanding ticket, briefly becoming the most important character in a fairness lesson. In the archive the mechanical cat has a habit of sitting in the current directory. Cut all three before sacrificing a clear timeline. Neither character movement nor audio conveys information unavailable elsewhere.

### Seasonal change without chores

The passage of time can be a user action. Fold a chart to tomorrow and see a single changed assumption. Yesterday remains under it. No real waiting is necessary. Add snow as a voluntary cosmetic layer, never as lower contrast on a white label. For the first release the only seasonal feature worth keeping is a warm lantern in a cold harbor.

## 7 · From first visit to the twentieth

**Navigation contract.** Home holds the last saved scene and searchable library. Ask opens a new question. Study opens a plain answer or the outline for the active question. In a world, Home, current place, View and Ask here are sufficient. Progress lives in the existing navigation. Escape closes a temporary layer before leaving a place. Back restores selection, lens and camera. A deep link that cannot resolve a local ID should say why and offer the example. Never open an unrelated personal save.

### 0. Entry and the first ten seconds

A first visitor sees one question above two miniature gates, a short rule describing the opposing keeper, a Try the crossing action and a visible prompt field. Include a small “Reviewed example” label. The gate illustration itself is actionable. Do not require login, a name, a mascot introduction or a genre selection. No false urgency.

Use the existing headline treatment. Replace the empty-library search with the prompt. Retain the library sidebar on larger screens once a world exists. A single visible link to Study is enough for a direct answer. On a phone, place the control first enough that a user can start without scrolling through the drawing.

### 1. Create

The default sentence is **“I want to understand ____.”** An optional second field appears after “Through something I know.” A sample might say “the morning rush at a coffee shop.” If a person types the whole request naturally, infer both fields and let them correct the result. The control label should be something specific like “Explore CPU scheduling” when a topic is clear.

Keep three intents. **Explore** creates a small world. **Study** opens a concise answer, worked example and optional practice. **Surprise me** offers three intriguing questions from different subjects without making a world yet. Refine belongs within an existing place. A subject dropdown can help discovery, but no one should have to classify a question before asking it.

When a request is vague, ask at most one skippable question. For “Python,” ask “What would you like to make?” with Game, Useful script, Just the basics and Skip. For “Minimax in Python, I know loops but recursion confuses me,” proceed directly. Surface the assumption “Starting with two moves.” Let the learner change it.

Expose short or extended routes separately from difficulty. A learner may be advanced with three minutes available. Do not offer a “think harder” dial until the backend can deliver and measure a real difference. Possible future controls include more examples, show assumptions and check against supplied notes. Those are understandable promises.

### 2. Preview and arrival

Show a small itinerary where the user expects the next screen to appear. “Keep the lamps lit · 3 places · 2 challenges · Arrive, try a move, solve a new crossing.” Include the analogy and one line about its limit. Buttons are Enter and Adjust. For a sample, jump directly into play and keep the itinerary in the map corner.

Return the first playable place with the itinerary. Later activities can be prepared on demand. If a second request fails, the first place still works. Use truthful status messages such as “Preparing the gate example.” A fictional progress bar that reaches 98 percent and waits teaches distrust.

### 3. Home dock

Start at a small piece of safe ground. There is a cabin, a short sign explaining the goal, something unusual within sight and one path leading toward it. The cabin holds the direct study outline, notes, bookmarked ideas, settings and the return point. In a computing world it might be a repair station. In orbit it could be a docking berth. The same controls remain in the same positions across themes.

The dock is the overview. It can be read again without becoming a required lesson. A familiar learner can go directly to the challenge. Gentle mist can conceal decorative details, but every core title and destination remains available in the outline.

### 4. Explore

Default gestures pan the scene, zoom around the focus and select a place. Dragging a landmark requires explicit Edit mode. Keyboard users can traverse the same places in intended order. The location breadcrumb, Home, List and one call to action stay visible. A large map can collapse to the active region. A stationary compass recenters on the goal.

Three zoom levels give a feeling of scale. Far away, show the island names, geography and one interesting unresolved signal. At normal scale, show landmarks and connected paths. Up close, give the selected activity most of the screen. All three use the same place IDs. Never rely on precise zooming to reach an activity.

### 5. A place opens

A tap opens one short invitation directly. The current side panel is a good desktop shell. On a phone a bottom sheet can introduce the place, followed by a dedicated full-height activity when controls need space. Give the person a prominent back action. Preserve the camera and return focus to the source landmark.

The primary action describes a verb. “Turn the gate,” “Inspect the order,” “Find the missing folder,” “Play the witness statement.” Duration, objectives and terms are available in Details. A long explanation lives in the field notes. The primary activity never launches an automatic parade of unrelated study tasks.

### 6. Switch the lens

The control reads “See Minimax” while inside the story and “See the crossing” while in the formal diagram. Mark the selected route on both sides. A learner can select any one object and see the matching object highlighted in the other view. The available explanations reference only the state on screen.

Offer three progressively stronger hints, all optional. First point to a relevant feature. Next make the hidden relationship visible. Finally show a worked step and one new chance. Do not silently reset the problem while providing help.

### 7. Ask Mote here

A compact composer opens with the current location attached, like a removable reference. If the user selected a score, that value is visible too. Offer Ask, Change this and Add a path. Ask leaves the map alone. Change this previews a replacement. Add a path creates a proposed connection and shows cost in time or steps.

A learner asks “I already know the terminal. Can I try this in Linux?” The preview says “Add one optional Linux route beside Windows. Keep your terminal progress.” Show the new ghost path, titles and one sample interaction. Apply once or Cancel. Keep an undo action. If the parent changed while generation was pending, invite another preview. A model response never silently overwrites a user's map.

### 8. The final encounter

A new situation removes the familiar colors and positions. The player must use the same idea with different evidence. Call the place a boss only when there is an actual adversary or escalating obstacle. An archive can end with an interpretation. A lab can end with an experiment. A language world can end in a conversation. No timed gate by default.

Offer a short receipt showing what the player chose, what the system observed and what remains uncertain. “You guaranteed four lamps twice, including on a new layout.” Avoid grand claims like “You mastered artificial intelligence.”

### 9. Return and quick study

The returning homepage shows one changed scene, the last meaningful action and an immediate Resume. A plain searchable library and existing Progress page are still available. Do not make the player pan around an archipelago to find yesterday's notes. A card can show “You were finding out why a smaller number won.” Provide a stable plain title such as “Minimax in Python.”

If browser storage is unavailable, show “Progress is available in this tab only.” Never imply that a world follows the learner to a different device without sync. Long-term, allow export of a sanitized world without personal responses, uploaded files or credentials.

### Six ways to ask without six chatbots

| What the learner does | Visible affordance | Expected result | Side effect |
| --- | --- | --- | --- |
| “How do I navigate a folder?” | Ask | Direct answer with one gentle invitation | No world added |
| “What can I try in two minutes?” | Discover | Three concrete questions with topic labels | No generation until selection unless explicitly requested |
| “Explain priority queues through a hospital waiting room.” | Through… | A correspondence preview and one limitation, using fictional tickets only | New route only on acceptance |
| “I know the vocabulary. Skip it.” | Change this | Preview a shorter route with evidence retained | Change one route version |
| “Show me Linux here too.” | Add a path | One new place beside the current terminal | Optional branch |
| “What if the other player helps?” | Flip an assumption | Fork the current state under a labeled different rule | Temporary comparison |

**Discover can have taste.** Offer one nearby question, one inversion and one surprising relative. From Minimax these might be “Why choose a guaranteed four?”, “When would eight actually be best?” and “Why do travelers fear a short road with a long delay?” Give one reason under each. A random list of five school subjects does little to awaken an existing curiosity.

**The composer remembers attachments, not your entire life.** Show a removable place chip and a second chip for an explicitly selected trace. An attached terminal means the current directory, supported commands and objective. An attached attempt means the exact choice and result. An optional notebook quote carries a source reference. The preview says precisely what will be sent. Remove a chip and it is excluded. Do not forward unrelated personal history or old uploads.

**Quick and careful.** Give the user an observable promise. Quick offers one worked example. More practice gives an independent case. Check my reasoning compares a user claim with available evidence. A longer generation can request more examples and verify more cases when implemented. A fake thinking-strength gauge buys very little. Keep humor, reduced motion and companion volume in preferences. A learner should never need to configure a model to ask about gravity.

**A direct-study route in one screen.** Title “Why choose four?” Answer “Because your opponent can limit the other side to two.” Under it show the two evaluated pairs, a short explanation of who chooses second and an optional Python trace. Include “Try the crossing” at the bottom. Selecting it adopts the same four numbers. One click back returns to the same paragraph.

## 8 · One place, one meaningful action

| Place | Familiar label | Learner action | Evidence |
| --- | --- | --- | --- |
| Dock | Overview | Inspect one worked example | Visited |
| Survey post | Prediction | Commit to an outcome | Initial guess saved |
| Floodgate | Simulation | Vary a number, observe consequences | Intervention recorded |
| Mirror | Change perspective | Play the opposing role | Correct response on chosen branch |
| Archive | Flashcards | Recall a compact set of ideas | Recall attempt |
| Repair bench | Code trace | Choose a missing operation | Pass on unseen inputs |
| Observatory | Final challenge | Apply the rule under a new surface | Independent result |
| Scout trail | Optional exploration | Follow a self-directed question | Saved or explored |
| Field journal | Review | Reconstruct why something changed | Explanation or self-assessment |

Keep plain activity names visible alongside lore. “Survey post · Predict a move” is discoverable. “Chamber of the Fourth Reckoning” is expensive to interpret before an exam. Pomodoro belongs in study tools. Matching is useful when the relationship itself is the target, such as linking a scheduling policy to a trace. Quizzes should ask something the environment cannot reveal by accident.

### The activity test

An activity earns space on the map if it asks the player to do something they could describe later. “I found the cat using only relative paths” earns a house. “I read term four” belongs in the pocket glossary. A flashcard deck can stay together. A short, relevant quiz can be valuable, especially a day later. The thing to eliminate is the assumption that every learner needs every format in a fixed order.

Use **Goal** as the universal heading. Let the verb carry the setting. Restore the lights. Deliver the tickets. Reach the missing folder. Translate the warning. Find a rule that survives the storm. A place can have a local name with its purpose underneath. Cloud Observatory · Test a new case. Copper Archive · Recall four terms. Don't make a person decipher navigational lore before an exam.

For new worlds, keep three ledgers. The expedition count includes its explicitly named work only. Exploration logs nearby discoveries. Evidence records seen, attempted, guided or independent outcomes per rule version. In Lowglass one solved crossing and an untouched fresh challenge is 1/2 even after a learner adds six paths. If the learner jumps to the final and solves it, show “New case solved independently.” Leave the optional trip available without a false claim of completing every activity. Avoid a circular unlock rule where someone must complete an inaccessible parent to view a hint.

### The case of the invisible branch

A user clicks a folder called dev. In the Windows view they ask “How would Linux do this?” A draft appears beside the house with a translucent trail. Two actions, Add and Dismiss. The accepted trail shares a conceptual link to the directory but owns a different starting path and command set. Returning via the trail restores the earlier folder. Compare lines up both visited paths. If the source house is renamed before the draft returns, ask whether to reattach. No automatic island-wide rewrite.

Zoom out only when two worlds have a meaningful connection. At three islands use a small harbor with routes. At thirty, surface the last three destinations, a searchable index and only connections involving the selection. A ferry requires a sentence explaining both the common operation and its limit. “Both involve numbers” never earns a ferry. A person can remove one without disturbing either endpoint.

## 9 · The playable analogy and its first mystery

### The Lens

The player sees two representations of one underlying model. Identify the actors, available actions, ordering, numeric units, success rule and one limitation. The model remains responsible for results. A story can change the name of a lever, the illustration and the dialogue. It cannot silently replace “opponent chooses the minimum” with “weather picks randomly.”

A good analogy preserves what the player can choose, what follows from that choice and what counts as success. If any of these change, the experience is a comparison of different models. Label the difference. That distinction is what makes the lens educationally defensible.

### The counterexample press

A guess becomes an object that the learner can test. Imagine someone saying the route with the highest visible number is always best. Offer “Try to break my rule.” The press prints a pair of routes where the tempting rule and the guaranteed-score rule disagree. A tiny bounded search or a checked collection of examples is enough. No model has to invent proof.

Sometimes let the student's proposed rule win. Then ask which conditions made the shortcut safe. This makes the experience less patronizing than a tutor that seems determined to catch every mistake.

### The smallest possible change

After the player understands the crossing, ask “Can you make the left gate win by changing only one number?” Keep the answer visible as a moving threshold. At a score of four the routes tie. At five the left wins. This is more interesting than dragging a slider with no objective because the player must discover the boundary.

### The missing object

Remove a visible control while leaving its effect on the world. Which hidden gate created this pattern of lights? In a queue, which unseen job caused the delay? In a language exchange, which missing phrase would make the reply confusing? A reversible model enables inference in the opposite direction. Add only where multiple valid answers can be recognized fairly.

### An instrument carried between worlds

Upon solving a problem, put a tiny working tool on the player's desk. The first is a pair of calipers that can reveal the lower bound of two outcomes. In a later world about planning a trip, the same tool can compare worst-case delays. Here the objective changes to minimizing the largest delay. The player must reverse the calipers. A limitation becomes the next lesson.

### A postcard from the wrong timeline

A finished experiment can produce a small shareable puzzle. It contains a starting state, one prediction and a challenge. The recipient can change one thing and send the result back. Conceal the explanation until they choose. This is a useful first social feature because it supports asynchronous play without accounts, presence servers or a persistent multiplayer world. For a later release, include only explicitly shared, non-private configuration.

### When the lens should decline

“Explain democracy through a vending machine” may help someone think about selecting an option but erases campaigning, institutions and collective decision-making. Mote can say “This machine gets us as far as choosing. It has absolutely no idea how to form a coalition.” Offer a short comparison or a scenario with competing perspectives. Refusing a misleading simulation can become a charming and trustworthy product moment.

### The Crossing at Lowglass

**Audience.** A beginner who knows a little Python but cannot see why an AI might reject the largest reward. **Outcome.** They can predict the opponent's reply and choose the highest guaranteed score on a new two-move tree. **Length.** Aim for a first meaningful choice in under 15 seconds and a complete short path in two to four minutes. These are design targets.

**Premise.** There are two channels. You choose one. A rival keeper who wants as few lamps lit as possible chooses one of that channel's two outlets. Each outlet gives the exact number of lamps displayed. The numbers are known to both players. There is no random water level in this exercise.

The rival is a separate little mechanism, a dark ceramic eye on the far bank. It must be visibly different from Mote. That way players understand who is opposing them and who is helping.

### Beat 1 · The boast

A sign reads “Guaranteed eight lamps.” The paired western outlets read 8 and 2. The eastern pair read 4 and 6. Show the rival's goal before asking. “Which channel guarantees more light?” There are two buttons and a small “show me how” option.

If the player taps west, show the opposite keeper turning its handle toward 2. Two lamps light. Leave the gold prediction line on 8 only if the player explicitly selected 8 as their predicted reply. Choosing west by itself does not reveal their reasoning. If no predicted outlet was recorded, highlight only the channel and ask which reply they expected.

If the player taps east, show 4. Do not force a failure. Mote asks “What could the other keeper have done to the west?” The player can demonstrate the reasoning or move on. If someone asks for the answer first, walk through the two gates and mark that attempt as guided.

### Beat 2 · Play the other side

Hand over the rival mechanism. Mote selects west and asks the player to leave the village as little light as possible. The player chooses between 8 and 2. If they select 8, illuminate all eight and show the instruction next to both choices. “The village is delighted. Your employers had a different brief.” Offer one-tap replay with explicit roles.

The mechanic shows that the opponent operates after the player's decision. This is the concept many explanations skip. Let anyone access it as an optional detour. It must not increase the required total.

### Beat 3 · The reveal

Turn the brass ring. Water lines resolve to the game tree. Place the scores beneath the outlets, write the lower score above each pair, then select the higher of the two. The robot can trace one edge at a time. The formal view keeps both replies visible.

~~~text
                  MAX chooses 4
                   /         \
          MIN keeps 2       MIN keeps 4
             /    \           /    \
            8      2         4      6
~~~

A note in the Python drawer can show the expression **max(min(pair) for pair in moves)**. Explain each operation by pointing at the corresponding values. This evaluates the best guaranteed score in the two-level example. It does not return a move index or implement a full recursive game player. To show a chosen move, retain the branch labels alongside their minima and recognize all tied best choices.

### Beat 4 · Rewrite the future

Let the player change only the western lower outlet. A small handle moves it from 2 through 4 to 5. At 4 both choices guarantee four. At 5 west guarantees five while east still guarantees four. Let the player retain the old setting as a ghost. Turning the lens must leave the number exactly where the player placed it.

A fresh question appears at the instrument. “What if the rival helped us?” Both western and eastern outcomes become their maxima, 8 and 6. The rule badge changes from Rival to Ally. This is a different assumption. Do not award an adversarial Minimax success for solving the cooperative variant.

### Beat 5 · The keeper's exam

A new crossing displays west 3 and 7, east 9 and 1. West guarantees three and east guarantees one. Require the player to choose a channel and the predicted opposing outlet. Swap positions across additional attempts. If they answer correctly by reasoning, the lamps on the eastern observatory light and a new shoreline appears on the return map.

For a more demanding challenge, offer west −2 and 5, east −1 and 0 in the formal view, using points rather than negative lamps. East guarantees −1. This catches the assumption that a good move must have a positive result. Include ties and repeated scores. Preserve meaning when changing labels or units.

### Reviewed cases for the team

| Left | Right | Correct guarantee | Best channel | What this checks |
| --- | --- | --- | --- | --- |
| 8, 2 | 4, 6 | 4 | Right | Tempting maximum |
| 8, 4 | 4, 6 | 4 | Both | Ties |
| 8, 5 | 4, 6 | 5 | Left | Small change flips result |
| 3, 7 | 9, 1 | 3 | Left | New arrangement |
| −2, 5 | −1, 0 | −1 | Right | Negative utility |
| 0, 0 | 0, 0 | 0 | Both | Repeated outcomes |
| 2, 8 | 6, 4 | 4 | Right | Order within branch is irrelevant |

All four scores must remain within the current backend's −9 to 9 range. For the lamp scene restrict generated examples to zero through nine. A planned “Play as MIN” branch can be a small local activity. There is no reason to wait for a server request whenever the keeper pulls a lever.

### What AI should contribute here

Ask the model to interpret the goal, select a supported activity, propose a short sequence, personalize vocabulary, generate a candidate variation and write a question that compares the learner's choice with the computed result. Calculate the result first. Reject generated claims that disagree with it or use a deterministic explanation. A live model can also propose a related misconception to test. A single wrong click is weak evidence, so phrase it as a question.

The existing sample already has root, code, terms, lab and final. Preserve these keys for a compatibility demonstration. For a new short story route present the opening, lab and new challenge as the three places, with only the latter two counted. Code and terms can remain reachable from the dock or lens. Never erase an existing user's full route to achieve this.

### The lamp shop • winning for the wrong reason

With west 8/2 and east 4/6, the shopkeeper's rule “choose the side containing the largest number” selects west. It guarantees two. The sensible rule chooses east for four. Now let the player change the western 2 to a 5. Both rules pick west. The shopkeeper immediately applies for tenure.

Ask “Did that fix the rule?” Give the player the slider back. At 4 the rule picks a valid tie. At 3 the rule fails again. Pin the two resulting strips under the shop awning. The shop sells its first working instrument, a little two-pronged brass gauge that remembers both examples. A satisfying response can be “This claim worked once. Here is when it broke.”

### The trial of two keepers • the optional signature puzzle

Open a separate replay of yesterday's west channel with outlets 8 and 2. The keeper picked 2. A second ledger offers another explanation. Perhaps the keeper simply pulls the second handle every time. At this point the evidence fits both stories. Present them as alternatives in a new investigation. The first teaching round explicitly named the rival's rule. There is no trick about what was stated in that round.

| Test | Keeper who takes the lower score | Keeper who takes the second outlet | What have we learned? |
| --- | --- | --- | --- |
| 8 then 2 | 2 | 2 | Nothing separates them. |
| 9 then 2 | 2 | 2 | A more dramatic first number does not help. |
| 2 then 8 | 2 | 8 | The two forecasts disagree. Run this test. |
| 4 then 4 | 4 | 4 | Observing only the score cannot distinguish the rules. |

Put two small chalk ticks where each keeper will go. The player swaps the outlet labels with a tap. If the predicted values diverge, the ring opens before the experiment runs. That is the discovery. We reward designing a useful test independently of whether the player guesses the result. Then the selected hidden keeper acts and the chart records which of the two explanations fits. A single observation can distinguish these two deterministic candidates under the stated assumptions. It cannot prove no other explanation exists.

**Why this is the best stretch.** It uses the same view, four values and an additional comparison rule. It models a transferable skill. It works with a plain table. It gives the robot a reason to care about disagreement. And if it starts threatening the release, the entire shop can remain a locked-looking silhouette with no interactive affordance or be removed cleanly.

### A user's return visit in under a minute

The desk shows the brass gauge, still set to 5. Mote asks “Do your two rules still agree?” The player can ignore it, view the two saved tests or pull the shortest drawer that contains a fresh question. A visitor who opens Study sees the same two attempts and a button to practice with different values. No social pressure, demand for a streak repair or unread count.

## 10 · A collection of very different places

The following are design specifications. Only Lowglass belongs in the first release. Use these examples to reject an architecture that can only represent a multiple-choice question, and to avoid pretending that every real system fits four numbers.

### The Midnight Counter · Operating systems through a café

A night train arrives in seven minutes. One barista, three drinks, no order switching overhead. All three orders arrive at time zero with work requirements of 6, 1 and 2 minutes. The first visitor ordered the six-minute drink. Do you make it first? A long copper strip prints the wait times.

Run first-come, first-served in the given order. Waiting times are 0, 6 and 7. Average wait is 13/3 minutes. Run shortest-job-first. The order becomes 1, 2, 6 and waits are 0, 1 and 3, for an average of 4/3. The total work stays nine minutes. Switching views turns the strip into a CPU timeline. Cups become jobs, the barista becomes one processor, and each ticket retains its color.

Now focus on the first customer. They waited more under the faster-on-average policy. Which metric were you optimizing? The final case introduces jobs arriving later and asks whether estimated durations can be trusted. In a real system there may be preemption, I/O, scheduling overhead and fairness concerns. The next experiment needs a defined scheduling model. Until it exists, show the two reviewed traces as a worked comparison.

**Why this should come second** · The coffee counter is visually and intellectually different from the gate. It also provides a strong example of a familiar analogy that is easy to explain in a portfolio interview.

### The House With Two Addresses · Terminals and paths

An elderly archivist has lost a mechanical cat. You see a plan of three rooms, a blinking prompt and a bell from somewhere downstairs. The learner begins in a virtual Windows command prompt at C:\dev. Use dir to inspect folders, cd maps to enter the archive, then dir again. A cat-shaped filename appears. The room outline reflects the current directory after every step.

A breadcrumb is always present. Selecting a room shows the matching command. Later, hide the room highlight and ask where the next command will lead. A side path mirrors the same structure at /home/explorer/dev in a Linux shell. Compare dir with ls, the different separators and the meaning of cd .. in this simplified tree.

Only a tiny fixed set of actions exists in the virtual filesystem. No access to the device, network or system shell. The learner can still type an unsupported command and receive a friendly explanation. Manual options make it usable on a phone. The boss asks the learner to navigate from a fresh starting folder to the cat by a valid route. Accept multiple valid paths. Mote discovers the cat was the archivist's unusually independent backup system.

### The Orchard of Two Truths · Economics

One market sells fruit under a simple model. At price p, customers want 120 − 10p crates and growers offer 10p. Let the player raise the price from 3 to 6. At 3 there is demand for 90 crates and supply of 30. At 6 the two quantities meet at 60. Piles of baskets change directly. The lens turns the paths into a pair of plotted lines.

Next, a harvest shock changes the supply rule. Keep the old curve faintly visible. The player chooses whether to alter price, quantity or the model. A useful puzzle asks whether a loss of supply is the same thing as moving along the old supply curve. Show the difference side by side.

The assumptions panel identifies the toy relationships. No promise of forecasting real markets. A later variant could give the people in the square opposing interests. Finding equilibrium is different from deciding what is fair.

### The Rain Calculator · Computation through water

A child wants to know how a calculator adds. Two small water dispensers each release exactly one bead when their input lever is set to one. A narrow chamber holds either zero or one bead. Two beads move together through an overflow passage, triggering one carry marker and leaving no bead behind.

Before touching both levers, predict the two lamps. Try 00, 01, 10 and 11. The lens labels one outlet SUM and the other CARRY. The table becomes a half-adder with XOR and AND. If the learner asks about 1 + 1 + 1, the machine has nowhere to admit the incoming carry. That very limitation reveals why a full adder exists.

This is a discrete bead machine. Continuous flow does not automatically behave like Boolean logic. Mark the counting, reset and overflow rules. For phones through block-building, start with one binary gate or a tiny pixel display. A full phone includes many more layers. The ability to choose a useful slice of a large question is part of the AI's job.

### The Last Broadcast · Language and interpretation

A radio on an island receives three short messages. A traveler wants to tell someone in Spanish that the last ferry has already left. Select one of several replies and hear or read what the other person inferred. A side-by-side lens shows the original and a literal gloss. The environment changes only where the wording supports a clear interpretation.

The meaningful decision is whether to offer an alternative, ask for clarification or communicate the delay. Accept multiple natural phrasings with review criteria. If tone or dialect is uncertain, explain alternatives instead of declaring an answer objectively wrong. A reviewed dialogue works without voice. The final challenge is an unfamiliar but related exchange, with a text-only option.

This is evidence that the world can be a conversation. For history or literature use evidence, conflicting accounts and citations instead of a single correct alternate timeline. Fictional continuations must carry a label that survives screenshots.

### The Smallest Moon · Physics through basketball

A court sits inside an abandoned observatory. Set a toy projectile's initial speed and launch angle. First try a shot with a prediction pin at the expected landing point. Then lower the simulated downward acceleration and compare the two trajectories from the same launch state.

The lens reveals horizontal and vertical components. Keep launch height, landing height and whether drag is ignored visible. The first puzzle asks which component gravity changes in the idealized model. The next asks why a real ball might miss even when the toy arc predicts a hit. A full game, collision model and 3D environment add little to that distinction.

### The distant project · A colony on Mars

Save multiplayer for later. A small team could eventually share a colony with finite water, energy and communication windows. One learner designs a power schedule, one manages a queue of transmissions and one interprets uncertain weather measurements. Give each person a rule the others need, then make teaching and negotiation part of the solution.

Prototype this on paper before building multiplayer infrastructure. If passing a handwritten instrument card to another person is tedious, a real-time server will only make it tedious at lower latency.

### The ticket that waited longest

An extra café puzzle connects two places without pretending their rules are identical. Give the player the guarantee tool from Lowglass. The ticket that waits longest under arrival order waits seven minutes. Under shortest first it waits three. The tool now needs to find a maximum rather than a minimum within each schedule. Its brass points rotate outward. The learner chooses the smaller of those worst waits. The lens reads “minimize the maximum waiting time across these two schedules.” The customers are not adversarial agents. The shared structure is comparison of worst cases. This distinction is exactly why the crossing makes a meaningful ferry.

Make it personal. The six-minute ticket belongs to the conductor who ordered first. In one schedule the conductor starts immediately. In the other they begin at minute three. Have the conductor ask “If everything got faster, why am I still here?” Select the ticket and the receipt changes from average wait to individual start time. The player can now explain who benefited and why. A new three-ticket case should move the long order to another position. A case with equal lengths tests whether users can recognize when the two policies coincide.

### The house that records shadows • an image question

A learner submits a photo of a long shadow and asks the height of the tower. The field opens with a movable ruler. Mote can see a shadow but has no scale and no reliable solar angle. It offers “Add a reference” and “Explore an example.” A quick study answer explains the missing information. If a person adds a one-meter pole whose shadow is two meters on the same level ground at the same moment, a ten-meter tower shadow corresponds to five meters under the parallel-ray model.

The interactive act is choosing the extra measurement that makes a previously impossible calculation possible. Change the pole's shadow and the ratio updates. A crooked camera, sloping ground or pictures taken at different times can make the comparison invalid. Do not infer real measurements from pixel lengths without calibration. The room stays beautifully incomplete until the assumptions are supplied. The lesson is scientific restraint.

### The lighthouse that told two stories • a humanities world

Two labeled fictional documents sit on a desk. A harbor notice says “The light was off by midnight.” A keeper's letter says “We watched it flashing at eleven.” A red thread initially appears to signal a contradiction. Give the player a clock face and move both statements onto it. The two claims can coexist. A third statement, “It ran continuously until dawn,” changes what needs explaining. The task is to identify which testimony conflicts under the same date, clock and meaning of continuous operation.

On a real uploaded chapter, return to the exact lines and label dates, speakers and uncertain interpretation. Let students attach an alternative reading with evidence. The game should permit “insufficient evidence.” Never claim to know what happened just because a model can write a plausible ending. In an interpretive world the permanent reward could be an annotated window showing two credible readings side by side.

### The bell foundry • the same thing through three senses

An apprentice sets two wheels to ring every four and six ticks. Place a flag at the first positive tick on which both ring. The flag at twelve lines up with two marks. Turn the lens to show the number lines, then change the six to eight. The first shared positive mark becomes eight. Zero is visibly marked as the starting bell and excluded from the question. A sighted player can watch the wheels, a listener can hear optional contrasting clicks, and a text reader can inspect the ordered multiples. No timed response is required.

Carry it into a new world about bus departures. Both start at the same time. One bus comes every four minutes and the other every six. Now delay the second by one minute. The first has even arrival times and the second odd. There is no shared departure. The player has discovered the hidden importance of the starting condition. A map that recognizes this change can generate an honest new branch called “What changes when the clocks disagree?”

### A catalog of stranger interactions for later

- **Rent a sense.** Hide the clock, then let players choose one instrument to recover it. Ask which observation would remove uncertainty. Provide an equivalent text puzzle.
- **A village with no adjectives.** A language learner must identify the intended house using spatial relations. Add a single adjective and see how many possible destinations remain. Accept several good descriptions.
- **The counterfeit museum.** Two displays look identical because their first three outputs coincide. The learner requests one new input that exposes the counterfeit. A bounded list of candidate machines keeps the result fair.
- **Letters from the edge of the model.** Whenever an analogy fails, keep the exact example in a drawer. Later visit the exception as its own island. A carry bit becomes the missing third input of a full adder.
- **A map in negative space.** Two old trails almost meet. Zoom out and see the unanswered question between them. Ask before building a bridge. Choosing “unrelated” teaches the product to leave it alone.
- **An exhibition with a single visitor.** Two classmates each leave a different prediction in a sealed exhibit. Both see the same result after committing. A private puzzle code is a much smaller first social experiment than multiplayer presence.

## 11 · From a question to a place

### The smallest honest generator

Build one catalog of capabilities that the client can actually render. A capability describes a subject-independent operation wherever reasonable, the safe input range, a visual treatment, a text equivalent, a way to check an action and the things it cannot model. The current API already recognizes overview, flashcards, quiz and minimax. Until another type is designed and tested, unfamiliar topics can receive a guided comparison or a question. They cannot magically acquire a scientifically accurate simulation.

The most useful expansion after the first island is **two traces, one difference**. A trace is a small ordered set of observations with stable labels. Each observation has a starting situation, action, result and optionally a time or measurement. At first these are reviewed worked examples. Let users align two traces by actor or step, predict the next event and reveal it. The UI can compare two schedules, directory paths, translations or rules. It should never extrapolate uncomputed states from a transcript. Once you can calculate a family of traces, let the user set an input freely inside its supported range.

| Capability | AI may propose | Trusted work | Likely limit |
| --- | --- | --- | --- |
| Explain | Terms, brief example, analogy | Resolve source links and indicate provenance | Plausible prose can still be wrong |
| Compare | Paired cases and labels | Verify the relation where a checker exists | Otherwise present as a worked comparison |
| Forecast | Initial state, question, change | Validate allowed actions and compute outcomes | Finite library of rules |
| Investigate | Two possible rules and a puzzle theme | Find a valid discriminating input or reject | No guarantee every hypothesis is distinguishable |
| Interpret | Excerpts and candidate readings | Preserve quoted evidence and attribution | No single score for subjective judgments |
| Build | Approved parts, constraints and goal | Check actual state against the goal | No arbitrary generated programs |

### A live request worth showing a judge

After the sample, ask “Could you explain this through a space station instead, and make the routes tie?” The AI should infer the learner wants the same opponent, a different setting and an equal guarantee. Return a preview naming the changed assumption if any. “You choose a power line. A rival routes it to the weaker of its two terminals. Left 8/4, right 4/6. Keep both?” Only one original score changed. Both minima equal four. The text should distinguish between a tie and equal raw pairs. The same diagram and controls can be used with new labels. New artwork is unnecessary.

If the AI sends 8/5 and 4/6, the shape is legal and the promise is false. Reject or repair the proposal, and do not animate a tie. If the service cannot generate a valid alternative within the budget, offer “Try a reviewed tie” and retain the request. This is a more revealing technical demo than sending a large response to a page the judge never opens.

For this **first** live release, use a new world request through the current prompt and path boundary, keeping the existing saved world intact. A genuine contextual edit also needs a selected source and revision. Ship that only once the preview path is safe. If an independent new request is all that works, show the full four scores in its input and call it a new world. Do not pretend the server remembered the previous state.

### The rules of translation

1. Name the target operation in plain language. “Compare the least I can keep on each path.”
2. Identify who controls each action and in which order. Keep units, information and objective explicit.
3. Pair the objects. Canal is move. Outlet is reply. Window count is utility. Keeper is adversary. River is presentation.
4. Ask where the analogy fails. Real water has physical dynamics. A hostile keeper is a deliberate teaching device. A random flood would lead to a different question.
5. Preserve the same numbers and the learner's action across the switch. If the rule changes, open a labeled comparison instead.
6. Take away the story for the final problem. A new surface tests whether the idea can travel.

A bad analogy can be useful. “Explain how an entire phone works through blocks” invites superficial detail. Let the guide narrow the target to a pixel display, show how a row of on/off tiles represents bits, then ask what would be needed for color. A selected switch can correspond to a binary input. It says little about a complete operating system, network stack or battery. The boundary is an invitation to branch.

### When to generate each part

For a small reviewed example return the whole usable route together. For the later large-world design, settle the goal and a tiny outline first. Generate expensive optional activities as they are approached. A pending destination has a pencil mark, a literal status and a cancel action. It cannot block the existing route. Associate each result with the parent's revision and each operation with a unique identifier. A learner who closes an island should never return to completed work marked unfinished because an optional result arrived late.

### How a procedural map could grow

1. Assign stable IDs and a layout seed plus a version. Choose a compact authored template that fits the number of core places.
2. Place the dock, the first action and the destination at fixed anchors. Reserve empty pockets for an optional branch. Preserve hand-adjusted positions.
3. Add paths and check that they reach destinations without crossing labels or controls. Navigation remains possible from the list even while the art is loading.
4. Select compatible terrain segments. Bank edges meet adjacent bank edges. The bank remains under the gate. The lens alignment matters more than variety.
5. Scatter a limited set of decorative reeds, stones, distant islands and small animals outside interactive bounds. Derive variation from the seed. Decorative objects do not need node state.
6. Derive lighting, open gates and repaired structures from saved evidence. Reloading with a different viewport should keep the same logical geography.
7. When a user adds a place, occupy a reserved pocket. If none is free, attach an off-map trail and open a small subregion. Avoid re-centering or rearranging everything on expansion.

The moment a generated place cannot fit, fall back to the clean list and diagram rather than an unusable landscape. Let the first island use hand-placed geometry. This keeps the experiment about the quality of the experience instead of a layout algorithm.

## 12 · AI integration and a Python apprenticeship

### Read a request as a story

FastAPI receives a prompt and a path. Pydantic checks the input. The route calls generate, whose default provider is demo. The demo finds the first matching catalog entry and produces text containing one JSON document. World.model_validate_json turns that text into typed data or rejects it. The shape is checked before the client gives objects permanent identities. For an unfamiliar topic the current demo route returns 422. A malformed provider result or unavailable fixture handled by the route yields 502. A future timeout needs deliberate handling.

The provider protocol is a contract for a callable. The structured provider factory takes a completion function and returns another function that knows how to assemble the instructions, request and schema. This is the key Python idea to learn. Swap the completion function and the shape of the rest of the program can stay the same. It also explains why a fake response is a useful test. Nobody needs a paid model to demonstrate that a broken edge should be rejected.

**A crucial distinction for the first build.** The structured prompt asks for three or five modules, a worked overview and an explained closing quiz. The actual World type accepts one to twenty modules. It checks unique module keys and valid non-self endpoints. It does not enforce the requested count, a reachable goal, edge uniqueness or a pedagogically appropriate ending. A beautifully formatted answer may fail every one of those checks. Match new product language to the validator and instructions together. Preserve existing endpoint compatibility until the new format is agreed.

### Choose a provider with a tiny audition

I rechecked the other project's backend README. It documents xkiro and qwen/qwen3.7-max:free with JSON mode. Treat it as a starting configuration from Habit Police. I did not inspect credentials, verify availability or establish current cost. Use a separate project credential. OpenAI API billing is separate from ChatGPT [R15]. A Pro subscription alone does not establish available API funds. Do not choose an architecture based on presumed credits.

My first choice is whichever already accessible service passes the same short exercise reliably. Keep one model server-side behind the existing callable. Use plain functions until repeated orchestration causes a problem you can name. Bring over Habit Police's distinction between advice and action. Every request here has one of three consequences. It answers, proposes or applies a learner-approved change. Advice alone never edits a saved world.

Record first-pass validity, actual correctness on a reviewed example, time to first usable result, failures after one bounded repair and cost per accepted result where known. Test the same prompt on more than one attempt. Check cost ceilings and failure behavior before inviting public access. If it is too slow, let the sample take center stage while the user explicitly requests a variation. Never conceal that a response is cached.

### Ten prompts to compare providers

| Input | Expected behavior |
| --- | --- |
| Python | One optional clarification or a stated beginner default |
| Minimax in Python, two moves | A valid adversarial example with four scores |
| Explain by letting me play MIN | Correctly switches roles without reversing the goal secretly |
| Change one score to force a tie | Produces a verified tie or asks for a valid starting case |
| Teach CPU scheduling through coffee | Indicates the one-worker assumption |
| How does a calculator work with water? | Narrows to binary addition and states the analogy limit |
| Help me study a poem | Requests the text when needed and avoids invented quotations |
| I have three minutes | A short route with immediate direct study access |
| Add Linux here, leave my Windows path alone | One scoped proposal with the original intact |
| Make me a fully realistic galaxy | A bounded alternative with a clear limitation |

Record validity on the first try, correctness on review, elapsed time, cost if known, unsupported promises, retry result and whether the existing world remained intact. Run the familiar examples more than once. Ten prompts make a useful smoke test. Larger comparisons require more trials. A provider that produces excellent prose and unreliable answers is a poor fit for a judged live demo.

### Learn Python by owning a thin slice

**Session one — follow the request.** Read backend/main.py, then contracts.py and generation.py in that order. Explain in your own words what happens to an unknown topic versus an invalid response. Identify the call that selects the demo provider. Write down what belongs to FastAPI, what belongs to Pydantic and what belongs to your own rules.

**Session two — reason about a function.** Compute the seven cases in chapter 9 by hand. Describe how a list of four integers becomes two pairs, two minima, a guaranteed score and one or more valid branches. Test the difference between returning a score and returning a move. Identify a plausible incorrect answer that still passes every type check.

**Session three — substitute an AI.** Plan a fake provider that returns one valid world, one badly shaped world and one perfectly formed but disconnected route. Explain why the first should pass, the second should fail structure and the third should fail a semantic check. This is dependency injection made concrete.

**Session four — test a real model.** Once approved, swap the fake client for one server-side completion function, log only the necessary diagnostics and run the prompt sheet. You should be able to explain a failed request without needing the AI to interpret its own error.

**Session five — teach it back.** Give a teammate a five-minute walkthrough of one request and one rejected response. Ask them to introduce a new malformed connection. If you can predict which check will fail and why, you have learned a useful backend skill. You do not need to train a neural network for this product.

### A short practice review for Jonathan and CD

| Input or event | Prediction to make before looking at the answer | Expected review |
| --- | --- | --- |
| Path is “expert” | Does the provider see this? | No. Current Request only accepts quick or full. |
| Four legal integers and a promise of a tie | Can Pydantic prove it? | No. Compare both minima. |
| Two disconnected legal nodes | Does the graph pass today? | It may. Demand a reachable goal separately. |
| Four identical scores | How many good moves? | Both branches, and either response within each branch. |
| Prompt contains programming and minimax | Which catalog entry wins? | Minimax, because it is checked first. |
| User submits twice | How many worlds should appear? | One. The client guards an in-flight creation. Also protect accepted edits against replay. |
| A generated answer says a choice index of 3 for three options | Where should this fail? | The zero-based question validator rejects it. |
| User chooses west without predicting an outlet | Can the assistant say they expected eight? | No. Ask a neutral question or show the actual outcome. |
| User deletes the selected place during generation | Where should the new branch appear? | Nowhere until they choose a valid new parent. |
| An old record fails to parse | Should an empty library be saved over it? | No. Preserve original bytes and offer recovery. |

### Source handling after the initial release

A personal PDF may be a study guide, a scan of a problem or an entire book. Ask for the relevant pages and show the extracted selection. Page numbering on a cover and printed chapter numbering can differ, so preserve both where available. Warn when a diagram was not understood. Let a user correct a unit or negative sign before it reaches a lesson. Label what came from the source, what the model added and what a rule computed. A quoted claim should reopen its original passage.

For an image of a textbook exercise, a useful first step is a short, editable transcription. Pause on ambiguity that changes the result. Make deletion and retention choices explicit before remote processing. Avoid putting private source excerpts in a share by default. A challenge intended for another player needs only the reviewed starting state, instructions and version. Unnecessary learner messages and raw files stay behind.

## 13 · Platform and production constraints

| Direction | What you gain | What you inherit | Decision |
| --- | --- | --- | --- |
| 2D React Flow with illustrated landmarks | Existing camera, map editing, keyboard and list foundations | Synchronizing world art with transforms | Start here |
| Layered 2D with a 2.5D appearance | Depth, atmosphere, memorable reveals | More asset and motion testing | Use one scene if stable |
| A separate 2D game renderer | Continuous movement, particles, many sprites | Another interaction model and accessible alternatives | Revisit if movement has purpose |
| True 3D | Spatial manipulation and camera freedom | Assets, occlusion, loading, compatibility and new controls | Only for inherently spatial concepts |
| Expo native | Mobile device capabilities and dedicated distribution | Separate lifecycle, persistence, gestures and rendering integration | Later, after web validation |

### Define a fair Expo comparison

After the web flow works, use a single test card. Open a new 8/2 and 4/6 example. Change 2 to 5, switch to the diagram, rotate the phone, leave, return and reopen. Give mobile web, the original native prototype and a possible embedded activity the same task. Record which loses its state, which captures a back swipe, which makes the gate too small and which keeps the keyboard over the final answer. A native detour earns engineering time only if users gain something concrete that responsive web cannot supply well enough.

For a WebView-backed DOM experiment send coarse events such as an accepted move or saved attempt across the asynchronous boundary. Keep a drag's transient positions in the active view. Expo documents serializable props and asynchronous communication [R13]. The React Flow documentation recommends attention to re-renders and broad subscriptions [R14]. Profile on a modest phone before reaching for a different renderer. Treat 2.5D as an illustration technique. Switching to true 3D is worth revisiting when a concept requires changing the viewpoint to understand spatial relationships.

### Data at three scales

One island fits in a local guest record. Preserve its own schema version and a stable snapshot of solved parameters. Ten islands justify a lightweight searchable index, lazy loading of the active region and a reversible export. Hundreds of private worlds across devices create an ownership and synchronization problem. Add a server-side account model only for a demonstrated need. If two clients edit the same encounter while offline, preserve both named branches instead of silently picking the later clock.

### The meaning of done

- In a reviewed sample, a usable first choice appears without a key or an account.
- A 320-pixel layout and a 390-pixel layout can reach every control. Keyboard-only and reduced-motion users see the same outcomes. A text-only trace supports the entire challenge.
- Each input change updates the current case locally. Switching the lens spends no tokens. A comparison outcome survives a reload when the device permits storage.
- Every planned world has a truthful capability label. A generated plan can contain authored art, reviewed rules and AI-written explanations at the same time.
- If the server is unavailable, the previously opened scene remains usable. The local sample is offered by name and never silently substituted for a different user's question.

## 14 · A production plan four people can actually review

Dates below are targets for discussion as of December 25, 2026. Christmas availability is unknown. No one has been assigned through Trello or contacted. The previous December 23 milestone is past. Check the working build instead of marking it complete from the calendar.

### Pass 0 · December 25–27 · Decide the boundary

**Jonathan** circulates the proposed folder ownership, one existing fixture, the proposed mapping and the illustration brief. **CD** picks the simplest malformed examples. **Rahma** marks the existing UI areas she is currently touching. **Saihan** checks whether the current activity view can accept a single action. This is a design review only. The desired result is four people agreeing where the integration happens.

**Stop here for review before authorizing work.** The subsequent passes describe a potential implementation sequence. No branch has been created by this plan.

### Pass 1 · December 28–30 · Make the sample travel

Pair on one end-to-end route from FastAPI's reviewed response into the Vite map. Keep a local sample accessible when the service is down. Confirm that the same correct answer survives shuffling and that the map knows which place each edge reaches.

The result must open both an older saved world and a new example. The older world should retain history and positions. The new one should retain typed scores and a visible path. If this takes longer, cut map ornament first. Do not add a model while the reviewed fixture is still being lost in translation.

### Pass 2 · December 31–January 3 · Make one good minute

Build the two linked representations of the crossing and one clear entry. Desktop and mobile users can select a gate, watch the reply, switch views, change one value, solve another layout and resume. Include the plain list and a textual trace. Get the hand-drawn state transitions right before animating them. An aligned static swap is a valid lens.

**Proof** · an outsider can state who acts second and explain why the larger visible number can lose. If they only remember “the little green robot,” the interaction needs revision.

### Pass 3 · January 4–6 · Earn the word AI

Connect a single live provider to structured generation through the existing boundary. Demonstrate the space station tie in chapter 11 using an explicit prompt. A genuinely attached follow-up is a stretch after preview and retry work. Keep “Play the opponent” local. A deterministic example available locally must be labeled separately from a generated proposal.

If generation is unreliable, preserve a truthful recording if a successful run exists, disclose its scope and offer the reviewed sample without blocking everyone else. Do not promise an arbitrary world generator if only the sample works. Cut multi-step chat, simultaneous providers and extra themed skins.

### Pass 4 · January 7–10 · Validate, polish and freeze

Run the novice test below. Fix misleading feedback, mobile obstructions and broken saves first. Set the public button to the strongest working path. Agree on who owns recording, README, credits and submission. Freeze major features January 10. A release candidate should favor one reliable destination over a dozen experimental links.

### Pass 5 · January 11–16 · Show the result

Record a clean pass with readable text and an honest distinction between generated content and deterministic logic. Check the public demo and code from a signed-out browser, verify the README setup and prepare the submission with every teammate included. Target January 15 for an initial submission when ready and January 16 for final verification. Devpost lists January 17, 2027 at 5 p.m. Eastern, 4 p.m. Central, as the official deadline [R16]. Confirm again at submission.

### Proposed lanes and Trello anchors

| Person | First responsibility | First proof | Scope boundary |
| --- | --- | --- | --- |
| Jonathan · @masteroftheletterj | [Backend](https://trello.com/c/5IfKicDi/20-back-end) and [AI design](https://trello.com/c/QHBj46qm/21-ai-design) | Document how the sample becomes a Vite world, then lead provider integration after approval | Coordinate web service changes. Leave page and map restyling to the frontend team. |
| @cd2300 | [Python generation tests](https://trello.com/c/2dnIytUu/28-ai-starter-task-python-world-generation-tests) | Two valid prompts, one invalid link, one invalid answer, one expected error | Beginner-friendly first task. No cloud deployment or model orchestration required. |
| @rahma_shahbaz | [Home and library](https://trello.com/c/tQUYmz0T/17-front-end-world-library-home-page) and [map](https://trello.com/c/DWB5c23d/18-front-end-map) | One before-and-after sketch of the dock, gates and first reveal using the existing visual style | Preserve her existing design and any ongoing work. Prioritize one desktop and one mobile composition. |
| @saihanr161 | [Individual activities](https://trello.com/c/pRTWeATa/22-front-end-individual-module-features) and [list](https://trello.com/c/qUqZTi6e/19-front-end-individual-modules-list) | One landmark opens one action. The same state appears in story and diagram. | Agree on the interface with Rahma first. Keep legacy activities accessible. |

Keep the split flexible. If there is only one available frontend engineer over the holidays, use the existing map and render the two representations inside the current activity area. If Jonathan works in feat/wonderfield-v2 later, keep it focused on the backend and agreed adapter work. A long-running branch that also replaces every page will make collaboration harder.

### Usability test without a sales pitch

Find three to five people who did not build the project, including a beginner, a person comfortable with the topic and a phone user. Ask permission before recording. Tell them “Use this to figure out why a computer might choose a smaller number.” Give them the link and stay quiet.

1. Note their first action. Can they begin without asking what a world is?
2. Before a reveal, ask them to point to the person controlling each gate. If they cannot, revise the illustration.
3. After the first round, ask what changed when they switched views. If they think the numbers were regenerated, strengthen object continuity.
4. Give them a new tree. Ask for the channel and the opponent's reply. Record assisted and independent answers separately.
5. Ask them to explore something extra. Can they get back to the main goal and still see the same progress?
6. Close and reopen the tab. Does the world show the actual previous state? Can they find a direct answer without replaying the story?
7. Ask what they would show a friend. Their phrasing may be better than the team's pitch.

A small test can uncover confusion. It cannot prove lasting learning. Set a release bar of no known wrong computed results, no observed loss of prior sample data, no inaccessible required controls and no reliance on a secret key supplied by a judge. Use failures to prioritize work, rather than reporting a percentage from five people as an effectiveness study.

### Risk register and cut order

| Signal | Likely issue | Action |
| --- | --- | --- |
| People choose a route without understanding the rival | The story hides the rule | Show the opponent's aim above the control and offer role reversal |
| They understand the gate but fail the diagram | The analogy is doing all the work | Highlight one matched object and ask a transfer question |
| Opening takes too long | Art or generation blocks entry | Serve the reviewed exercise immediately and prepare optional content separately |
| Adding a branch reduces completion | Optional and required places share a denominator | Freeze required keys for the route |
| People keep hitting a correct answer by position | Weak assessment | Change pair order, best side and values |
| The map gets slow after expansion | Decorative objects are too expensive | Flatten scenery and isolate the current region |
| The model invents an operation | Unsupported interaction | Reject it and offer a worked example |
| The team is editing the same component | Ownership gap | Name one integrator and agree on a small interface |

**Cut in order** · multiplayer, 3D, runtime image generation, cloud sync, native port, multiple biomes, dynamic global connections, voice, optional alternate timelines, elaborate animation, automatic branch generation. Preserve the direct study route, the two-view experiment, meaningful feedback, one fresh test and an accurate statement of AI capability.

### A handoff the team can rehearse without touching code

Jonathan reads the input and passes a paper slip to CD. CD checks whether the proposed scores form an allowed example and whether the promise is true. Rahma places the slip on the map at the gate. Saihan shows the same four values in the interaction and diagram. Jonathan asks to add a path. Rahma points to its new location. Saihan states the original progress denominator out loud. If the four people disagree about why something is locked or what a number means, fix the design before opening a PR.

**Suggested cadence.** Put a name on the existing card and leave a one-line update with the current screenshot, sample response or blocker. Keep the branch small. Jonathan's future feat/wonderfield-v2 should cover the agreed API work and adapter. Coordinate the shared types before changes. As soon as a fixture is agreed, Rahma and Saihan can work from the same reviewed example without waiting for a key. CD can keep using fixed responses and expected results. No meeting is needed on Christmas Day.

**If the timeline slips.** At December 30, if the sample does not cross the API boundary intact, keep the current map and remove the extra scenery. At January 3, if learners cannot explain who chooses second, pause live branch work and clarify the controls. At January 6, if generation is unreliable, prioritize the working local game and a disclosed recording of a successful generation. At January 10, a static lens, correct labels and working reload beat an elaborate reveal that loses progress.

### What we should measure in a first playtest

Use an anonymous tally. Record device, whether the person asked for help, first action, their own explanation of the rival, which outlet they predicted, the result on a fresh example and the place they tried to visit next. Ask “What did you think would happen?” before identifying any misconception. Ask “What did the second picture change?” after the lens. Give them a third example on paper. The most useful unexpected observation may be a learner spontaneously inventing a new case.

Do not invent results. If learners remember only the setting, move the technical terms closer to the action. If they can solve every case but never revisit, test the two-keeper mystery. If the mystery fascinates them and the map is in their way, consider a compact cabinet of playable mysteries as the next direction. That's a legitimate pivot, and it preserves the interaction work.

## 15 · Demo direction and the product after January

### A two-minute film

**0–12 seconds.** Open on the choice. Give the audience one second to choose. Take the tempting gate. Two lamps come on. Say “I picked eight. I got two. The part I missed was who gets the next move.”

**12–30 seconds.** Take the rival's lever. The viewer sees why the second choice matters. Switch to the game tree in the same frame. Keep the original route highlighted. Say “This is the exact decision I just made, written as Minimax.”

**30–52 seconds.** Change the 2 to 4 and then 5. Show the tie and the reversal. Briefly reveal the Python expression. Mention the two-turn scope.

**52–75 seconds.** Show the lower bank lit in the saved map. Ask for a short detour, preview it and demonstrate that core progress stays fixed. If that feature is absent, use a real manual branch and describe it accurately.

**75–96 seconds.** Try the fresh crossing with the sides swapped. Explain the result with one sentence. Reopen the world. A lamp is still on.

**96–115 seconds.** Ask for the space station tie using the current numbers. Show the generated proposal and both locally checked guarantees. If generation is sped up in editing, disclose that. Do not imply the model painted the island or wrote the solver.

**115–120 seconds.** End with a direct invitation and the working link. “What would you like to see two ways?” A judge should know exactly what to click.

Devpost lists a working link, public code with setup instructions and a project description. It asks teams to include their members, disclose outside work and respect the event build period. The optional video has a three-minute maximum [R16]. Keep the pitch deck secondary. Use a recorded walkthrough when credentials are private. Check eligibility and credits for any reused code, libraries, AI assistance or third-party assets.

### After the competition

**First expansion** · ship the café alongside the crossing. Use the same evidence and lens contract with a different rule. If every second world needs a new app shell, revise the activity boundary before scaling.

**Second expansion** · let users turn an experiment into a postcard. Include only the puzzle settings and a challenge. Measure how often a recipient can understand and solve it without the original author present.

**Third expansion** · add accepted connections between prior worlds. A suggested link should name what carries over and what changes. Show “maximum guaranteed reward” beside “minimum worst delay.” Let the learner decide whether to connect them.

**Fourth expansion** · support source-backed notes, then documents, then images with review. Add private sync only after learning what people need to carry across devices. Consider an authoring tool where teachers review models and write reusable challenge packs.

**Long-term experiment** · a living atlas that records the questions a person changed their mind about. One year later the most interesting map layer might be “things I used to believe.” Make this private by default, removable and entirely voluntary. Never frame it as a permanent record of mistakes.

### A tiny product charter

**We know it is working when** someone can tell a friend what changed because of an experiment they designed.

**We know the world is earning its keep when** the player points at the scenery to explain a rule, then recognizes the same rule without the scenery.

**We know when to stop** when a new mystery simply adds another requirement between a person and their question.

The long-term keepsake should be a shelf of discoveries. One window still burns on the east bank. A train ticket shows the minute somebody began waiting. A bell that once rang at twelve has fallen permanently silent because a player moved a bus by one minute. Return to any of them and the original experiment is still there.

One day Mote will find the ferry ledger folded around a question it couldn't sign. The page will contain an ordinary entry in the player's own handwriting.

> “I changed my mind here.”

## 16 · Sources and review notes

### Project evidence and existing plans

The current assessment is based on the supplied V2 Field Guide, the deployed web entry and Create screens, the supplied map screenshot, and read-only GitHub inspection. The Google planning document and board links below are continuity references from the existing plan. I did not audit their live ownership or change them in this pass.

- [Repository and deployment roots](https://github.com/Jonathan-Chan-Dawson/Wonderfield) · [Team workflow](https://github.com/Jonathan-Chan-Dawson/Wonderfield/blob/main/CONTRIBUTING.md) · [Current roadmap](https://github.com/Jonathan-Chan-Dawson/Wonderfield/blob/main/docs/ROADMAP.md)
- [Live web app](https://wonderfield-web.vercel.app/) · [Create](https://wonderfield-web.vercel.app/#/create) · [Secondary Expo notes](https://github.com/Jonathan-Chan-Dawson/Wonderfield/blob/main/expo/README.md)
- [Create hook](https://github.com/Jonathan-Chan-Dawson/Wonderfield/blob/main/web-frontend/src/hooks/useCreateWorld.ts) · [Service](https://github.com/Jonathan-Chan-Dawson/Wonderfield/blob/main/web-frontend/src/services/ai.ts) · [Web types](https://github.com/Jonathan-Chan-Dawson/Wonderfield/blob/main/web-frontend/src/types.ts) · [Map](https://github.com/Jonathan-Chan-Dawson/Wonderfield/blob/main/web-frontend/src/map/KnowledgeMap.tsx)
- [Activity panel](https://github.com/Jonathan-Chan-Dawson/Wonderfield/blob/main/web-frontend/src/modules/ModulePanel.tsx) · [World page](https://github.com/Jonathan-Chan-Dawson/Wonderfield/blob/main/web-frontend/src/pages/WorldPage.tsx) · [Progress logic](https://github.com/Jonathan-Chan-Dawson/Wonderfield/blob/main/web-frontend/src/utils/world.ts) · [Storage](https://github.com/Jonathan-Chan-Dawson/Wonderfield/blob/main/web-frontend/src/utils/storage.ts)
- [FastAPI](https://github.com/Jonathan-Chan-Dawson/Wonderfield/blob/main/backend/main.py) · [Contracts](https://github.com/Jonathan-Chan-Dawson/Wonderfield/blob/main/backend/contracts.py) · [Provider boundary](https://github.com/Jonathan-Chan-Dawson/Wonderfield/blob/main/backend/generation.py) · [Actual scores and questions](https://github.com/Jonathan-Chan-Dawson/Wonderfield/blob/main/expo/shared/minimax.json) · [Routing](https://github.com/Jonathan-Chan-Dawson/Wonderfield/blob/main/expo/shared/topics.json)
- [Habit Police provider notes](https://github.com/Jonathan-Chan-Dawson/Habit-Police/blob/main/backend/README.md) · [Planning document](https://docs.google.com/document/d/1bXYmAZfIht28rmUuHUr7zh0OmRUXXjvTpUUYoGlSpXw/edit) · [Build Trello](https://trello.com/b/gNZqgKb1/wonderfield-project-planning-creation) · [Testing Trello](https://trello.com/b/fhv2itEe/wonderfield-testing-submission)

### External evidence

R1. Schwartz and Bransford, [A Time for Telling](https://www.wright.edu/sites/www.wright.edu/files/uploads/2017/Feb/event/Schwartz_Bransford_1998_TimeForTelling.pdf). Contrasting cases and preparation for explanation.

R2. Institute of Education Sciences, [Organizing Instruction and Study to Improve Student Learning](https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/20072004.pdf). Connecting concrete and abstract representations.

R3. Bret Victor, [Learnable Programming](https://worrydream.com/LearnableProgramming/). Visible state and explanations embedded in the medium.

R4. [The Witness](https://the-witness.net/news/about/). Exploration and puzzle solving.

R5. [Chants of Sennaar](https://store.steampowered.com/app/1931770/ChantsofSennaar/?l=english). Observation, context and deciphering.

R6. Inkle, [Heaven’s Vault](https://www.inklestudios.com/heavensvault/). Archaeology, language and companionship.

R7. The Pudding, [Film dialogue](https://pudding.cool/2017/03/film-dialogue/). Moving between a broad finding and examples.

R8. Red Blob Games, [Making maps with noise functions](https://www.redblobgames.com/maps/terrain-from-noise/). Procedural terrain.

R9. Tiled, [Using Terrains](https://doc.mapeditor.org/en/stable/manual/terrain/). Terrain transitions.

R10. Google DeepMind, [Genie 3](https://deepmind.google/blog/genie-3-a-new-frontier-for-world-models/). Interactive environment generation.

R11. Google, [Interactive models in Gemini](https://blog.google/innovation-and-ai/products/gemini-app/3d-models-charts/). Competitive context.

R12. FastAPI, [Bigger Applications](https://fastapi.tiangolo.com/tutorial/bigger-applications/). Router organization.

R13. Expo, [DOM components](https://docs.expo.dev/guides/dom-components/). WebView integration limits.

R14. React Flow, [Performance](https://reactflow.dev/learn/advanced-use/performance). Graph rendering.

R15. OpenAI, [Managing billing for ChatGPT and the API platform](https://help.openai.com/en/articles/9039756-managing-billing-for-chatgpt-and-the-api-platform). Separate billing.

R16. [Syntax Hacks 2026](https://syntax-hacks-2026.devpost.com/). Event requirements and deadline checked December 25, 2026. Recheck before submission.
