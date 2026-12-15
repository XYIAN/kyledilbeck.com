import { roles } from "@/content/site";

export function Experience() {
  return (
    <ol className="relative space-y-10 border-l border-line pl-6 sm:pl-8">
      {roles.map((r) => (
        <li key={`${r.company}-${r.start}`} className="relative">
          <span
            aria-hidden="true"
            className="absolute top-2 -left-[1.82rem] h-2.5 w-2.5 rounded-full bg-accent ring-4 ring-background sm:-left-[2.32rem]"
          />
          <p className="font-mono text-xs uppercase tracking-widest text-muted">
            {r.start} to {r.end}
            {r.contract ? " · Contract" : ""}
          </p>
          <h3 className="mt-1 text-lg font-semibold">
            {r.title} <span className="font-normal text-muted">· {r.company}</span>
          </h3>
          {r.pending ? (
            <p className="mt-2 text-muted" data-pending="true">
              Role details coming soon.
            </p>
          ) : (
            <>
              {r.summary ? <p className="mt-2 max-w-3xl">{r.summary}</p> : null}
              {r.bullets.length > 0 ? (
                <ul className="mt-3 max-w-3xl list-disc space-y-1.5 pl-5 text-muted marker:text-accent">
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
