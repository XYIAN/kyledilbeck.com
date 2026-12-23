import { roles } from "@/content/site";

export function Experience() {
  return (
    <ol className="timeline">
      {roles.map((r) => (
        <li key={r.id} id={`job-${r.id}`} tabIndex={-1} className="measure stack-2 reveal">
          <span aria-hidden="true" className="timeline-dot" />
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
        </li>
      ))}
    </ol>
  );
}
