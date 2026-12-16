# Rescue Town backlog

## B001 — Show the rescue outcome, then say thank you

**Status — Implemented.** All 100 missions have an outcome, a shared thank-you,
and saved presentation phases. Routine endings use their own rescued friends.
The design notes below record the accepted plan.

Each completed rescue would show what the child's actions accomplished in the
same scene. A shared thank-you beat would follow. Completing all the tasks and
rescues in Morning, Bedtime, or Any-time would finish with a group thank-you.

### Mission outcome, about 2–4 seconds

Keep the completed objects and the character visible. Settle the final placed
piece, then play an outcome matched to that mission.

- The kitten climbs down the assembled ladder, alternating paws at each rung,
  reaches the ground, and turns toward the child.
- The dinosaur looks at the last bandage, changes to a broad smile, then makes
  two happy little jumps and lands on its feet.
- A washed puppy shakes off a few droplets and settles into a clean, happy pose.
- A fed animal chews, rubs its tummy, and looks up contentedly.
- Reunited ducklings walk to their parent and gather close together.
- Animals cross a repaired bridge or take a turn on the repaired playground.
- A repaired bus rolls a short distance; a loaded boat sets off from its dock.
- A cleared stream starts flowing; the lighthouse casts a gentle beam; the
  repaired windmill turns.

List the outcome for every mission in the active catalog before implementing them. Reuse climbing, walking,
jumping, chewing, washing, and driving motions where they fit, while keeping
the completed scene and each mission's result recognizable. Some first-version
scenes use general-purpose props. Align those props and the character's starting
position with the story when staging its outcome.

### Shared thank-you, about 1.5–2 seconds

Every mission would use the same rhythm. The rescued friend faces the child,
gives two small waves and a friendly nod, and sends up one small heart. Show
“Thank you!” or “Tack!” with a warm, short sound. With sound enabled, say
“Thank you for helping me!” or “Tack för att du hjälpte mig!” using the selected
language. Vehicles would use two headlight blinks and a gentle toot with the
same timing and caption.

The child could tap the friend afterward to repeat the little thank-you.
Repeating it would keep the original completion and rescue count.

### Whole-routine ending, about 5–7 seconds

After every assigned rescue is complete, the friends helped in that routine
arrive together in the town square. They face the child, wave together, and
give one shared little bounce. A small burst of stars accompanies “Thank you,
little helper!” or “Tack, lilla hjälpreda!” The button then returns to the town.
Use the same sequence for Morning, Bedtime, and Any-time, with the relevant
characters from that routine. Free play would use the mission thank-you.

### State, controls, and verification

Track activity, outcome, thank-you, and ready-to-return as explicit phases.
Record the earned rescue once when the last valid action succeeds. Save which
presentation phase is pending separately, so reopening can replay that phase
without earning a second rescue. Start a whole-routine ending after the final
mission's thank-you has finished or the child has chosen to skip it.

Provide a skip/continue control during longer outcomes. Respect muted sound,
Swedish selection, reduced motion, a tab going into the background, a rotated
phone, and closing/reopening a mission. Reduced-motion mode would show the
successful scene and a brief thank-you pose.

Verify every scene in the active catalog and both languages, including completion out of order,
repeated tasks, revisiting endings, interrupted animations, free play, and
all three routine modes. Check that credits and the routine celebration occur
once and that pointer input during a transition cannot change the completed
scene.

## B002 — Expand the catalog from 50 to 100 missions

**Status — Implemented.** The catalog contains the original 50 stable mission
IDs and 50 additions, with ten missions in each neighborhood. Both languages,
new activity types, replay variations, and the expanded rotation are included.

With six completed morning missions and six completed bedtime missions per day,
100 missions provide eight full days plus four missions before a full catalog
rotation. Any-time and free play also draw on this catalog, so actual rotation
length depends on how much the child plays.

### Fifty additional mission ideas

These scenarios are implemented with introductions, playable steps, outcome
sequences, and the B001 thank-you. Shared interaction code supports the different
objects, goals, and action sequences.

