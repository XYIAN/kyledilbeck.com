import { ToolButton } from "@/components/Tools";
import { type JobId, roles, skills } from "@/content/site";
import { tools } from "@/content/tools";

/** The same checked list as the tool popups, read the other way round. Ways of working are left out. */
const stack = (job: JobId) => skills.filter((s) => s.group !== "Practice").flatMap((s) => s.items.filter((t) => tools[t]?.jobs.includes(job)));

export function Experience() {
  return (
    <ol className="timeline">
      {roles.map((r) => (
        <li key={r.id} id={`job-${r.id}`} tabIndex={-1} className="job">
          <span aria-hidden="true" className="timeline-dot" />
          <div className="stack-2 job-text reveal">
            <p className="eyebrow eyebrow-quiet">
              {r.start} to {r.end}
              {r.contract ? " · Contract" : ""}
            </p>
            <h3 className="title">
              {r.title} <span className="quiet timeline-company">· {r.company}</span>
            </h3>
            {r.pending ? (
              <p className="quiet" data-pending="true">
                Role details coming soon.
              </p>
            ) : (
              <>
                {r.summary ? <p>{r.summary}</p> : null}
                {r.bullets.length > 0 ? (
                  <ul className="bullets">
                    {r.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                ) : null}
              </>
            )}
          </div>
          {r.figure ? (
            <p className="job-figure">
              <span className="job-number">{r.figure.value}</span> <span className="small quiet">{r.figure.label}</span>
            </p>
          ) : null}
          <ul aria-label={`Tools used at ${r.company}`} className="job-stack">
            {stack(r.id).map((t) => (
              <li key={t}>
                <ToolButton name={t} />
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}
