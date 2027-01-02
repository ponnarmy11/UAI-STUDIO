# Local Storyboard Planner

## Included

The UAI browser shell includes a single local storyboard with:

- Editable storyboard title and output aspect ratio (9:16, 16:9, or 1:1).
- Shot cards with a title, scene prompt, duration (1–60 seconds), and camera framing.
- Shot ordering controls and deletion confirmation.
- Automatic shot count and total duration.
- JSON export with a versioned schema and timestamp.

## Storage and safety

- Storyboard data is stored in this browser's localStorage under `uai-studio.storyboard.v1`.
- Data does not sync between devices or browsers and may be cleared by browser/site-data cleanup.
- No private media is uploaded.
- No provider is called and no paid or GPU job is submitted.
- JSON export is a local file download only.

## Not implemented

- Multiple storyboards or project-scoped association.
- OpenDirector canvas/project synchronization.
- Image references, generated clips, audio, or timeline editing.
- AI prompt generation or direct model execution.

## Manual smoke test

1. Open **Storyboard**.
2. Enter a title and choose an aspect ratio.
3. Add two shots with different durations and camera types.
4. Confirm shot count and total duration update.
5. Move a shot up/down and confirm the sequence changes.
6. Reload the page and confirm the board persists.
7. Export JSON and inspect the schema, shot order, and total duration.
8. Delete a shot and confirm the total updates.

Browser build, interaction, and Android testing remain pending until a local runtime is available.
