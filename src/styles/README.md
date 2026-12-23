# Styles

Follows xy-standards `user-interface/theming-and-styling.md`: **base owns size, the theme owns colour,
components own layout.**

| Where | Owns | Change it to |
|---|---|---|
| `base/_tokens.scss` | Every size: type scale, spacing, radii, control sizes, page width | Make the whole site roomier, rounder or larger |
| `base/_elements.scss`, `base/_components.scss` | Look of elements and shared classes (`.btn`, `.card`, `.chip`, ...), built only from tokens | Change a component everywhere |
| `themes/_palettes.scss` | The palettes: the **only** file with raw colours | Adjust or add a theme |
| `themes/_derive.scss` | Turns a palette into the colour tokens | Add a new colour token for all themes at once |
| TSX files | Layout only (grid, flex, placement) | Move things around |

## Add a theme

1. Add an entry to `$palettes` in `themes/_palettes.scss`. Its key is the theme id and never changes once shipped.
2. Run `npm run build && npm test`. `tests/theme.test.mjs` checks contrast for every theme.
3. Turn it on with `<html data-theme="your-id">`. A switcher only has to set that attribute.

With no `data-theme`, visitors get `studio-gold`, or `studio-gold-light` if their system asks for light.

`tests/theme.test.mjs` fails on a colour written anywhere but `_palettes.scss`, on inline styles, and on a
theme that misses a token or a contrast ratio.
