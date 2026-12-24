import type { ServiceId } from "@/content/site";

/** Drawn for this site, one line weight. They only decorate; the words beside them say the same. */
const lines: Record<ServiceId, string> = {
  web: "M3 5h18v14H3zM3 9h18M6 7h.01M9 7h.01",
  modernization: "M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5",
  "full-stack": "M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5",
  mobile: "M7 2h10v20H7zM11 18h2",
  analytics: "M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6",
  delivery: "M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20c0-4 3-6 6-6s6 2 6 6M16 11l2 2 4-4",
};

export function ServiceIcon({ id }: { id: ServiceId }) {
  return (
    <svg className="service-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={lines[id]} />
    </svg>
  );
}
