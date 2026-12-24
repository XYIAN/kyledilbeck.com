/** Drawings for portfolio cards without a screenshot. Colours come from the theme, through the .art classes. */
export type Art = "rebuild" | "branches";

export function WorkArt({ art }: { art: Art }) {
  return (
    <svg className="art" viewBox="0 0 480 300" aria-hidden="true" focusable="false">
      {art === "rebuild" ? <Rebuild /> : <Branches />}
    </svg>
  );
}

/** One tangled old page on the left, tidy components on the right. */
function Rebuild() {
  return (
    <>
      <g className="art-old">
        <rect x="36" y="72" width="156" height="156" rx="10" />
        <path d="M36 98h156M52 122h84M52 140h120M68 158h72M52 176h104M84 194h84M52 212h48" />
        <path d="M172 122c-60 8 20 34-44 40s36 26-48 44" />
      </g>
      <path className="art-accent" d="M212 150h44m-14-12 14 12-14 12" />
      <g className="art-new">
        <rect className="art-card" x="276" y="52" width="168" height="196" rx="12" />
        <path d="M276 80h168" />
        <circle cx="292" cy="66" r="3" />
        <circle cx="304" cy="66" r="3" />
        <circle cx="316" cy="66" r="3" />
        <rect className="art-solid" x="292" y="96" width="136" height="48" rx="8" />
        <rect x="292" y="156" width="62" height="34" rx="6" />
        <rect x="366" y="156" width="62" height="34" rx="6" />
        <rect x="292" y="200" width="62" height="34" rx="6" />
        <rect x="366" y="200" width="62" height="34" rx="6" />
      </g>
    </>
  );
}

/** Branches that leave the main line and come back to it. */
function Branches() {
  const commits = [[60, 170], [130, 170], [270, 170], [350, 170], [420, 170], [180, 100], [232, 100], [310, 232]];
  return (
    <>
      <path className="art-branch" d="M130 170c24 0 22-70 50-70h52c28 0 16 70 38 70M270 170c18 0 14 62 40 62s22-62 40-62" />
      <path className="art-accent" d="M28 170h424" />
      {commits.map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} className={cy === 170 ? "art-solid" : "art-commit"} cx={cx} cy={cy} r={cy === 170 ? 9 : 7} />
      ))}
    </>
  );
}
