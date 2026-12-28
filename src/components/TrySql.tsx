"use client";

import { TryPick } from "@/components/TryPick";
import { questions } from "@/content/sql-demo";

/** Ask a small table a question and see which rows come back. */
export function TrySql() {
  return (
    <TryPick legend="Try it: ask a table of books" items={questions} found={(q) => q.found}>
      {({ ask, sql, columns, rows }) => (
        <>
          <table className="try-table">
            <caption className="sr-only">{ask}</caption>
            <thead>
              <tr>
                {columns.map((c) => (
                  <th key={c} scope="col">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, i) => (
                    <td key={columns[i]}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="small quiet">The question in SQL:</p>
          <p className="small">
            <code className="try-sql">{sql}</code>
          </p>
        </>
      )}
    </TryPick>
  );
}
