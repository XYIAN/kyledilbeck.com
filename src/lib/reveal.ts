/** Scrolls what appeared into view, then what was pressed: if both do not fit, the pressed control wins. */
export function reveal(appeared: Element | null, pressed: Element | null) {
  for (const element of [appeared, pressed]) element?.scrollIntoView({ block: "nearest" });
}
