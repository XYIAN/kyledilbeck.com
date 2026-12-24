# Warp

A jump through the stars behind an open dialog, in place of a grey overlay. No dependencies and no knowledge of
this site, so the folder can be copied as it is.

```ts
import { attachWarp } from "./warp";
import "./warp.css";

const detach = attachWarp({ when: "dialog[open]" }); // any selector that matches while something is open
```

| CSS property | Meaning | Default |
|---|---|---|
| `--warp-veil` | Colour laid over the page | near-black |
| `--warp-veil-strength` | How much of it | `88%` |
| `--warp-star`, `--warp-glow` | Head and tail of a streak. Plain colours, not `color-mix()` | white, light blue |
| `--warp-layer` | `z-index`. Modal dialogs are always above it | `9998` |
| `--warp-fade` | Fade in and out | `280ms` |

While attached, `<html>` has `data-warp`. Use it to make your own overlay transparent, so the plain overlay stays for
visitors without JavaScript:

```css
[data-warp] dialog::backdrop { background: transparent; }
```

- It speeds up, slows down and **stops by itself after 2.6 seconds**, so nothing keeps moving next to text (WCAG 2.2.2).
- No frames are drawn after that, when nothing is open, or while the tab is hidden.
- With `prefers-reduced-motion` it is a still sky from the start. A site with its own motion switch passes `still: () => boolean`.
