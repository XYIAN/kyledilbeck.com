# Cards that play a short clip

Kyle, 2026-12-29: a "short example or trailer video" as "part of the featured cards". Issue #116.

A project in `src/content/projects.ts` may have a `clip`: the name of three files in `public/clips/`.

| File | What |
|---|---|
| `<name>.webp` | The still, the first picture of the clip. Shown first, and always there underneath |
| `<name>.mp4` | H.264, for every browser, Safari included. Index at the front, so it starts before it is all there |
| `<name>.webm` | VP9, for browsers without H.264 |

## Rules

- **Muted, looping, no sound track.** 10 to 15 seconds, 960 x 540.
- **At most 1,000,000 bytes for a clip and 40,000 for a still.** 15 seconds in that size need about 0.5 Mbit/s, a third of
  Lighthouse's slow phone connection (1.6 Mbit/s), so a clip plays without waiting. A test checks it.
- **It loads only when the card is near the screen,** after the page itself. The page does not wait for it.
- **Motion off means still** (the system's setting or the button in the footer): nothing loads, the still stays. The same for
  visitors who save data. "Play" starts the clip for those who want it.
- **A running clip can be paused,** and it pauses by itself off the screen.
- **The button is an icon** (Kyle, 2026-12-30) on a solid background, 44 x 44 pixels. Its name for a screen reader is
  "Pause the clip of Gatewright". The word "Pause" or "Play" shows beside it when a mouse points at it or the keyboard
  reaches it, and Escape puts it away. A touch screen shows the icon only.
- **No JavaScript, a refused start or a missing file:** the still stays.

## A build without an address

`href` may be missing. The card then says "Private build, shown on request". With a `page` it leads to the project's own page
on this site ([project-pages.md](project-pages.md)). Without one it has no link, and only its dialog opens ([card-dialog.md](card-dialog.md)). Such a project cannot be named in a tool popup, which offers links. Everything on a card is public, also when the
code is not: this repository can be read by anyone, so a clip is published as soon as it is pushed.

Code: `src/components/Clip.tsx`, `src/lib/motion.ts`. Tests: `tests/clips.test.mjs`, `e2e/site/clips.spec.ts`.
