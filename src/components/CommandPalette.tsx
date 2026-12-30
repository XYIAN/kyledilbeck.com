"use client";

import { usePathname, useRouter } from "next/navigation";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { openBooking } from "@/lib/calendly";
import { launchEgg } from "@/lib/egg";
import { runCommand, type ShellAction, type ShellFacts } from "@/lib/shell";
import { toggleMotion } from "@/lib/motion";
import { setTheme, toggleColor, toggleTheme } from "@/lib/theme";

type Action = "book" | "copy" | "resume" | "mode" | "color" | "motion";
type Item = { group: string; label: string; words?: string } & ({ href: string } | { action: Action });

const SECRET = "sudo";

const items: readonly Item[] = [
  { group: "On the home page", label: "What I do", href: "/#services" },
  { group: "On the home page", label: "About me", href: "/#about" },
  { group: "On the home page", label: "Experience", href: "/#experience", words: "jobs work career" },
  { group: "On the home page", label: "Tools I use", href: "/#skills", words: "skills stack" },
  { group: "On the home page", label: "Check my work", href: "/#proof", words: "github proof" },
  { group: "On the home page", label: "Education", href: "/#education", words: "degree school" },
  { group: "On the home page", label: "Testimonials", href: "/#testimonials", words: "clients reviews" },
  { group: "Pages", label: "Home", href: "/" },
  { group: "Pages", label: "Portfolio", href: "/portfolio/", words: "projects sites" },
  { group: "Pages", label: "Contact", href: "/contact/", words: "email" },
  { group: "Pages", label: "Booking", href: "/booking/", words: "calendar meeting" },
  { group: "Pages", label: "How this site is built", href: "/built/", words: "tests lighthouse architecture code" },
  { group: "Pages", label: "Privacy", href: "/privacy/", words: "cookies data analytics" },
  { group: "Actions", label: "Book a call", words: "calendly meeting hire", action: "book" },
  { group: "Actions", label: "Copy my email address", words: "contact mail", action: "copy" },
  { group: "Actions", label: "Open my resume (PDF)", words: "cv", action: "resume" },
  { group: "Actions", label: "Switch dark or light", words: "theme mode", action: "mode" },
  { group: "Actions", label: "Switch blue or gold", words: "theme colour color", action: "color" },
  { group: "Actions", label: "Stop or play animations", words: "motion still reduce", action: "motion" },
];

/**
 * Ctrl K or Cmd K: jump anywhere, switch theme, copy the email address. The search field keeps the focus and points
 * at the chosen row (the ARIA combobox pattern); the native modal dialog keeps the focus inside and closes on Escape.
 */
