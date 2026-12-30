"use client";

import { TryPick } from "@/components/TryPick";
import { requests } from "@/content/rest-demo";

/** Ask a small library something and see the answer. Everything is in rest-demo.ts; nothing leaves the page. */
export function TryRest() {
  return (
    <TryPick legend="Try it: ask a small library" items={requests}>
      {({ request, status, says, book, means }) => (
        <>
          <p className="small quiet">
            What the computer sends: <code className="try-line">{request}</code>
          </p>
          <p className="try-says">
            <span className="try-status">{status}</span> <span className="strong">{says}</span>
          </p>
          {book ? (
            <p>
              {book.title} <span className="quiet">by {book.author}, {book.year}</span>
            </p>
          ) : null}
          <p className="small quiet">{means}</p>
        </>
      )}
    </TryPick>
  );
}
