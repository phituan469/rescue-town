# Rescue Town code review — 16 December 2026

The initial review below covers the published first version at `d92756c` and
its first update. It includes all application modules, the original 50 mission definitions,
SVG interactions, saved-state handling, routine editing, language and speech,
keyboard/touch input, responsive styles, and the GitHub Pages entry points.

The initial game had a compact, buildless structure with a useful separation
between routine state and game input. The principal risks were at lifecycle
boundaries: history cleanup, midnight, interrupted saves, another tab updating
progress, and a second pointer joining a gesture.

| Priority | Finding in the first version                                                                                                                                                                                                                                    | Resolution in this update                                                                                                                                                                                   |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1       | History cleanup could remove a completed run still attached to an Any-time task. The task's completed button then had nothing to open. Older completed missions also became locked when their last detailed run was removed.                                    | Preserve runs referenced by current tasks. Allow a historical completed mission to open its ending from the permanent completion record.                                                                    |
| P1       | A storage event displayed a warning while allowing the stale tab to keep writing its old copy, overwriting the other tab's progress.                                                                                                                            | Apply incoming state, cancel stale game callbacks, close stale dialogs, and refresh the interface. Check the stored snapshot immediately before writing so an unseen save wins over a stale local mutation. |
| P2       | Completing a task after local midnight could mark yesterday's task before the date refresh. An editor opened before midnight could mutate stale task arrays afterward.                                                                                          | Refresh the date before completion and editor mutations, reject stale task IDs, refresh visible idle sessions, and retain unfinished rescues.                                                               |
| P2       | Duplicate or out-of-range solved indices, duplicate task IDs, unsafe IDs, non-boolean completion flags, and invalid counters could survive loading. An interruption between the final-action save and the completion save could leave a solved game unfinished. | Normalize the stored schema, bound and deduplicate progress, repair task/run relationships, recover fully solved legacy runs, and save the final action with completion in one write.                       |
| P2       | A tap near the far end of a native range control could finish a real-world task immediately. The visible knob and native thumb used different sizes.                                                                                                            | Require pointer gestures to start at the handle, finish on release, reset canceled gestures, preserve keyboard completion, and share thumb dimensions and progress positioning.                             |
| P2       | Drag records stored a pointer ID but movement and release did not check it. A second finger could move or end another finger's gesture.                                                                                                                         | Match movement, release, and cancellation to the initiating pointer, including wash and guide activities.                                                                                                   |
| P2       | Guide missions declared four actions while their route required five. Their checkpoint touch areas were only a few pixels across at phone size.                                                                                                                 | Declare five actions in mission data, reuse the common progress/completion path, and enlarge invisible checkpoint and vehicle touch areas.                                                                  |
| P2       | Replacing the mission screen lost keyboard focus. Cleared patches could remain keyboard stops. Several close buttons lacked accessible names.                                                                                                                   | Focus the next meaningful control, remove solved patches from the tab order, and translate explicit accessible names for dialog and game controls.                                                          |
| P3       | Responsive slider styles repeatedly overrode earlier sizes. The local character-name table duplicated information needed for translation. Parent-dialog closing rendered the home screen twice.                                                                 | Consolidate the slider rules, use the language catalog for character names, and keep rendering in the dialog's close handler. Remove the unused routine-label variable.                                     |

Saved progress retains the `rescue-town-v1` storage key and stable task and
mission IDs. Language is an additional preference. English remains the default
for existing saves without that preference. Morning/Bedtime refresh each local
day, while Any-time and unfinished unlocked rescues retain their established
behavior. Temporary storage failures keep the current session usable and show
the existing warning that progress could not be saved.

## Code quality and security

The game uses a fixed catalog of mission IDs and props. User-facing labels are
escaped before insertion into markup, and loaded task/run IDs are restricted to
the generated identifier format. Saved data is normalized to known fields.
State changes stay in the existing state module, and both languages share the
same mission logic and artwork. The language catalog keeps English and Swedish
entries together, and the Swedish mission table is checked against all 50 IDs.

The snapshot guard protects against an unseen update immediately before a save.
Browser local storage remains a per-device mechanism. This project does not
provide cross-device accounts or synchronization.

