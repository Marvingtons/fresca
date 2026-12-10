"use client";

import { useEffect, useRef } from "react";
import { loadMotion } from "@/lib/gsap";

/**
 * Starts the (04) Approach motion (components/approachTimeline.ts) once GSAP
 * has loaded. Both load after hydration in their own chunks, so neither is
 * part of First Load JS. Renders a marker element only, to find its section.
 */
export default function ApproachMotion() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let cancelled = false;
    let revert = () => {};
    Promise.all([loadMotion(), import("./approachTimeline")]).then(([m, { setupApproach }]) => {
      const section = ref.current?.closest("section");
      if (cancelled || !section) return;
      revert = setupApproach(m, section);
    });
    return () => {
      cancelled = true;
      revert();
    };
  }, []);
  return <span ref={ref} hidden />;
}
