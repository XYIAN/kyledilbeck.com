"use client";

import { useEffect } from "react";
import { startAnalytics } from "@/lib/analytics";
import { afterLoad } from "@/lib/idle";

/** Shows nothing. Starts Google Analytics once the page is ready (src/lib/analytics.ts). */
export function Analytics() {
  useEffect(() => afterLoad(startAnalytics), []);
  return null;
}
