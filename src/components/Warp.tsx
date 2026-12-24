"use client";

import { useEffect } from "react";
import { attachWarp } from "@/warp/warp";
import { motionOn } from "@/lib/motion";
import "@/warp/warp.css";

/** Behind the tool popups, the quick menu and Calendly's own popup. */
export function Warp() {
  useEffect(() => attachWarp({ when: "dialog[open], .calendly-overlay", still: () => !motionOn() }), []);
  return null;
}
