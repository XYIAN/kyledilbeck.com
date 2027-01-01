"use client";

import { useEffect } from "react";

const CARD = ".work-card";

/**
 * Turns a project card to its back under a mouse or the keyboard's focus, and notices when a card first comes into view.
 * The stylesheet does the rest. Design: docs/card-dialog.md.
 */
export function CardTurn() {
  useEffect(() => {
    const cardOf = (target: EventTarget | null) => (target instanceof Element ? target.closest<HTMLElement>(CARD) : null);
    const turn = (card: HTMLElement) => {
      if (!("flat" in card.dataset)) card.dataset.turned = "";
    };
    const back = (card: HTMLElement | null) => {
      delete card?.dataset.turned;
      delete card?.dataset.flat;
    };
    const over = (e: PointerEvent) => {
      const card = cardOf(e.target);
      // A clip keeps the card on its front, or nobody could reach its Pause button.
      if (card && e.pointerType === "mouse" && !(e.target as Element).closest(".clip")) turn(card);
    };
    const out = (e: PointerEvent) => {
      const card = cardOf(e.target);
      if (card && !card.contains(e.relatedTarget as Node | null)) back(card);
    };
    /** Whether the keyboard was used last. A closed dialog gives the focus back, and after a tap that must not turn a card. */
    let keys = false;
    const press = () => {
      keys = false;
    };
    const focus = (e: FocusEvent) => {
      const card = cardOf(e.target);
      if (!card) return;
      if (!(e.target as Element).matches(".card-link")) back(card); // The clip's button is on the front.
      else if (keys) turn(card);
    };
    const blur = (e: FocusEvent) => {
      const card = cardOf(e.target);
      if (card && !card.matches(":hover")) back(card);
    };
    const key = (e: KeyboardEvent) => {
      keys = true;
      if (e.key !== "Escape" || document.querySelector("dialog[open]")) return;
      for (const card of document.querySelectorAll<HTMLElement>(`${CARD}[data-turned]`)) {
        delete card.dataset.turned;
        card.dataset.flat = ""; // Until the mouse or the focus has left.
      }
    };
    document.addEventListener("pointerover", over);
    document.addEventListener("pointerout", out);
    document.addEventListener("focusin", focus);
    document.addEventListener("focusout", blur);
    // First of all, so that nothing on the way can keep them from here.
    document.addEventListener("keydown", key, { capture: true });
    document.addEventListener("pointerdown", press, { capture: true });
    const screen = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries)
          if (isIntersecting) {
            (target as HTMLElement).dataset.seen = "";
            screen.unobserve(target);
          }
      },
      { threshold: 0.8 },
    );
    for (const hint of document.querySelectorAll(`${CARD} .work-hint`)) screen.observe(hint);
    return () => {
      screen.disconnect();
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerout", out);
      document.removeEventListener("focusin", focus);
      document.removeEventListener("focusout", blur);
      document.removeEventListener("keydown", key, { capture: true });
      document.removeEventListener("pointerdown", press, { capture: true });
    };
  }, []);
  return null;
}
