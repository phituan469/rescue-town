# Rescue Town

A browser game that connects everyday routines to 50 short rescue adventures.
Hosted at https://phituan469.github.io/rescue-town/.

Slide a completed routine task to unlock its assigned mission. Say hello to
your friend, then help by dragging, washing, finding, matching, or following a
path. Finishing all the routine's tasks and rescues brings out the town parade.

## Grown-up controls

Hold the gear for about one second, or focus it and press Enter. Morning,
Bedtime, and Any-time support up to ten tasks each, including repeated tasks.
Each occurrence gets its own mission and saved progress. Missions can be
chosen before completing a task. Undo is also available in the editor.

Turn on **Play together** to open all 50 missions for free play. Free play
preserves the routine checklist. Completed rescues can be revisited from the
town map. A child's routine progress is kept separately from their missions.
Closing a mission saves its current stage and completed actions.

The EN/SV switch changes the interface, all 50 mission titles and instructions,
accessibility labels, and spoken prompts. The choice is saved on the device.
Narration uses the browser's speech service and available English or Swedish
voices. Switching languages preserves tasks, assigned missions, and progress.
Task cards use numbered headings and task icons on their slider handles.

Morning and bedtime tasks receive fresh assignments each local day, favoring
missions played less often. Any-time tasks stay until edited or cleared.
Unlocked unfinished rescues remain available when the day changes.

## Hosting and storage

The app uses plain HTML, CSS, JavaScript modules, and original SVG artwork.
GitHub Pages publishes the root of the `main` branch. Open the HTTPS site in
Safari or another current browser. Internet access is required to load the
app. Progress is saved in this browser's local storage under `rescue-town-v1`.
Clearing website data clears that saved progress. Different devices keep
their own progress.

The project does not install a service worker or an offline cache. Nunito
font files are included under the SIL Open Font License in `assets/fonts`.

## Development

Serve this folder with a static HTTP server, such as `python3 -m http.server`.
The game loads JavaScript modules and should be opened through HTTP or HTTPS.

The mission definitions are in `missions.js`. `state.js` owns routine and
mission progress. `game/engine.js` provides the touch and keyboard activities.
`game/art.js` holds the SVG illustrations, and `app.js` connects the town,
checklist, editor, and celebrations.

Development checks use Playwright. With Playwright available, run
`node tests/regression.cjs`. `PLAYWRIGHT_MODULE` and `BROWSER_EXECUTABLE` can
select an existing installation. The checks use their own local server and
temporary browser contexts. Generated screenshots and results are ignored.

The review findings and verification details are recorded in [CODE_REVIEW.md](CODE_REVIEW.md).
The proposed mission outcomes and shared thank-you sequences are planned in
[BACKLOG.md](BACKLOG.md).
