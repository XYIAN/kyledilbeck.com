"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { nav } from "@/content/nav";
import { site } from "@/content/site";

const lines = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
    <path className="menu-top" d="M4 6h16" />
    <path className="menu-middle" d="M4 12h16" />
    <path className="menu-bottom" d="M4 18h16" />
  </svg>
);

/**
 * The links of the top bar behind a button, on a phone. The menu is a native modal dialog with the look of the quick
 * menu: the browser keeps the focus inside, closes it on Escape and makes the page behind it inert. Design: docs/menu-button.md.
 */
export function SiteMenu() {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const close = () => dialog.current?.close();

  // A window that grows hides the button. The menu may not stay open without it.
  useEffect(() => {
    if (!open) return;
    const grown = () => {
      if (!opener.current?.checkVisibility()) close();
    };
    addEventListener("resize", grown);
    return () => removeEventListener("resize", grown);
  }, [open]);

  return (
    <>
      <button
        ref={opener}
        type="button"
        className="icon-btn menu-btn"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          dialog.current?.showModal();
          setOpen(true);
        }}
      >
        {lines}
        <span className="sr-only">Menu</span>
      </button>
      <dialog
        ref={dialog}
        className="popup palette menu"
        aria-label="Menu"
        onClose={() => {
          setOpen(false);
          // Safari does not focus a button on click, so the browser alone would not return here.
          opener.current?.focus({ preventScroll: true });
        }}
        // The body fills the dialog, so a click on the dialog itself is a click outside it.
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className="menu-body">
          <div className="menu-head">
            <span className="site-name">{site.name}</span>
            <button type="button" className="icon-btn menu-x" onClick={close}>
              {lines}
              <span className="sr-only">Close menu</span>
            </button>
          </div>
          <nav aria-label="Main">
            <ul className="menu-links">
              {nav.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} onClick={close}>
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </dialog>
    </>
  );
}
