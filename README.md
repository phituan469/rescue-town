# Rescue Town

A browser game that connects everyday routines to 170 short rescue adventures.
Hosted at https://phituan469.github.io/rescue-town/.

Slide a completed routine task to unlock its assigned mission. Say hello to
your friend, then help by placing objects, washing, finding, ringing bells, or
following a path. Finish the routine’s tasks and rescue presentations to earn
the town parade.

## Grown-up controls

Hold the gear for about one second, or focus it and press Enter. Morning,
Bedtime, and Any-time support up to ten tasks each, including repeated tasks.
Each task occurrence has its own rescue run. Missions can be chosen before
completing a task. Undo is also available in the editor.

Morning defaults to Pee, Brush teeth, Drink water, Eat, Drink water, Potty.
Bedtime defaults to Eat, Drink water, Pee, Potty, Brush teeth. These defaults
apply to new installations. Existing saved routine lists are preserved.

The home page shows the routine checklist. Open **Explore town** to see the
neighborhood map, then select a map pin or **All places** to browse missions.

Turn on **Play together** to open all 170 missions for free play. The town shows
an unfinished routine rescue first, when one is available for that mission.
Otherwise the toggle allows a separate practice run. Practice contributes to
the town score without completing a checklist task. With Play together off,
a completed tile opens its ending.

Closing a mission saves its current activity, completed actions, and
presentation phase. Finishing the last activity earns the rescue credit and
starts a four-second mission outcome followed by a four-second thank-you.
Outcomes that stay in place highlight the result, such as a lighthouse beam
sweeping into view or a camera flash. Animals
jump twice and vehicles rock while hearts spread from the center. Reopening
an interrupted outcome or thank-you resumes that phase. Continue can skip a
presentation phase. Finished routine tasks show their checkmark.

The EN/SV switch changes the interface, all 170 mission titles and instructions,
accessibility labels, and spoken prompts. The choice is saved on the device.
Narration uses the browser's speech service and available English or Swedish
voices. Switching languages preserves tasks, assigned missions, and progress.
Task cards use numbered headings and task icons on their slider handles.

Morning and bedtime tasks receive fresh assignments each local day. Rotation
favors available missions with the fewest completed plays and uses the oldest
last play to break a tie. Airfield has twenty missions. The other ten neighborhoods have fifteen each. Replays vary
object positions, colors, and visual details using a saved variation seed. The seed and partial activity progress stay stable when
reopening a run. Any-time tasks stay until edited or cleared.
Unlocked unfinished rescues remain available when the day changes.

A completed Morning, Bedtime, or Any-time routine brings together the friends
helped in that routine for an eight-second finale with falling confetti,
bursts of hearts, and a starburst. The earned finale is available in town
after reopening the app, including if it had yet to open. These endings respect
sound, language, and reduced-motion preferences.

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

Run `npm install --no-save --no-package-lock playwright` and
`npx playwright install chromium` if the browser test tools are unavailable.
Then run `node tests/regression.cjs`. Set `PLAYWRIGHT_MODULE` and
`BROWSER_EXECUTABLE` to use an existing installation. The suite starts a local
server, opens temporary browser contexts, and writes results and screenshots
under the ignored `test-results` directory. Use `REGRESSION_FILTER` with a
test-name regular expression when investigating a specific behavior. A filter
that matches zero checks fails with an explanatory message.

See [AGENTS.md](AGENTS.md) for development conventions and
[ARCHITECTURE.md](ARCHITECTURE.md) for module responsibilities. The
[backlog](BACKLOG.md), [changelog](CHANGELOG.md), and [code review](CODE_REVIEW.md)
record ongoing work, milestones, and verification. The code review includes
known exceptions to saved progress, input, and accessibility behavior.
