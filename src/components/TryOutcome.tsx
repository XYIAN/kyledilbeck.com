"use client";

import { TryPick } from "@/components/TryPick";
import { visits } from "@/content/analytics-demo";
import { changes, type Outcome, places, plans } from "@/content/delivery-demo";

/** Pick something, and read in a small table what happens. `code` says what the line below the table is. */
function TryOutcome({ legend, items, code }: { legend: string; items: readonly Outcome[]; code: string }) {
  return (
    <TryPick legend={legend} items={items} found={(o) => o.found}>
      {(o) => (
        <>
          <table className="try-table">
            <caption className="sr-only">{o.ask}</caption>
            <tbody>
              {o.rows.map(([what, state]) => (
                <tr key={what}>
                  <th scope="row">{what}</th>
                  <td>{state}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="small quiet">{code}</p>
          <p className="small">
            <code className="try-sql">{o.code}</code>
          </p>
        </>
      )}
    </TryPick>
  );
}

export const TryActions = () => <TryOutcome legend="Try it: send in a change" items={changes} code="The line that was sent in:" />;
export const TryDocker = () => <TryOutcome legend="Try it: run a program somewhere else" items={places} code="The line that starts it:" />;
export const TryAnalytics = () => <TryOutcome legend="Try it: be the visitor" items={visits} code="The line that counts it:" />;
export const TryTerraform = () => <TryOutcome legend="Try it: ask for a change, read the plan" items={plans} code="The line that sums up the plan, before anything happens:" />;
