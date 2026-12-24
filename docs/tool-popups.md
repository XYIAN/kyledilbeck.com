# Tool popups

Design for the "Tools I use" section, written before the code. Each tool is a button. A tap or click
opens a popup with an example, the jobs where Kyle used the tool, and a small timeline.

## What a popup shows

1. **Name and group:** "React", "Front end".
2. **Example:** one sentence about real work with the tool, then a short code sample.
3. **Where I used it:** each job with its title and dates, newest first. Each is a link that closes the
   popup and goes to that job in the Experience section.
4. **Timeline:** one bar per job, under its dates, on the same line of years for every job. The bars show how long the *job* lasted, not
   daily use of the tool, so the heading is "Jobs where I used it".
5. **Sites built with it:** this website, with a line on how it uses the tool, and the portfolio sites
   with links to the site and its public code (Kyle's idea, 2026-12-23).
6. **Example project:** a link to a public repository made to show the tool.

A part with nothing to show is left out. A tool with nothing at all stays a plain label and is not a
button. AWS and Express have no job in any published text: they get a popup with their code sample, and
repository links when Kyle has made those repositories (his answer, 2026-12-23).

## Content

The jobs stay in `src/content/site.ts`. Each gets a short `id` that never changes, because links use it
(`/#job-yamaha`). A new file, `src/content/tools.ts`, says which jobs belong to a tool:

```ts
type Tool = {
  jobs?: readonly JobId[];  // jobs in site.ts; title, company and dates come from there
  example?: { job: JobId; text: string };  // word for word from that job's text in site.ts
  here?: string;  // how this website uses it; a test ties each one to the code
  projects?: readonly ProjectName[];  // portfolio sites in site.ts
  sample?: string;  // a file in content/samples
  repos?: readonly { name: string; href: string }[];
};

const tools: Partial<Record<ToolName, Tool>> = {
  Java: {
    jobs: ["yamaha"],
    example: { job: "yamaha", text: "Built, tested and shipped more than 120 screens used by dealers worldwide, with the Java REST services behind them." },
  },
};
```

- **Nothing is invented.** A test fails if an example is not in that job's text, if a job id is unknown,
  or if a tool is not in the skills list. Dates are never typed a second time.
- **Where the jobs come from:** the released resume and this site first. Where those are silent, the Feb
  2025 resume and the WordPress site, which name the tools per job (Kyle approved this, 2026-12-23). Those
  tools have no example sentence, because the old text only lists names.
- **Code samples are generic.** They are written for this page, at most twelve short lines, labelled "Code sample",
  and never taken from a job's code. Each was run, or compiled against the real packages, before it went in. Those
  that need a cloud account, a cluster or Docker have `sampleNotRun`, and the popup marks them "For illustration".
  The "Practice" group has none: mentoring is not a code sample.
- **New wording needs Kyle's yes,** always for CPT Group.

## Behaviour

- One native `<dialog>`, opened with `showModal()`. The browser makes the page behind it inert and closes
  it on Escape. No dialog library.
- It also closes with its Close button and with a tap outside it.
- Focus starts on the Close button and returns to the tool's button. We set the return ourselves,
  because Safari does not focus a button when it is clicked.
- The popup is named by its heading. The timeline drawing is hidden from screen readers, since the list
  above it says the same in words.
- The page behind does not scroll. A long popup scrolls inside itself.
- Without JavaScript the tools look like plain labels.

## Sizes, phone first

| Width checked | Layout |
|---|---|
| 390 px (phone, the base styles) | Sheet at the bottom, full width, at most 85% of the height. Tool buttons at least 44 px high. |
| 768 px (tablet) | Centred box, up to 36rem wide |
| 1280 px (desktop) | The same box; the tool groups stay in two columns |

All sizes are tokens in `src/styles/base/_tokens.scss`, all colours come from the theme.

## Motion

- The sheet slides up on a phone; the box fades and grows slightly on wider screens. Closing is quicker.
- Pages are built ahead of time, so "Now" on the timeline is the day of the last build.
- The timeline bars draw in from the left, one after another, once.
- Only `transform` and `opacity` move (`display` and `overlay` switch at the end of closing), nothing loops, and with `prefers-reduced-motion` the popup simply
  appears, finished.

## Slices

Each is its own pull request with its tests.

1. This document.
2. Content: job ids and links, `tools.ts`, and the tests that keep it honest. Nothing visible changes.
3. The popup: buttons, dialog, example and job links. Playwright at 390, 768 and 1280 px, keyboard and
   focus, axe in both themes.
4. The timeline and the motion, with the reduced-motion test.
5. This site and the portfolio sites.
6. The code samples, for Kyle to review. AWS and Express become buttons here.
7. Repository links for Express, AWS and Terraform: `examples` in `site.ts`, also shown on `/built/`.
