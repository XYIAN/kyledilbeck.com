// "Try it" in the popups of AI-agent workflows and Code review. Made-up examples; tests/tools.test.mjs runs the steps.
import type { Outcome } from "./delivery-demo";

/** What an agent does wrong in a web shop, and the switch that stops it. */
export type Mistake = { id: string; ask: string; what: string; stopped: string };
export const mistakes: readonly Mistake[] = [
  { id: "rules", ask: "Give the agent the shop's written rules", what: "Colors that do not match the shop", stopped: "Avoided" },
  { id: "tests", ask: "Test every change automatically", what: "A total that adds up wrong", stopped: "Caught" },
  { id: "person", ask: "Have a person read every change", what: "A button that deletes orders without asking", stopped: "Caught" },
];

/** A program that replaces a shop's list of orders, step by step. The second step is the mistake. */
export const steps: readonly Outcome[] = [
  { id: "read", ask: "Step 1: Get the new list of orders", found: "This step is fine. Nothing is changed yet.", rows: [["If it crashes after this", "The old list is there"], ["I would ask for", "Nothing"]], code: "const list = await readOrders();" },
  { id: "remove", ask: "Step 2: Delete the old list", found: "This is the risky step. If the program crashes right after it, the shop has no list of orders.", rows: [["If it crashes after this", "No list is there"], ["I would ask for", "Save first, delete last"]], code: 'await store.remove("old-orders");' },
  { id: "save", ask: "Step 3: Save the new list", found: "This step is fine, but it comes too late.", rows: [["If it crashes after this", "The new list is there"], ["I would ask for", "Move it up, before step 2"]], code: 'await store.save("new-orders", list);' },
];
