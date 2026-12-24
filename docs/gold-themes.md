# Gold themes: design note

Status: **proposal** for issue #25, built in the same pull request so it can be tried. Kyle decides.

**What.** A dark and a light theme in gold, beside the blue ones. Each is one palette file; no component knows about them.

**The control.** The sun and moon button in the top bar stays as it is: it changes dark and light, within the colour the
visitor has. A second, small button in the footer changes the colour: "Switch to gold", then "Switch to blue".

| Option | For | Against |
|---|---|---|
| **Button in the footer (chosen)** | Top bar unchanged on a phone; one tap; no menu to build | Fewer visitors will find it |
| Menu behind the top bar button | All four themes in one place | Dark and light, the common choice, takes two taps |
| Second button in the top bar | Easy to find | Crowds the first row at 320 px |

**Rules**

- Blue stays the default. A visitor who picks nothing sees no difference.
- Before a choice the site follows the system's dark or light setting. Picking a colour keeps the current one and is
  remembered, like the sun and moon button.
- Calendly's badge, popup and scheduler take the gold colours too, as they do with blue.
- A third colour would need a menu instead of this button.
