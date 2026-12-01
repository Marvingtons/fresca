import type { ReactNode } from "react";

/** A line of the hero headline (`.ln`): its inner span is what the hero animates. */
export default function Line({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`ln ${className}`}>
      <span>{children}</span>
    </span>
  );
}
