# Rescue Town development

Rescue Town is a browser game for preschoolers. Real-world routine tasks unlock
short missions where the child helps a character and sees the result.

## Product rules

- Require participation. Treat a tap, drag, swipe, or other deliberate action as
  help. Keep independent actions available in any order and count each once.
- Let an interchangeable piece snap into any open destination within its
  activity. Keep only prerequisites that make sense in the story.
- Use generous touch targets and positive feedback. Preserve mouse, touch, and
  keyboard controls, accessible names and focus, and reduced-motion behavior.
- Maintain English and Swedish text for every mission step, narration, and
  control. Reuse the existing characters, SVG artwork, stories, and rewards.

## Technical rules

- Keep the static HTML, CSS, and JavaScript module architecture. The app has no
  build step. Prefer existing shared activity, state, and presentation code.
- Keep task occurrence IDs, mission IDs, and the `rescue-town-v1` storage key
  stable. Preserve prior saves, partial missions, presentation phases, routine
  links, replay variants, and once-only completion for each run.
- Review [ARCHITECTURE.md](ARCHITECTURE.md) for relevant module boundaries and
  [CODE_REVIEW.md](CODE_REVIEW.md) for active technical risks and verification.

## Development

- Start with Git status and recent commits. Read the documentation and files
  relevant to the task. Preserve existing working changes.
- Serve locally with `python3 -m http.server`. Run `node tests/regression.cjs`
  with Playwright and Chromium available. See [README.md](README.md) for
  installation and overrides.
- Before finishing, review the diff, run relevant tests, and report actual
  results and any gaps. Gameplay milestones should complete the full catalog
  in both languages. Update relevant documentation, [BACKLOG.md](BACKLOG.md),
  and [CHANGELOG.md](CHANGELOG.md) as appropriate.
- Keep a short temporary in-repository progress note for work spanning sessions.
  Remove it when the milestone is complete.
- After making code changes, verify them, commit the related work, and push
  to GitHub. This is the owner’s standing instruction for Rescue Town.
  GitHub Pages publishes from `main`. Confirm publication for live-site changes.
