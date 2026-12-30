"use client";

import { TrySwitches } from "@/components/TrySwitches";
import { mistakes } from "@/content/practice-demo";

/** Add the checks around an AI agent one by one, and see which of its mistakes still get through. */
export function TryAgents() {
  return (
    <TrySwitches legend="Try it: let an AI agent change a web shop" items={mistakes}>
      {(on) => {
        const left = mistakes.length - on.length;
        return (
          <>
            <p aria-live="polite" className="strong">
              {left ? `${left} of the agent's ${mistakes.length} mistakes ${left > 1 ? "reach" : "reaches"} customers.` : "None of these mistakes reaches customers."}
            </p>
            <table className="try-table">
              <caption className="sr-only">The agent&apos;s mistakes</caption>
              <tbody>
                {mistakes.map((m) => (
                  <tr key={m.id}>
                    <th scope="row">{m.what}</th>
                    <td>{on.includes(m) ? m.stopped : "Reaches customers"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="small quiet">A made-up example. No check catches everything in real work, so I use more than one.</p>
          </>
        );
      }}
    </TrySwitches>
  );
}
