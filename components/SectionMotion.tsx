"use client";

/**
 * Scroll animations for sections that are otherwise server-rendered, so their
 * copy (content/site.ts) stays out of the client JavaScript (docs/PERF.md).
 * Each component renders nothing; it finds its section by id and animates it
 * once GSAP has loaded (lib/gsap.ts). Animations only run under MOTION.
 */
import { useEffect } from "react";
import { useMotion } from "@/lib/gsap";
import { DESKTOP_MOTION, DUR, ENTER_INSET, MOTION, prefersReducedMotion, revealLines, SETTLED, wipe } from "@/lib/motion";

const byId = (id: string) => document.getElementById(id)!;

/** Seconds a row in view waits for the row above. */
const ROW_WAIT = 0.3;
/** Seconds between a row's photo and its text: the photo is SETTLED by then. */
const TEXT_WAIT = DUR.medium * SETTLED;
/** Seconds a row takes: the plan drawing, or the photo and its text, plus a little so rows never overlap. */
const ROW_TIME = Math.max(DUR.long, TEXT_WAIT + DUR.short) + 0.1;
/** A row moving faster than this, in px per second, shows its text ROW_WAIT after it enters. */
const FAST = 500;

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

    const showText = (row: HTMLElement) => row.querySelectorAll("[data-reveal]").forEach((el) => el.setAttribute("data-revealed", ""));
    const reveal = (row: HTMLElement) => {
      row.querySelectorAll("[data-wipe]").forEach(wipe);
      waits.add(window.setTimeout(() => showText(row), TEXT_WAIT * 1000));
      row.querySelectorAll(".plan").forEach((svg) => svg.classList.add("drawn"));
    };
    const passed = (row: HTMLElement) => row.getBoundingClientRect().bottom < 0;
    const finish = (row: HTMLElement) => {
      row.setAttribute("data-done", "");
      showText(row);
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
            const y = window.scrollY;
            waits.add(
              window.setTimeout(() => {
                if (Math.abs(window.scrollY - y) > FAST * ROW_WAIT) showText(row);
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
  return null;
}

/** Seconds a step in view waits, at most, after the one before it started. */
const STEP_WAIT = 0.3;

export function AboutMotion() {
  // Heading, then paragraph, facts and CTA, then the image, then the quote, in that
  // order, each once it is in view and STEP_WAIT after the one before it started: a
  // late overlap is better than a blank. Steps scrolled past finish unseen.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const steps = Array.from(byId("about-us").querySelectorAll<HTMLElement>("[data-step]"));
    const entered = new Set<HTMLElement>();
    const shown = new Set<HTMLElement>();
    let next = 0;
    let timer = 0;

    const gone = (el: HTMLElement) => el.getBoundingClientRect().bottom < 0;
    const reveal = (step: HTMLElement) => {
      shown.add(step);
      step.querySelectorAll("[data-wipe]").forEach(wipe);
      const parts = step.hasAttribute("data-reveal") ? [step] : Array.from(step.querySelectorAll("[data-reveal]"));
      parts.forEach((part) => part.setAttribute("data-revealed", ""));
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
        if (now < next) {
          timer = window.setTimeout(run, next - now + 5);
          return;
        }
        reveal(step);
        next = now + STEP_WAIT * 1000;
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
      const alpha = item.open ? Number(getComputedStyle(answer).opacity) : 0;
      running.get(item)?.cancel();
      item.toggleAttribute("data-closing", !open);
      if (open) item.open = true;
      const animation = answer.animate(
        // The text fades with the height, from wherever it had got to.
        { height: [`${from}px`, `${open ? answer.scrollHeight : 0}px`], opacity: [String(alpha), open ? "1" : "0"] },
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

/** Karen round 3: plates travel a third less than before, with heavier scrub smoothing. */
const PLATE_TRAVEL = 2 / 3;
const PLATE_SCRUB = 1.2;

export function StudioWallMotion({ drift }: { drift: number }) {
  useMotion(
    ({ gsap }) => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        revealLines(gsap, byId("about"));

        // The caption fades as it slides under the fixed header.
        gsap.to(".wall-caption", {
          opacity: 0,
          ease: "none",
          scrollTrigger: { trigger: ".wall-caption", start: "top 150px", end: "top 80px", scrub: true },
        });

        // Plates unmask from the bottom, then their label arrives; the photo drifts inside its frame.
        gsap.utils.toArray<HTMLElement>(".pl").forEach((pl) => {
          const enter = { trigger: pl, start: "top 92%" };
          gsap.fromTo(
            pl.querySelector(".pl-frame"),
            { clipPath: "inset(100% 0% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "power3.out", scrollTrigger: enter },
          );
          gsap.from(pl.querySelector(".pl-label"), { opacity: 0, y: 8, duration: 0.8, delay: 0.35, ease: "power2.out", scrollTrigger: enter });
          // A top-anchored photo drifts a shorter way and ends flush with the
          // frame's top edge, so the top of the photo is never more than ~3% hidden.
          const img = pl.querySelector<HTMLElement>(".pl-img")!;
          const top = img.dataset.focus === "top";
          gsap.fromTo(
            img,
            { yPercent: (top ? -4 : -8) * PLATE_TRAVEL },
            { yPercent: top ? 0 : 8 * PLATE_TRAVEL, ease: "none", scrollTrigger: { trigger: pl, start: "top bottom", end: "bottom top", scrub: PLATE_SCRUB } },
          );

        });

        gsap.utils.toArray<HTMLElement>(".art-p").forEach((el) => {
          gsap.from(el, { opacity: 0, y: 20, duration: 1, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 88%" } });
        });
      });

      // Desktop: every word, plate and paragraph drifts up at its own speed.
      // Plates travel less and smooth more (PLATE_TRAVEL, PLATE_SCRUB).
      mm.add(DESKTOP_MOTION, () => {
        gsap.utils.toArray<HTMLElement>("[data-speed]").forEach((el) => {
          const plate = el.classList.contains("pl");
          const speed = parseFloat(el.dataset.speed ?? "1") * (plate ? PLATE_TRAVEL : 1);
          gsap.to(el, {
            y: () => -window.innerHeight * drift * speed,
            ease: "none",
            scrollTrigger: { trigger: byId("about"), start: "top bottom", end: "bottom top", scrub: plate ? PLATE_SCRUB : 0.8, invalidateOnRefresh: true },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: "about" },
  );
  return null;
}