## Initial verification

The original regression suite covered all 50 missions in English and Swedish, task/mission
identity, out-of-order completion, repeated tasks and ten-item limits, saved
progress, editor changes, all routine modes, celebration timing, touch sliding,
dragging, cancellation, two-finger input, keyboard focus, daily rollover, history
cleanup, malformed saves, storage failures, and multiple tabs. Phone layouts at
320/390 pixels, a tablet layout, and a desktop layout are inspected. Results and
screenshots are generated under the ignored `test-results` folder.

The full Chromium regression run passed all 14 groups, including playthroughs
of all 50 missions in each language. Final focused checks cover the Swedish
whole-routine celebration, corrupt identifier recovery, and minimum phone
checkpoint touch areas. The published app is checked after deployment.

## Presentation follow-up

The original shared ending has been extended with mission outcomes, articulated
characters, common thank-yous, and personalized routine finales. The milestone is
recorded in [CHANGELOG.md](CHANGELOG.md).
Shared motion and scene helpers support the mission-specific props and goals.

Browser tests verify the selected speech language and prompt text. Audible
voice quality and physical iPhone/Safari/VoiceOver behavior require checks on
the user's device.

## Implemented expansion and presentation follow-up

The expansion added 100 stable mission IDs with ten missions per neighborhood.
At that milestone the added controls supported multi-step activities, turning,
tracing, filling, matching, and musical patterns. All steps have English
and Swedish prompts. Each mission has an explicit outcome configuration.

Earned completion and presentation progress are separate. New saves retain
activity, outcome, thank-you, or complete phases, partial control details, and
an immutable replay-variation seed. Existing completed saves migrate to a
finished presentation. Interrupted presentations resume without another rescue
credit. The routine finale uses the friends rescued in that routine and can
resume after closing or reopening the page. Timelines pause while hidden and
use short final poses for reduced motion.

Rotation favors available unplayed missions, then the least recently played,
with activity/area variety among equally eligible choices. Existing task IDs,
mission assignments, language choices, and completion history are retained.

### Expansion verification

All 21 regression groups passed: the full 19-group suite and two additional
focused groups for background filling and Bedtime/Any-time finales. This includes
200 complete mission playthroughs, one in each language for all 100 missions,
plus legacy-save migration, all routine modes, out-of-order completion, repeated
tasks, ten-item limits, once-only rescue credit, interrupted presentations,
replay layouts, partial controls, visibility pauses, reduced motion, and rotation
through all 100 fresh missions. Targeted visual checks cover the descending cat,
jumping bandaged dinosaur, hatching chick, growing flowers, octopus thank-you,
and personalized group finale at phone size.

## Participation-first gameplay audit

Reviewed all 100 missions and their 154 current activity steps.

| Mechanics | Result |
| --- | --- |
| Placement, connection, assembly, sorting, and delivery | Tickets, passengers, keys, boots, parcels, crates, eggs, and other pieces use open, interchangeable spots within their activity. Empty destinations have neutral cues. A drop onto an occupied spot or outside the activity keeps prior progress. Shared deliveries and stack layers accept objects in any order. |
| Bells, pipes, signs, and accessory choices | Each bell counts once and can be played repeatedly. A single tap settles each pipe or sign. Any offered shell or bow advances the story and its color carries into the outcome. |
| Guiding, tracing, cleaning, and finding | Guide stops and trace markers accept either direction and individual taps. Broad swipe detection covers the points passed during a gesture. Cleaning, searching, and deliveries can proceed in any order. |
| Story progression | Ticketing precedes boarding, found goods can be delivered, and the raised drawbridge lets the boat pass before it can be lowered. Gesture-based actions still require participation, and a stage completes after all of its distinct actions are credited. |

Reload coverage checks actual occupied slots, backward traces, and partial bell
progress. Older slot saves restore their original placements. The train,
roundabout, and photo use the child's passenger arrangement for their
presentations. Existing outcomes, thank-yous, routine rewards, and replay
continue to use the same lifecycle.

The final Chromium regression run passed all 26 groups, including 100 English
and 100 Swedish playthroughs. The remaining device check is Safari and VoiceOver
on an iPhone, including the available narration voices.
