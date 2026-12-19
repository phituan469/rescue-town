# Rescue Town changelog

## Airfield expansion

- Added Airfield to Explore town with 20 English and Swedish missions, bringing
  the catalog to 170. Rescues include a night landing, a balloon picnic, a
  helicopter landing, and a seaplane splashdown.

## 19 December 2026 — More rescues across town

- Added 50 English and Swedish missions, five in each neighborhood, for 150 total.
- Reviewed outcomes without a travel path and gave the rescue result meaningful
  movement where it fit the story. Examples include the crane lowering its last
  block, the charged bus pulling away, and the sun rising. Quiet results such as
  the group photo continue to focus on the scene.

## 17 December 2026 — Rescue outcome timing

- Set rescue outcomes and individual thank-yous to four seconds each.
- Made outcomes without a travel path easier to see with a highlight around
  the result and stronger effects for light, water, smoke, and photos.

## 16 December 2026 — Celebrations and reliability

- Extended rescue thank-yous to six seconds with two animal jumps, a bigger
  vehicle wiggle, and waves of hearts. Extended the routine finale to eight
  seconds and added falling confetti.
- Focused the home page on the checklist. Moved the map to the first tab in
  Explore town and removed the next-adventure section and both replay buttons.
- Preserved saved custom routines and made earned finales recoverable after
  reload. Passive tabs no longer republish progress, and Any-time celebrations
  keep the same identity across days and task reordering.
- Restored pointer turning, live turn progress, and partial egg cracks. Improved
  modal notices, keyboard focus, and reduced-motion feedback. An empty
  regression filter now fails the run.

## 16 December 2026 — Participation-first rescue missions

- Simplified rescue activities across the 100-mission catalog. Interchangeable
  pieces snap into open spots, bells and path markers accept any order, and
  taps on pipes, signs, shells, and bows contribute directly.
- Updated English and Swedish prompts and controls. Saved placements and
  accessory choices carry into the next scene or outcome where applicable.
  Older placements and bell saves remain playable.
- Added repository guidance for resuming work and regression coverage for
  shuffled actions, placement recovery, and distinct bell credit.
- Published on GitHub Pages in commit `f0c6862` after 26 regression groups and
  200 bilingual playthroughs passed. Live smoke tests verified ticket placement
  and out-of-order bells.

## Earlier milestones

- Expanded Rescue Town from 50 to 100 bilingual missions, with mission-specific
  animated outcomes, shared thank-yous, and resumable routine finales.
- Added Swedish narration and interface text, accessible task controls, and
  safeguards for day rollover, storage failures, and concurrent tabs.
- Set the current Morning and Bedtime defaults, including both Morning water
  tasks, and preserved custom and in-progress routines.
