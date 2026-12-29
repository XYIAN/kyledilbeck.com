"use client";

import { TrySwitches } from "@/components/TrySwitches";
import { parts, seconds, size, TEXT_KB } from "@/content/speed-demo";

/** Repair a slow page, switch by switch, and see how long it takes to arrive. */
export function TrySpeed() {
  return (
    <TrySwitches legend="Try it: make a slow page fast" items={parts}>
      {(on) => (
        <>
          <p aria-live="polite" className="strong">
            Everything has arrived after about {Math.round(seconds(on))} seconds.
          </p>
          <table className="try-table">
            <caption className="sr-only">What the page has to fetch</caption>
            <tbody>
              {parts.map((part) => (
                <tr key={part.id}>
                  <th scope="row">{part.name}</th>
                  <td>{size(part, on) ? `${size(part, on)} KB` : "Not yet"}</td>
                </tr>
              ))}
              <tr>
                <th scope="row">Text</th>
                <td>{TEXT_KB} KB</td>
              </tr>
            </tbody>
          </table>
          <p className="small quiet">A made-up page on a slow phone connection, and only the download is counted. KB (kilobytes) says how much has to be downloaded.</p>
        </>
      )}
    </TrySwitches>
  );
}
