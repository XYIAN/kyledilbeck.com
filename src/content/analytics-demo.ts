// "Try it" in the GA4 popup: be the visitor and see what is counted. tests/tools.test.mjs runs each line and compares
// what it sends with the rows.
import type { Outcome } from "./delivery-demo";

export const visits: readonly Outcome[] = [
  { id: "open", ask: "Open the page about Dune", found: "One visit to a page is counted.", rows: [["Google's name for it", "page_view"], ["Which page", "https://example.com/books/dune/"], ["Your name", "Not sent"]], code: 'gtag("event", "page_view", { page_location: "https://example.com/books/dune/" })' },
  { id: "search", ask: "Search for “robots”", found: "One search is counted, with the word you looked for.", rows: [["Google's name for it", "search"], ["Which word", "robots"], ["Your name", "Not sent"]], code: 'gtag("event", "search", { search_term: "robots" })' },
  { id: "share", ask: "Send the page to a friend", found: "One share is counted, and how you sent it. Not to whom.", rows: [["Google's name for it", "share"], ["How", "email"], ["Which book", "dune"], ["Your name", "Not sent"]], code: 'gtag("event", "share", { method: "email", item_id: "dune" })' },
];
