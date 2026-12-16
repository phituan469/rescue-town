# Rescue Town

A browser game that connects everyday routines to 100 short rescue adventures.
Hosted at https://phituan469.github.io/rescue-town/.

Slide a completed routine task to unlock its assigned mission. Say hello to
your friend, then help by placing objects, washing, finding, ringing bells, or
following a path. Activity prompts describe the action in English or Swedish. Finishing all the routine's tasks and rescues brings out the town parade.

## Grown-up controls

Hold the gear for about one second, or focus it and press Enter. Morning,
Bedtime, and Any-time support up to ten tasks each, including repeated tasks.
Each occurrence gets its own mission and saved progress. Missions can be
chosen before completing a task. Undo is also available in the editor.

Morning defaults to Pee, Brush teeth, Drink water, Eat, Drink water, Potty.
Bedtime defaults to Eat, Drink water, Pee, Potty, Brush teeth. Untouched old
default lists update automatically. An old default list already underway keeps
today's progress and adopts the new list on the next day. Custom lists stay saved.

Turn on **Play together** to open all 100 missions for free play. Free play
preserves the routine checklist. Completed rescues can be revisited from the
town map. A child's routine progress is kept separately from their missions.
Closing a mission saves its current activity, completed actions, and presentation
phase. Every rescue now shows a mission-specific outcome followed by a common
thank-you. Reopening an interrupted outcome or thank-you resumes that phase;
rescue credit is earned once. Continue can skip a presentation phase, and the
friend can repeat its thank-you after completion.

The EN/SV switch changes the interface, all 100 mission titles and instructions,
accessibility labels, and spoken prompts. The choice is saved on the device.
Narration uses the browser's speech service and available English or Swedish
voices. Switching languages preserves tasks, assigned missions, and progress.
Task cards use numbered headings and task icons on their slider handles.

Morning and bedtime tasks receive fresh assignments each local day, favoring
fresh available missions first, then the least recently played. Each neighborhood
has ten missions. Replays vary object positions, colors, and visual details using a
saved variation seed. The seed and partial activity progress stay stable when
reopening a run. Any-time tasks stay until edited or cleared.
Unlocked unfinished rescues remain available when the day changes.

A completed Morning, Bedtime, or Any-time routine brings together the friends
helped in that routine for a shared thank-you. An interrupted group ending can
be continued from the town or on reopening. Muted sound, English/Swedish, and
reduced-motion preferences apply to these endings.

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
test-name regular expression when investigating a specific behavior.

See [AGENTS.md](AGENTS.md) for development conventions and
[ARCHITECTURE.md](ARCHITECTURE.md) for module responsibilities. The
[backlog](BACKLOG.md), [changelog](CHANGELOG.md), and [code review](CODE_REVIEW.md)
record ongoing work, milestones, and verification.
