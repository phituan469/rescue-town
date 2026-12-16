# Rescue Town backlog

## B001 — Show the rescue outcome, then say thank you

**Status — Planned.** The implementation in this release covers code review,
Swedish, and routine card controls. The animation sequences below are a future
change.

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

List all 50 mission outcomes before implementing them. Reuse climbing, walking,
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

Verify all 50 scenes and both languages, including completion out of order,
repeated tasks, revisiting endings, interrupted animations, free play, and
all three routine modes. Check that credits and the routine celebration occur
once and that pointer input during a transition cannot change the completed
scene.
