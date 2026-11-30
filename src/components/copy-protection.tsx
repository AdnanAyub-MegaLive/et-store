"use client";

import { useEffect } from "react";

/** Form fields stay fully usable (typing, pasting, selecting). */
const isEditable = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || !!t.closest("input, textarea, select, [contenteditable='true']"));

/**
 * Makes casual copying of storefront text and images harder: no text selection,
 * no right-click menu, no image dragging, and copy/save/view-source/print shortcuts blocked.
 * It is a deterrent only: screenshots and browser dev tools can't be blocked by any website.
 */
/** Text copy protection is switched OFF for now (testing). Set to true to block selecting/copying text again. */
const BLOCK_TEXT_COPY = false;

const isMedia = (t: EventTarget | null) => t instanceof Element && !!t.closest("img, video, picture, canvas");

export function CopyProtection() {
  useEffect(() => {
    const block = (e: Event) => {
      if (isEditable(e.target)) return;
      // With text copy allowed, only images and videos stay protected.
      if (BLOCK_TEXT_COPY || isMedia(e.target)) e.preventDefault();
    };
    const keys = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      const k = e.key.toLowerCase();
      if (e.key === "F12" || (mod && e.shiftKey && ["i", "j", "c"].includes(k))) return e.preventDefault();
      if (mod && ["u", "s", "p"].includes(k)) return e.preventDefault();
      if (BLOCK_TEXT_COPY && mod && ["c", "x", "a"].includes(k) && !isEditable(e.target)) e.preventDefault();
    };
    const events = BLOCK_TEXT_COPY ? (["contextmenu", "copy", "cut", "dragstart", "selectstart"] as const) : (["contextmenu", "dragstart"] as const);
    events.forEach((n) => document.addEventListener(n, block));
    document.addEventListener("keydown", keys);
    const root = document.documentElement;
    root.classList.add("no-copy");
    if (BLOCK_TEXT_COPY) root.classList.add("no-text-copy");

    // Screenshot / screen-capture deterrent: hide product media while the page isn't in focus
    // (Snipping Tool, Win+Shift+S, Cmd+Shift+4 and recorders take focus) and after Print Screen.
    let timer: ReturnType<typeof setTimeout> | undefined;
    const hide = (ms?: number) => {
      root.classList.add("media-hidden");
      clearTimeout(timer);
      if (ms) timer = setTimeout(() => root.classList.remove("media-hidden"), ms);
    };
    const show = () => {
      clearTimeout(timer);
      root.classList.remove("media-hidden");
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "PrintScreen") {
        hide(1500);
        navigator.clipboard?.writeText("").catch(() => {});
      }
    };
    const onKeyDownCapture = (e: KeyboardEvent) => {
      // Win+Shift+S / Cmd+Shift+3/4/5 start a capture.
      if (e.shiftKey && (e.metaKey || e.key === "Meta") && ["s", "3", "4", "5"].includes(e.key.toLowerCase())) hide(1500);
      if (e.key === "PrintScreen") hide(1500);
    };
    const onVisibility = () => (document.hidden ? hide() : show());
    window.addEventListener("focus", show);
    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("keyup", onKeyUp);
    document.addEventListener("keydown", onKeyDownCapture, true);
    const onBlur = () => hide();
    window.addEventListener("blur", onBlur);
    return () => {
      events.forEach((n) => document.removeEventListener(n, block));
      document.removeEventListener("keydown", keys);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", show);
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("keyup", onKeyUp);
      document.removeEventListener("keydown", onKeyDownCapture, true);
      clearTimeout(timer);
      root.classList.remove("no-copy", "no-text-copy", "media-hidden");
    };
  }, []);
  return null;
}
