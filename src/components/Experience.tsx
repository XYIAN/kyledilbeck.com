import { roles } from "@/content/site";

export function Experience() {
  return (
    <ol className="space-y-8">
      {roles.map((r) => (
        <li key={`${r.company}-${r.start}`}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <h3 className="font-semibold">
              {r.title}, {r.company}
              {r.contract ? <span className="font-normal text-muted"> (contract)</span> : null}
            </h3>
            <p className="text-sm text-muted">
              {r.start} to {r.end}
            </p>
          </div>
          {r.pending ? (
            <p className="mt-2 text-muted" data-pending="true">
              Role details coming soon.
            </p>
          ) : r.bullets.length > 0 ? (
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {r.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          ) : null}
        </li>
      ))}
    </ol>
  );
}
