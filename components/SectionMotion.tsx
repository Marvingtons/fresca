"use client";

/**
 * Scroll animations for sections that are otherwise server-rendered, so their
 * copy (content/site.ts) stays out of the client JavaScript (docs/PERF.md).
 * Each component renders nothing; it finds its section by id and animates it
 * once GSAP has loaded (lib/gsap.ts). Animations only run under MOTION.
 */
import { useEffect } from "react";
import { useMotion } from "@/lib/gsap";
import { DUR, ENTER, ENTER_INSET, MOTION, PARALLAX, prefersReducedMotion, RISE, SCRUB, STAGGER, revealLines } from "@/lib/motion";

const byId = (id: string) => document.getElementById(id)!;

/** Seconds a row in view waits for the row above. */
const ROW_WAIT = 0.3;
/** Seconds a row takes: the plan drawing, or the photo's fade and then its text, plus a little so rows never overlap. */
const ROW_TIME = Math.max(DUR.long, DUR.medium + DUR.short) + 0.1;

export function PromisesMotion() {
  // One row at a time: a row that enters waits for the one before it, but never more
  // than ROW_WAIT, because a late overlap is better than a blank row. CSS does the
  // animating (app/globals.css, "process rows"), so this needs no GSAP. A row the
  // reader has already scrolled past is finished at once, so nobody waits for it.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const waiting: HTMLElement[] = [];
    let playing: HTMLElement | null = null;
    let timer = 0;
    const waits = new Set<number>();

    const reveal = (row: HTMLElement) => {
      row.setAttribute("data-on", "");
      row.querySelectorAll(".plan").forEach((svg) => svg.classList.add("drawn"));
    };
    const passed = (row: HTMLElement) => row.getBoundingClientRect().bottom < 0;
    const finish = (row: HTMLElement) => {
      row.setAttribute("data-done", "");
      reveal(row);
    };
    const play = (row: HTMLElement) => {
      if (passed(row)) {
        finish(row);
        return false;
      }
      playing = row;
      reveal(row);
      window.clearTimeout(timer);
      timer = window.setTimeout(next, ROW_TIME * 1000);
      return true;
    };
    function next() {
      window.clearTimeout(timer);
      playing = null;
      for (let row = waiting.shift(); row; row = waiting.shift()) {
        if (play(row)) return;
      }
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const row = entry.target as HTMLElement;
          // Also true for rows a jump (anchor, End key) has carried past.
          if (!entry.isIntersecting && entry.boundingClientRect.top > 0) continue;
          if (!row.hasAttribute("data-queued")) {
            row.setAttribute("data-queued", "");
            waiting.push(row);
            waits.add(
              window.setTimeout(() => {
                const at = waiting.indexOf(row);
                if (at < 0) return;
                // It and any row still waiting above it start now.
                for (const late of waiting.splice(0, at + 1)) play(late);
              }, ROW_WAIT * 1000),
            );
          } else if (row === playing && passed(row)) {
            finish(row);
            next();
          }
        }
        if (!playing) next();
      },
      { rootMargin: `0px 0px -${ENTER_INSET}% 0px` },
    );
    byId("process")
      .querySelectorAll("[data-row]")
      .forEach((row) => io.observe(row));
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
      waits.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  useMotion(
    ({ gsap }) => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => revealLines(gsap, byId("process")));
      return () => mm.revert();
    },
    { scope: "process" },
  );
  return null;
}

/** Seconds a late step waits for the one before it, once the section's label has left the screen. */
const STEP_WAIT = 0.3;

export function AboutMotion() {
  // Heading, then paragraph, facts and CTA, then the image, then the quote: one step
  // at a time, each once it is in view. While the label is on screen a step waits
  // for the one before it to finish. Once it has gone the reader has moved on, so a
  // step in view waits STEP_WAIT at most: a late overlap is better than a blank.
  // Steps scrolled past finish unseen.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const steps = Array.from(byId("about-us").querySelectorAll<HTMLElement>("[data-step]"));
    const entered = new Set<HTMLElement>();
    const shown = new Set<HTMLElement>();
    let busyUntil = 0;
    let capped: number | undefined;
    let timer = 0;

    const gone = (el: HTMLElement) => el.getBoundingClientRect().bottom < 0;
    /** The section's label has scrolled off the top. */
    const movedOn = () => steps[0].getBoundingClientRect().top < 0;
    const reveal = (step: HTMLElement) => {
      shown.add(step);
      const parts = step.hasAttribute("data-reveal") ? [step] : Array.from(step.querySelectorAll("[data-reveal]"));
      parts.forEach((part) => part.setAttribute("data-revealed", ""));
      const last = Math.max(0, parts.length - 1, step.querySelectorAll(".rv-line").length - 1);
      return DUR.medium + last * (parts.length > 1 ? STAGGER.item : STAGGER.line);
    };
    const run = () => {
      window.clearTimeout(timer);
      const now = performance.now();
      for (const step of steps) {
        if (shown.has(step)) continue;
        if (gone(step)) {
          reveal(step);
          continue;
        }
        if (!entered.has(step)) return;
        if (movedOn()) busyUntil = Math.min(busyUntil, (capped ??= now + STEP_WAIT * 1000));
        if (now < busyUntil) {
          // Looks again soon: the reader may move on meanwhile.
          timer = window.setTimeout(run, Math.min(busyUntil - now + 20, 100));
          return;
        }
        capped = undefined;
        busyUntil = now + reveal(step) * 1000;
      }
    };
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < 0) entered.add(entry.target as HTMLElement);
        }
        run();
      },
      { rootMargin: `0px 0px -${ENTER_INSET}% 0px` },
    );
    steps.forEach((step) => io.observe(step));
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, []);
  return null;
}