export function CommandPalette({ facts, resumeUrl }: { facts: ShellFacts; resumeUrl: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const path = usePathname();
  const [shell, setShell] = useState(false);
  const [query, setQuery] = useState("");
  const [at, setAt] = useState(0);
  const [note, setNote] = useState("");

  const close = () => dialog.current?.close();
  const open = () => {
    setShell(false);
    setQuery("");
    setAt(0);
    setNote("");
    dialog.current?.showModal();
  };

  useEffect(() => {
    const key = (e: globalThis.KeyboardEvent) => {
      if (e.key.toLowerCase() !== "k" || !(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey) return;
      // Another dialog on top keeps the stage.
      if (!dialog.current?.open && document.querySelector("dialog[open]")) return;
      e.preventDefault();
      if (dialog.current?.open) close();
      else open();
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, []);

  const go = (href: string) => {
    close();
    const [page, id] = href.split("#");
    if (id && page === path) {
      const target = document.getElementById(id);
      history.pushState(null, "", `#${id}`);
      target?.scrollIntoView();
      target?.focus({ preventScroll: true });
    } else router.push(href);
  };

  const wanted = query.trim().toLowerCase();
  const shown = items.filter((i) => `${i.label} ${i.words ?? ""}`.toLowerCase().includes(wanted));

  const pick = async (item: Item | undefined) => {
    if (!item) return;
    setNote("");
    if ("href" in item) return go(item.href);
    switch (item.action) {
      case "book":
        close();
        return void openBooking();
      case "copy":
        return setNote(
          await navigator.clipboard.writeText(facts.email).then(
            () => `Copied ${facts.email}`,
            () => `Copying is blocked here. The address is ${facts.email}`,
          ),
        );
      case "resume":
        close();
        return location.assign(resumeUrl);
      case "mode":
        return toggleTheme();
      case "color":
        return toggleColor();
      case "motion":
        return toggleMotion();
    }
  };

  const keys = (e: KeyboardEvent<HTMLInputElement>) => {
    const move = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: shown.length - 1 }[e.key];
    if (move !== undefined && shown.length) {
      e.preventDefault();
      const next = (move + shown.length) % shown.length;
      setAt(next);
      document.getElementById(`command-${next}`)?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (wanted === SECRET) setShell(true);
      else void pick(shown[at]);
    }
  };

  return (
    <>
      <button type="button" className="chip chip-btn color-btn" aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K" onClick={open}>
        Quick menu <kbd className="kbd">Ctrl/⌘ K</kbd>
      </button>
      <dialog
        ref={dialog}
        className="popup palette"
        aria-label={shell ? "Terminal" : "Quick menu"}
        // The body fills the dialog, so a click on the dialog itself is a click outside it.
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        {shell ? (
          <Shell facts={facts} leave={() => setShell(false)} />
        ) : (
          <div className="popup-body stack-4">
            <input
              className="field"
              type="text"
              role="combobox"
              aria-label="Where to?"
              aria-expanded="true"
              aria-controls="command-list"
              aria-activedescendant={shown.length ? `command-${at}` : undefined}
              aria-autocomplete="list"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="Where to?"
              autoFocus
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setAt(0);
                setNote("");
              }}
              onKeyDown={keys}
            />
            <div id="command-list" role="listbox" aria-label="Commands" className="commands">
              {shown.map((item, i) => (
                <div key={item.label} id={`command-${i}`} role="option" aria-selected={i === at} className="command" onPointerMove={() => setAt(i)} onClick={() => void pick(item)}>
                  <span>{item.label}</span>
                  <span className="small quiet">{item.group}</span>
                </div>
              ))}
            </div>
            <p role="status" className="small quiet">
              {note || (shown.length ? "Arrow keys to choose, Enter to go, Escape to close." : "Nothing found. A password for the curious: what do you type to become the boss?")}
            </p>
          </div>
        )}
      </dialog>
    </>
  );
}

function Shell({ facts, leave }: { facts: ShellFacts; leave: () => void }) {
  const [lines, setLines] = useState<readonly { in: string; out: string }[]>([]);
  const [line, setLine] = useState("");
  const end = useRef<HTMLDivElement>(null);

  // In braces: newer browsers return a promise here, which React would take for a clean-up function.
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [lines]);

  const act: Record<ShellAction, () => void> = {
    dark: () => setTheme("dark"),
    light: () => setTheme("light"),
    gold: () => setTheme("gold"),
    blue: () => setTheme("blue"),
    egg: launchEgg,
    clear: () => setLines([]),
    exit: leave,
  };

  return (
    <div className="popup-body stack-2 shell">
      <p className="quiet">Welcome. Type help.</p>
      <div role="log" aria-label="Terminal output" className="stack-2">
        {lines.map((l, i) => (
          <div key={i}>
            <p className="shell-in">{l.in}</p>
            {l.out ? <p className="shell-out">{l.out}</p> : null}
          </div>
        ))}
      </div>
      <form
        className="shell-line"
        onSubmit={(e) => {
          e.preventDefault();
          const reply = runCommand(line, facts);
          setLines((before) => [...before, { in: line, out: reply.text }]);
          setLine("");
          if (reply.action) act[reply.action]();
        }}
      >
        <input className="field" type="text" aria-label="Command" autoComplete="off" autoCapitalize="none" spellCheck={false} autoFocus value={line} onChange={(e) => setLine(e.target.value)} />
        <button type="submit" className="btn">
          Run
        </button>
      </form>
      <div ref={end} />
    </div>
  );
}
