"use client";

import { TryPick } from "@/components/TryPick";
import { finds } from "@/content/mongo-demo";

/** Three things on one shelf. Pick one and see that its record has its own fields. */
export function TryMongo() {
  return (
    <TryPick legend="Try it: one shelf, three kinds of things" items={finds} found={(f) => f.found}>
      {({ ask, query, record }) => (
        <>
          <table className="try-table">
            <caption className="sr-only">{ask}</caption>
            <tbody>
              {Object.entries(record)
                .filter(([field]) => field !== "kind")
                .map(([field, value]) => (
                  <tr key={field}>
                    <th scope="row">{field}</th>
                    <td>{value}</td>
                  </tr>
                ))}
            </tbody>
          </table>
          <p className="small quiet">The question in MongoDB:</p>
          <p className="small">
            <code className="try-sql">{query}</code>
          </p>
        </>
      )}
    </TryPick>
  );
}
