# Rescue Town code review

Reviewed release `f0c6862` on 16 December 2026. The review covered the app,
all 100 missions, interaction and accessibility, persistence, animation,
localization, the regression runner, and GitHub Pages.

## Eleven resolved findings

| Priority | Finding | Resolution and verification |
| --- | --- | --- |
| P2 | Default migration replaced custom routines that matched an old preset. | Defaults apply only to new installations. Existing saves contain no reliable provenance for distinguishing a custom list from an old preset, so startup and rollover preserve the saved task types. Tests cover exact old sequences, manual assignments on reload, and partial legacy rescues across rollover. |
| P2 | A passive tab could interrupt an active player's outcome. | Storage-event refreshes are read-only and completed actions retain their recorded order. A second-tab test rings bells in shuffled order and verifies the writer stays in its outcome. |
| P2 | Reloading after the final thank-you could hide a newly earned finale. | The town exposes the finale action whenever the current routine is eligible. A reload test starts and completes the earned finale from town. |
| P2 | Mouse clicks could disappear in the turn control. | Pointer release distinguishes taps, drags, and cancellation on the same capture surface. The regression exercises mouse, touch, and Enter. |
| P3 | The turn ring only reflected progress when the stage was painted and assumed four actions. | The ring uses the stage's actual action count and updates at each credit. The test verifies four-action and two-action stages and restoration after reload. |
| P3 | Any-time finales could replay after day rollover or reordering. | Finale identity uses the mode and stable sorted task IDs. Existing date-based completion and pending keys are converted. The regression reorders completed tasks across rollover and verifies the old key stays credited. |
| P3 | A partly hatched egg lost its visible cracks on reload. | Live taps and recovery use the same crack artwork. The regression restores both cracks and the action count after two taps. |
| P3 | Locked-mission messages were placed behind the modal, and the replay label obscured the prompt. | The modal contains its own status region. The written prompt is separate from the replay button and labels its description. The test checks both relationships. |
| P3 | Switching language dropped focus, and a resumed activity could focus a popped bubble. | The app restores focus to the language or routine control after rerendering. Consumed bubbles are excluded from keyboard navigation, and popping a focused bubble moves focus forward. The browser test uses the active element to verify both. |
| P3 | Explicit smooth scrolling ignored reduced motion, and feed hearts stayed visible when animation was disabled. | Navigation requests instant scrolling under reduced motion, and transient hearts have a timed removal. The test checks both while reduced motion is active. |
| P3 | An unmatched regression filter returned success with no checks. | The runner reports a failure and exits with status 1 if an explicit filter matches no checks. |

The cleanup also removed the confirmed unused imports, retired copy keys, and
orphaned presentation CSS. The longer thank-yous and finale have focused
coverage for motion, hearts, confetti, duration, and saved-phase recovery.
The checklist and Explore town navigation have separate browser checks.

## Remaining maintenance

- Keep simplifying shared activity definitions and the outcome renderer.
  Render and input handlers use parallel conditionals, and some layout
  capacity is declared separately from the mission count. Cache the selected
  outcome's DOM references outside animation frames.
- The snapshot guard compares and writes local storage in separate operations.
  Passive tabs are read-only, but concurrent user mutations can still race.
  Turn gestures now save partial changes on release or interruption and save
  earned actions immediately. Fill still writes at intervals while held.
- Reuse localized mission labels between editor rows. At the ten-task limit,
  redrawing the editor produces 1,700 mission options.
- Pin the browser test dependency and add a pre-publication CI check.
- Verify a physical iPhone with Safari and VoiceOver, including the English and
  Swedish narration voices.

## Release verification

Chromium passed all 32 regression groups, including all 100 English and all
100 Swedish mission playthroughs. The intentionally unmatched regression
filter exited with status 1.

## 150-mission expansion verification

The 32 Chromium regression groups reported PASS, including all 150 missions
in each language. Three revised additions were replayed in English and
Swedish after their final art or copy changes. The outcome checks verify
crane hoisting, meaningful travel after several rescues, reduced motion,
and the four-second timing.

The outcome review kept still results such as the group photo and repaired
roof focused on their reveal. New movement follows the story: the cleaned
fire engine rolls, the cleaned harbor boat sails, the charged bus leaves,
the groomed pony walks, the crane lowers a block, the blanket rises with
breathing, and the sun rises.
