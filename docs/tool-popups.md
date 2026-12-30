# Tool popups

Design for the "Tools I use" section, written before the code. Each tool is a button. A tap or click
opens a popup with an example, the jobs where Kyle used the tool, and a small timeline.

## What a popup shows

1. **Name and group:** "React", "Front end".
2. **Plain words, things to try and examples:** the section below.
3. **Where I used it:** each job with its title and dates, newest first. Each is a link that closes the
   popup and goes to that job in the Experience section.
4. **Timeline:** one bar per job, under its dates, on the same line of years for every job. The bars show how long the *job* lasted, not
   daily use of the tool, so the heading is "Jobs where I used it".
5. **Sites built with it:** this website, with a line on how it uses the tool, and the portfolio sites
   with links to the site and its public code (Kyle's idea, 2026-12-23).
6. **Example project:** a link to a public repository made to show the tool.

A part with nothing to show is left out. Every tool has at least one job (since 2026-12-27).

## The new popup (issue #101)

For a visitor who has never written code. Every tool has it. From top to bottom:

1. **In plain words** (`plain`): what the tool is, then how Kyle works with it. No technical word without a plain one.
   The second part shows a developer's judgment in one to three short sentences: what the tool is good at, what to
   watch for, what he does about it. Not "I use it for small services" (Kyle, 2026-12-28: "too basic"). A tool from a
   past job is in the past tense. No resume backs these lines, so each one needs his yes.
2. **Try it** (`tryIt`, the tools in the table below). For REST APIs (`src/components/TryRest.tsx`): pick one of three questions to a small library and see
   the answer: a book, a new book saved, a book that is not there. The answers are fixed data in
   `src/content/rest-demo.ts`. Nothing is sent anywhere, and the popup says so.
3. **Examples** (`examples`): each is one plain sentence with an eye button. The code is hidden until the button is
   pressed, and opening one closes the one before.
4. **Where I used it:** each job with one thing done there (`did`). This takes the place of the single quote at the top.
5. Sites and example projects, as before.

**The job lines in `did` are short plain sentences that Kyle approved** (2026-12-27). Beside each stands the text it is
based on, word for word (`text`), and where that is from. A test looks it up in this site's text for that job, or in
`tests/resume-2025.txt`, which holds the lines used from the Feb 2025 resume. A new line there is copied from the
resume itself.

**Things to try.** All of them work inside the page and send nothing.

| Tool | What a visitor does | Data |
|---|---|---|
| REST APIs | Picks a question to a small library, sees the answer | `src/content/rest-demo.ts` |
| SQL | Picks a question about a table of six books, sees which rows come back and the line of SQL behind it | `src/content/sql-demo.ts`; a test runs each query in SQLite and compares the rows |
| React | Puts books on a reading pile of at most three, sees the count, the list and the boxes follow | `src/components/TryReact.tsx` |
| Tailwind CSS | The same card as CSS, with Tailwind's short names; the names shown are the ones at work | `src/components/TryCss.tsx` |
| PostgreSQL | The same as SQL | the same |
| MongoDB | Picks a book, a movie or a game from one list, sees that each record has its own fields | `src/content/mongo-demo.ts`; a test finds each record with the filter that is shown |
| GitHub Actions | Sends in a good change, one with a typing mistake or one that gives a wrong answer, sees which check stops it | `changes` in `src/content/delivery-demo.ts`; a test runs each line |
| Docker | Runs a program on my computer, on a server, and on a server in its box | `places`, same file |
| Terraform | Picks a change and reads what would be added, changed or deleted | `plans`, same file; the line below the rows is the one Terraform prints, compared with the rows by a test |
| Kubernetes | Stops one of three copies and sees a new one take its place; with none left the site is down | `src/lib/copies.ts` |
| GA4 | Opens a page, searches or shares, and sees what is counted | `visits` in `src/content/analytics-demo.ts`; a test runs each line against a stand-in for Google's script |
| Web performance | Turns three switches and sees how long a page takes on a slow phone connection | `src/content/speed-demo.ts`; the page is made up, the seconds are worked out from its size |
| AI-agent workflows | Turns on rules, tests and a reader, and sees which of an agent's three mistakes still reach customers | `mistakes` in `src/content/practice-demo.ts`; made up, and the popup says that no check catches everything |
| Code review | Reads a change of three steps and looks for the risky one | `steps`, same file; a test breaks off the program at each step and compares what is left |
| CSS / SCSS | Turns four switches on and off, sees a card change and the line of CSS behind each switch | `src/components/TryCss.tsx` |

A job with no text to base a sentence on shows its name and dates only.

**Controls:**
- Questions are radio buttons (`TryPick.tsx`), switches are checkboxes (`TrySwitches.tsx`). Radio buttons matter here, so the arrow keys move between them, as people who use a keyboard expect. There
  the arrows do not step to the next tool.
- A screen reader hears the answer after a pick, or a short line such as "3 books found." where the answer is a table.
  Switches say themselves that they are on or off.
- The eye button is a plain button with `aria-expanded`. Its name says which example it opens.
- What was pressed stays in view, and what it opened too where both fit (`src/lib/reveal.ts`).
- Opening a tool again starts fresh.
- The answer comes in with a short slide, once. With motion off it is simply there.

## Content

The jobs stay in `src/content/site.ts`. Each gets a short `id` that never changes, because links use it
(`/#job-yamaha`). A new file, `src/content/tools.ts`, says which jobs belong to a tool:

```ts
type Tool = {
  jobs: Partial<Record<JobId, Source>>;  // jobs in site.ts, each with where we know it from
  here?: string;  // how this website uses it; a test ties each one to the code
  projects?: readonly ProjectName[];  // portfolio sites in projects.ts
  plain: { what: string; mine: string };
  practice?: true;  // something you do, not something you use: other headings
  tryIt?: "rest" | "sql" | "css" | "tailwind" | "react" | "mongo" | "actions" | "docker" | "terraform" | "kubernetes" | "ga4" | "speed" | "agents" | "review";  // something to play with, a component
  examples?: readonly { say: string; sample: string; notRun?: true }[];  // files in content/samples
  did?: Partial<Record<JobId, { say: string; text: string; from: Source }>>;  // one thing done at that job
  repos?: readonly { name: string; href: string }[];
};

const tools: Record<ToolName, Tool> = {
  Java: {
    jobs: { yamaha: "resume", bluon: "Feb 2025 resume", dd: "Feb 2025 resume" },
    did: { yamaha: { say: "The services behind more than 120 screens for dealers worldwide.", text: "with the Java REST services behind them.", from: "resume" } },
  },
};
```

- **Nothing is invented.** A test fails if the text behind a sentence is not in that job's text, if a job id is unknown,
  or if a tool is not in the skills list. Dates are never typed a second time.
- **Every job of a tool has a source,** and a test refuses one without. The sources, strongest first:

  | Source | Means |
  |---|---|
  | `resume` | The current resume or this site says so. |
  | `Feb 2025 resume` | That resume names the tool under that job. |
  | `public code` | The public code of an XYIAN site uses it. |
  | `Kyle, 2026-12-27` | Only Kyle's own word: he went through the list job by job. |

- **The first version named too few jobs,** because it listed a job only where the resume has the tool's name.
  A short resume leaves tools out, so its silence says nothing. When a list looks short, ask Kyle.
- **The resume and the site.** The resume stays a two-page summary. The site may name more tools per job than
  the resume does, but it never contradicts it.
- **Code samples are generic.** They are written for this page, at most twelve short lines, each behind its eye button,
  and never taken from a job's code. Each was run, or compiled against the real packages, before it went in. Those
  that need a cloud account, a cluster or Docker have `notRun`, and the popup marks them "For illustration".
  The "Practice" group has none: mentoring is not a code sample. Except for Jira, its popups say "Jobs where this was part of
  my work" and "See it for yourself" (`practice`), because nobody "uses" mentoring.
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

## Previous and next

You can go from one tool to the next without closing the popup (Kyle, 2026-12-26, issue #99). A row at the
bottom of the popup holds Previous, where you are, and Next. It stays in view while the rest scrolls.
In a very low window (a phone on its side, or a page zoomed far in) it shrinks to the two buttons.
Where large text leaves a phone narrower than 15rem, it does not stay in view but stands at the end of the popup,
so the text has the room.

**The order is the order on the page.** The popup walks the list it was opened from:

| Opened from | Next is | The row says |
|---|---|---|
| A label under a job | The next label of that job. After the last one, the first label of the next job down the page. | "Yamaha Motor · 11 of 12", over a line of years with that job lit |
| "Tools I use" | The next tool of that section, through all its groups. | "Tool 3 of 46" |

"What I do" popups have no such row.

- **It stops at both ends.** The button with nowhere to go is grey and says so to a screen reader
  (`aria-disabled`). It is not `disabled`, because a button that becomes `disabled` loses the focus.
- **Three ways, one result:** the buttons, the left and right arrow keys, and a swipe. A swipe to the left is
  Next, like turning a page.
- **Holding an arrow key is one step,** and dragging a text selection is not a swipe.
- **Code samples keep their own scrolling.** Arrow keys inside one, or a swipe that starts on one, move the
  sample and not the popup. While the page is zoomed in, a finger moves the page and never steps.
- **Long names take a second line** in the buttons. Nothing is cut off.
- **Focus** stays where it was, so Next can be pressed again and again. Closing returns it to the label that
  opened the popup, however far you went.
- **Screen readers** hear the tool, the job and the position after each step, from a `role="status"` line.
- Each step starts at the top of the new tool.
- **Motion:** the new content slides in a little from the side it comes from, once. With motion off it is
  simply there.
- From a tablet up the box has one height for every tool, so the buttons do not jump about between short and long
  tools. On a phone the sheet sits at the bottom, so there they stay put anyway.

The order lives in `src/lib/walk.ts`, a few functions that know nothing about React or the page. The labels
under each job come from the same function, so the walk cannot differ from what the page shows.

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
8. Previous and next: the order and its tests, then the row, the keys, the swipe and the motion.
9. Every job of every tool, each with its source, and GitHub as a label of its own (issue #101).
10. The new popup, with REST APIs complete, for Kyle to look at.
11. Languages, with the SQL and CSS things to try.
12. Front end, with the React and Tailwind things to try, and the row at large text.
13. Back end and data, with the databases to try.
14. Cloud and delivery, with GitHub Actions, Docker, Terraform and Kubernetes to try.
15. Analytics and SEO, with GA4 and Web performance to try.
16. Practice, the last group, with AI-agent workflows and Code review to try. The old layout goes.
