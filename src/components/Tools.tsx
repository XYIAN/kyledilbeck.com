import type { ToolGroup } from "@/components/Details";

/** A label that opens the popup of a tool (Details.tsx). Under a job, the popup steps on along the career line. */
export function ToolButton({ name, job }: { name: string; job?: string }) {
  return (
    <button type="button" className="chip chip-btn" aria-haspopup="dialog" data-detail={`tool:${name}`} data-job={job}>
      {name}
    </button>
  );
}

/** "Tools I use". Every tool has something to show; tests/tools.test.mjs sees to that. */
export function Tools({ groups }: { groups: readonly ToolGroup[] }) {
  return (
    <dl className="skill-grid sm:grid-cols-2">
      {groups.map(({ group, items }) => (
        <div key={group} className="stack-2">
          <dt className="strong">{group}</dt>
          <dd>
            <ul className="row row-tight">
              {items.map((tool) => (
                <li key={tool.name}>
                  <ToolButton name={tool.name} />
                </li>
              ))}
            </ul>
          </dd>
        </div>
      ))}
    </dl>
  );
}