| Number | Neighborhood    | Mission                    | Proposed play and outcome                                                                             |
| ------ | --------------- | -------------------------- | ----------------------------------------------------------------------------------------------------- |
| 51     | Animal friends  | Frog's pond crossing       | Place stepping stones, then guide the frog across to its friends.                                     |
| 52     | Animal friends  | Squirrel's acorn stash     | Peek into three hiding places and collect the acorns into the squirrel's nest.                        |
| 53     | Animal friends  | A nest for Robin           | Arrange twigs and soft leaves; the robin settles into the finished nest.                              |
| 54     | Animal friends  | Fox's blocked burrow       | Sweep away sand, then roll aside the stone so the fox can go home.                                    |
| 55     | Animal friends  | Otter's waterslide         | Fit the slide sections together and swipe to send the otter down with a splash.                       |
| 56     | Fire station    | A call for help            | Match a caller's picture to a place on the little map, then send the rescue engine.                   |
| 57     | Fire station    | The missing rescue boots   | Match pairs of boots and place them beside the waiting rescuers.                                      |
| 58     | Fire station    | Practice bell              | Copy a short pattern with the big bell; visual pulses accompany each sound.                           |
| 59     | Fire station    | The leaky hydrant          | Turn the pipe pieces until they connect, then watch water reach the hose.                             |
| 60     | Fire station    | Make room for rescue       | Move the toy vehicles into parking bays to clear the engine's exit.                                   |
| 61     | Builders' yard  | Lights in the tunnel       | Find and tap the dark lamps along the tunnel, then help a truck travel through.                       |
| 62     | Builders' yard  | A roof for the toy shop    | Fit differently shaped roof tiles; a brief rain shower shows the toys staying dry.                    |
| 63     | Builders' yard  | A ramp for Bunny's buggy   | Fit the ramp sections, then guide the buggy up to the entrance.                                       |
| 64     | Builders' yard  | The little cement mixer    | Add sand and water, turn the drum with a circular gesture, and pour a new path.                       |
| 65     | Builders' yard  | Paint the road             | Follow a broad dotted line with a paint roller to finish the road markings.                           |
| 66     | Care cottage    | Crocodile's toothy smile   | Brush the dirty teeth one by one; the crocodile shows its clean smile.                                |
| 67     | Care cottage    | The little hatching egg    | Place the egg in a nest, tuck in a soft cover, and tap its wiggling shell to greet a chick.           |
| 68     | Care cottage    | Bunny's little boots       | Match boots to the footprints; Bunny tries them out with a happy hop.                                 |
| 69     | Care cottage    | Koala's quiet bedtime      | Close the curtains, dim the lamp, and tuck in the koala in a short sequence.                          |
| 70     | Care cottage    | Burrs in the pony's tail   | Pick out the burrs and brush the tail smooth; the pony swishes its tail.                              |
| 71     | On the move     | Bicycle back in action     | Fit the chain onto the gears, then turn the pedals to send the bicycle along.                         |
| 72     | On the move     | Tickets, please            | Match picture tickets to the train's carriages and help the passengers board.                         |
| 73     | On the move     | A helicopter comes home    | Guide the helicopter through broad sky markers to its landing pad.                                    |
| 74     | On the move     | Charge the electric bus    | Fit the charging plug and trace the glowing energy path; the bus lights up.                           |
| 75     | On the move     | Which way to the park?     | Turn two large direction signs so the little car can find its way to the park.                        |
| 76     | Playtime park   | Paper boat adventure       | Swipe the water to push a paper boat toward its little finishing flag.                                |
| 77     | Playtime park   | Sandbox treasure           | Dig through patches of sand to find three toy treasures and put them on a tray.                       |
| 78     | Playtime park   | Puppy's bubble chase       | Make bubbles with a broad swipe, then tap them for the puppy to chase and pop.                        |
| 79     | Playtime park   | Roundabout friends         | Fit the seats, help the animals sit down, and turn the roundabout with a circular gesture.            |
| 80     | Playtime park   | Fireflies at dusk          | Find the softly blinking fireflies and guide them back toward their glowing meadow.                   |
| 81     | Little harbor   | Octopus's missing toys     | Match each toy to an outstretched arm; the octopus gives a happy many-armed wave.                     |
| 82     | Little harbor   | Lift the little drawbridge | Raise the bridge with a lever, guide a boat through, then lower the bridge again.                     |
| 83     | Little harbor   | A new home for Crab        | Compare three shell outlines and bring the matching shell to the little crab.                         |
| 84     | Little harbor   | The harbor bell            | Follow a short pictured bell pattern to welcome a boat into the harbor.                               |
| 85     | Little harbor   | Tugboat to the rescue      | Attach a tow rope, then drag steadily to free a toy boat from the sandbank.                           |
| 86     | Happy farm      | The milk delivery          | Fill three bottles to broad marked levels, then load them into the farm cart.                         |
| 87     | Happy farm      | Sheep in the right field   | Match sheep's patterned blankets to their field signs, then open the gates.                           |
| 88     | Happy farm      | Seeds to sunflowers        | Plant seeds, water them with a finger gesture, and watch the flowers grow.                            |
| 89     | Happy farm      | Eggs for the farm stall    | Match large and small eggs to the tray's outlines, then roll the cart to the stall.                   |
| 90     | Happy farm      | Bee's flower trail         | Connect a short trail of matching blossoms; the bee follows it back to the hive.                      |
| 91     | Weather helpers | A rainbow after the rain   | Move the clouds aside and fit three broad rainbow pieces into their outline.                          |
| 92     | Weather helpers | The tangled kite           | Straighten the string, attach the bows, and swipe upward to fly the kite.                             |
| 93     | Weather helpers | Winter mitten pairs        | Find matching mittens and put them on the waiting animal friends.                                     |
| 94     | Weather helpers | Rain for thirsty flowers   | Move a bucket beneath big raindrops, then pour the collected water onto the flowers.                  |
| 95     | Weather helpers | Wake up, little sun        | Pull the cloud curtain aside and replace the sun's missing rays to brighten the town.                 |
| 96     | Town square     | Ice cream for everyone     | Stack three scoops and add a topping; an animal friend receives the finished cone.                    |
| 97     | Town square     | Wrap the birthday present  | Fold the big wrapping flaps, add a ribbon, and choose a bow for the parcel.                           |
| 98     | Town square     | Set the picnic table       | Fit plates, cups, and snacks into their outlines before the friends sit down.                         |
| 99     | Town square     | The town photo             | Place illustrated animal friends into a group, then tap the illustrated camera for a smiling picture. |
| 100    | Town square     | The giant bubble party     | Trace a broad circle with the bubble wand and swipe to release a giant shimmering bubble.             |

### Rotation and replay variety

Favor unplayed missions that are available for assignment. Give the six morning
and six bedtime tasks different missions, and prefer a mix of neighborhoods and
interactions across a routine. Unplayed missions take priority over a rigid
activity mix. Unfinished unlocked missions keep their existing task association
and remain available to continue.

After the catalog has been played through, favor the least recently played
missions. Replays can vary hiding places, object positions, patterns, colors,
and small decorative details. Choose and save a variation when a mission run
starts so closing and reopening preserves its layout and solved actions.
Manual grown-up choices and revisiting a favorite ending stay available.

### Implementation notes

The first 50 IDs are retained. Each new mission has a stable ID and English
and Swedish titles, step instructions, accessibility labels, and ending text.
New missions use short sequences with generous touch targets. Bell patterns
have distinct pitches and persistent visual cues.

Shared activity controls support turning pieces, visual/musical patterns,
tracing, filling, choices, bubble play, and multi-step sequences. Separate
modules handle articulated actors, mission outcomes, visibility-aware timelines,
and personalized routine thank-yous. Tests cover all 100 missions in each
language, legacy saves, routine links, and interrupted presentations.
