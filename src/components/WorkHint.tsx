/** Says at rest that a card opens: an icon and a word. Design: docs/card-dialog.md. */
export function WorkHint() {
  return (
    <p className="work-hint small">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7" />
      </svg>
      Details
    </p>
  );
}
