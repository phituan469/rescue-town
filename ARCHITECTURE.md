# Rescue Town architecture

`index.html` loads `styles.css` and `app.js`. The app coordinates the routine
checklist, town map, grown-up editor, language and sound preferences, and game
dialogs. The site runs as static files under the GitHub Pages project path.

| Area | Source |
| --- | --- |
| Catalog | `missions.js` combines the original 50 with 120 bilingual additions in `additional-missions.js`, `expansion-missions.js`, and `airfield-missions.js`. Steps specify their activity, prop, count, and prompts, plus scene options when needed. `outcome-config.js` supplies outcomes for the original missions. |
| Language | `i18n.js` supplies shared UI and accessible labels. `mission-translations.js` supplies Swedish mission text. Additional mission steps carry both languages together. |
| Gameplay | `game/engine.js` renders stages and handles placement, washing, finding, and guiding. `game/activities.js` contains other controls and scene art. `game/collections.js` renders shared delivery destinations and collected items. |
| Presentation | `game/art.js`, `game/extra-art.js`, and `game/actors.js` supply SVG art. `game/outcomes.js` and `game/parade.js` use shared motion and hearts from `game/celebration.js` and the visibility-aware timeline in `game/timeline.js`. `game/airfield.js` shares runway scenery and defines the flight and ground outcomes. |
| Persistence | `state.js` owns tasks, mission assignment, runs, completion records, and preferences. It normalizes local storage and checks for stale snapshots. The grown-up editor still updates some task fields directly in `app.js`. |

## Mission lifecycle

A completed routine task unlocks its assigned rescue. Free play opens a
separate run using the same game controls. A run starts with a greeting and
advances through its declared steps. Each step owns a range of action IDs in
`run.solved`. The engine uses these IDs to restore partial progress and the
run's variation seed to restore the scene. It saves accepted actions
immediately. The final accepted action sets the completion credit and outcome
phase together. The outcome, thank-you, and completion phases can be resumed.
A routine finale becomes eligible once all linked rescues finish their
presentations, and the town offers it even after a reload. The app records
a pending finale when opening it. Its mode and sorted task occurrence IDs
identify the celebration, including across edits that only reorder tasks.
Previously saved date-based keys normalize to this identity.

Placement saves source-piece identity separately from the destination slot in
`run.details`. Earlier saves without assignments restore pieces to their
original slots. Shared destinations track delivered pieces and preserve their
delivery order for stacked scenes. The two bell missions store distinct bell
IDs. Their older two-round pattern saves retain up to two actions toward the
three-bell activity, while completed runs retain their credit and phase. Guide
stops and trace markers accept individual visits in any order. Saved details
also capture partial pours and turns where the gesture needs several actions.

Keep stable action IDs when editing steps. If an existing step's action count
or meaning changes, migrate affected saves in `state.js` and exercise recovery
through the app in `tests/regression.cjs`.


## Release and persistence boundaries

GitHub Pages publishes the root of `main`. The Playwright suite runs locally
against a temporary static server. See [README.md](README.md) for setup and
[CODE_REVIEW.md](CODE_REVIEW.md) for open findings.

A storage write compares its original snapshot to the current local storage
value before writing the updated state. These are separate operations.
On a storage event the app reloads state and closes stale dialogs. A tab
receiving a storage event normalizes its in-memory state without writing it
back. Completed runs retain the recorded order of their accepted actions.
