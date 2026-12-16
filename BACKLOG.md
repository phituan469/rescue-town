# Rescue Town backlog

1. **Verify with Safari and VoiceOver on an iPhone.** Check drag targets,
   modal notices, focus, and the English and Swedish narration voices.
2. **Make release checks reproducible.** Pin Playwright and add a pre-publish
   CI run for the existing regression suite.
3. **Strengthen simultaneous storage writes.** Keep the passive refresh
   read-only and evaluate a coordinated write path for two active tabs.
4. **Simplify activity and editor rendering as it changes.** Consolidate
   duplicated layout and input rules, cache outcome elements, and reuse
   localized mission labels in the editor.

See [CODE_REVIEW.md](CODE_REVIEW.md) for the resolved review findings and
[CHANGELOG.md](CHANGELOG.md) for completed milestones.