export function FaqMotion() {
  // Opens and closes the answers over DUR.short, one open at a time. A change of mind
  // mid-way carries on from the height it has reached.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const all = Array.from(byId("faq").querySelectorAll("details"));
    const running = new Map<HTMLDetailsElement, Animation>();
    const closing = (item: HTMLDetailsElement) => item.hasAttribute("data-closing");

    const move = (item: HTMLDetailsElement, open: boolean) => {
      if (open === (item.open && !closing(item))) return;
      const answer = item.querySelector<HTMLElement>("[data-answer]")!;
      const from = item.open ? answer.getBoundingClientRect().height : 0;
      running.get(item)?.cancel();
      item.toggleAttribute("data-closing", !open);
      if (open) item.open = true;
      const animation = answer.animate(
        { height: [`${from}px`, `${open ? answer.scrollHeight : 0}px`] },
        { duration: DUR.short * 1000, easing: getComputedStyle(item).getPropertyValue("--ease"), fill: "both" },
      );
      running.set(item, animation);
      animation.onfinish = () => {
        if (!open) item.open = false;
        item.removeAttribute("data-closing");
        animation.cancel();
        running.delete(item);
      };
    };
    const onClick = (e: Event) => {
      e.preventDefault();
      const item = (e.currentTarget as HTMLElement).parentElement as HTMLDetailsElement;
      const open = !item.open || closing(item);
      all.forEach((other) => move(other, other === item && open));
    };
    // Find in page opens an answer by itself: the others still close.
    const onToggle = (e: Event) => {
      const item = e.currentTarget as HTMLDetailsElement;
      if (item.open && !running.has(item)) all.forEach((other) => other !== item && move(other, false));
    };
    const summaries = all.map((item) => item.querySelector("summary")!);
    summaries.forEach((summary) => summary.addEventListener("click", onClick));
    all.forEach((item) => {
      item.removeAttribute("name"); // the browser would close the open one at once
      item.addEventListener("toggle", onToggle);
    });
    return () => {
      summaries.forEach((summary) => summary.removeEventListener("click", onClick));
      all.forEach((item) => {
        running.get(item)?.cancel();
        item.setAttribute("name", "faq");
        item.removeEventListener("toggle", onToggle);
      });
    };
  }, []);
  return null;
}

export function FooterMotion() {
  // The wordmark rises once, over DUR.long, when a third of it is on screen, and stays
  // (app/globals.css, "footer wordmark"). The observed element does not move: its span does.
  useEffect(() => {
    const word = byId("contact").querySelector(".f-word")!;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        word.setAttribute("data-on", "");
        io.disconnect();
      },
      { threshold: 1 / 3 },
    );
    io.observe(word);
    return () => io.disconnect();
  }, []);
  return null;
}

export function StudioWallMotion() {
  useMotion(
    ({ gsap }) => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        revealLines(gsap, byId("about"));

        // Each plate fades in as it enters; its photo drifts inside the frame. Nothing else.
        gsap.utils.toArray<HTMLElement>(".pl").forEach((pl) => {
          gsap.from(pl, { opacity: 0, y: RISE, duration: DUR.medium, scrollTrigger: { trigger: pl, start: ENTER } });
          // A top-anchored photo drifts half as far and ends flush with the frame's top edge.
          const img = pl.querySelector<HTMLElement>(".pl-img")!;
          gsap.fromTo(
            img,
            { yPercent: -PARALLAX / 2 },
            { yPercent: img.dataset.focus === "top" ? 0 : PARALLAX / 2, ease: "none", scrollTrigger: { trigger: pl, start: "top bottom", end: "bottom top", scrub: SCRUB } },
          );
        });

        gsap.utils.toArray<HTMLElement>(".art-p").forEach((el) => {
          gsap.from(el, { opacity: 0, y: RISE, duration: DUR.medium, scrollTrigger: { trigger: el, start: ENTER } });
        });
      });
      return () => mm.revert();
    },
    { scope: "about" },
  );
  return null;
}
