# The privacy page

`/privacy/` says in plain words what the site learns about a visitor. Google's Analytics terms (section 7) ask every site
that uses it for such a page (Kyle, 2026-12-29: yes, a short one).

- Linked from the cookie banner ("Privacy", after its text), from the footer, and in the site's search.
- Each sentence is true of the code. Change the page in the same pull request as anything below.

| The page says | Because |
|---|---|
| Google Analytics counts only after Accept, and how to change that | `src/lib/analytics.ts`, `docs/counting-visits.md` |
| Its cookies stay up to two years after the last visit | Google's default for `_ga` and `_ga_<id>`, renewed on each visit |
| Google deletes detailed records on a schedule | Google's data retention page (read 2026-12-29). No number of months: the setting of this property was not looked at, and a new visit can restart the clock |
| The page you came from, links you click | Google sends them with "enhanced measurement". Which parts are on in this property was not looked at, so the page says "can" |
| Calendly sees an internet address on every page | `CalendlyBadge` fetches Calendly's script once a page has loaded, except for visitors who save data. `CalendlyInline` shows the calendar on the Booking page without a press |
| What can be asked for and deleted: emails and bookings | Google's records hang on a random number, not on a name, so nobody's can be looked up |
| A project that can be tried comes from its own address, after a press | `src/components/LiveProject.tsx`, [live-projects.md](live-projects.md). Netlify hosts the apps |
| Three things are kept in the browser | `theme`, `motion` and `count-visits` in `localStorage`. (`focus-cookie-choice` lives for one reload) |
| The web host can log visits | HostGator serves the files. Its log settings were not looked at |

A unit test keeps a list of the files that may store or send something, and fails when another one does, so that the page
is not forgotten.
