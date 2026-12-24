import { PageSpeed } from "@/components/PageSpeed";
import github from "@/content/github.json";
import { activeDays, calendarPaths } from "@/lib/calendar";

const day = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { dateStyle: "medium", timeZone: "UTC" });

/** Public facts with a link to their source. The figures come from scripts/github-facts.mjs. */
export function Proof() {
  const active = activeDays(github.levels);
  const { width, height, paths } = calendarPaths(github.firstDay, github.levels);
  return (
    <div className="stack-4">
      <div className="card stack-4 reveal">
        <p className="heading">
          Active on {active} of the last {github.levels.length} days
        </p>
        <svg className="calendar" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Calendar of GitHub activity, ${day(github.firstDay)} to ${day(github.takenOn)}`}>
          {paths.map((d, level) => (
            <path key={level} className={`level-${level}`} d={d} />
          ))}
        </svg>
        <p className="small quiet">
          <a href="https://github.com/XYIAN">The same calendar on GitHub</a>, as of {day(github.takenOn)}.
        </p>
      </div>
      <ul className="card-grid sm:grid-cols-2">
        {github.repos.map((r) => (
          <li key={r.href} className="card card-lift reveal stack-2">
            <h3 className="strong">
              <a href={r.href}>{r.name}</a>
            </h3>
            <p className="small quiet">
              {`${r.language}, ${r.commits} commits`}
            </p>
            <p className="small">
              <a href={r.ci.href}>Checks passed on {day(r.ci.passedOn)}</a>
            </p>
          </li>
        ))}
        <li>
          <PageSpeed />
        </li>
      </ul>
    </div>
  );
}
