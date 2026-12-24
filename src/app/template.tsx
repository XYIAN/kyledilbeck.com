import { type ReactNode, ViewTransition } from "react";

/** Next.js makes this anew for every page, so the old page leaves and the new one arrives. The movement is in base/_motion.scss. */
export default function Template({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
