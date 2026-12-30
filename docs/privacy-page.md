# The privacy page

`/privacy/` says in plain words what the site learns about a visitor. Google's Analytics terms (section 7) ask every site
that uses it for such a page (Kyle, 2026-12-29: yes, a short one).

- Linked from the cookie banner ("Privacy", beside the question), from the footer, and in the site's search.
- Each sentence is true of the code. Change the page in the same pull request as anything below.

| The page says | Because |
|---|---|
| Google Analytics counts only after Accept, and how to change that | `src/lib/analytics.ts`, `docs/counting-visits.md` |
| Its cookies stay up to two years | Google's default for `_ga` and `_ga_<id>` |
| Detailed records are gone after 14 months at the latest | The longest setting of a standard property (Google's data retention page, read 2026-12-29). The setting of this property was not looked at |
| Calendly sees an internet address on every page | `CalendlyBadge` fetches Calendly's script once a page has loaded, except for visitors who save data |
| Three things are kept in the browser | `theme`, `motion` and `count-visits` in `localStorage`. (`focus-cookie-choice` lives for one reload) |
| The web host can log visits | HostGator serves the files. Its log settings were not looked at |

A unit test fails when the code stores something under a new name, so that the page is not forgotten.
