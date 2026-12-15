/**
 * Section boundaries for reveals. Every timed reveal on the page (Reveal.tsx and
 * the GSAP ones in SectionMotion.tsx and lib/motion.ts) starts through here.
 *
 * Inside one section reveals start when they are told to; their own staggers
 * apply. A reveal in a different section waits until every reveal already
 * started in the previous section has finished, and starts at least GAP ms after
 * the last of them started. So on a fast scroll the next section's first line
 * never rises while the last one above is still moving.
 *
 * Callers say how long their reveal runs (delays included), before it starts.
 */
const GAP = 150;

let owner: Element | null = null;
let lastStart = -Infinity;
let busyUntil = -Infinity;

/** For the audit (docs/PERF.md): every reveal's section, start and end. */
type Entry = { section: string; start: number; end: number };
const log: Entry[] = [];
if (typeof window !== "undefined") (window as unknown as { __reveals?: Entry[] }).__reveals = log;

export function scheduleReveal(el: Element, ms: number, run: () => void) {
  const section = el.closest("section, footer") ?? document.body;
  const now = performance.now();
  let at = now;
  if (section !== owner) {
    at = Math.max(now, busyUntil, lastStart + GAP);
    owner = section;
  } else {
    // Same section, but its turn may still be ahead (it is waiting for the last one).
    at = Math.max(now, lastStart);
  }
  lastStart = Math.max(lastStart, at);
  busyUntil = Math.max(busyUntil, at + ms);
  log.push({ section: section.id || section.tagName.toLowerCase(), start: Math.round(at), end: Math.round(at + ms) });
  if (at > now) setTimeout(run, at - now);
  else run();
}

const seconds = (list: string) => list.split(",").map((v) => (v.trim().endsWith("ms") ? parseFloat(v) : parseFloat(v) * 1000));

/** How long the CSS transitions on these nodes run, delays included, in ms. */
export function transitionMs(nodes: Iterable<Element>, pseudo?: string) {
  let max = 0;
  for (const node of nodes) {
    const cs = getComputedStyle(node, pseudo);
    const d = seconds(cs.transitionDuration);
    const w = seconds(cs.transitionDelay);
    d.forEach((v, i) => (max = Math.max(max, v + (w[i % w.length] || 0))));
  }
  return max;
}
