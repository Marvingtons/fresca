import { Fragment } from "react";
import { isPlaceholder, PLACEHOLDER, SHOW_PLACEHOLDERS } from "@/lib/placeholders";

/**
 * Renders a copy string. In development any [PLACEHOLDER: ...] marker shows in
 * terracotta so missing client content is visible on the page (see CLAUDE.md and
 * content/placeholders.ts); in production it outputs nothing.
 */
export default function Copy({ text }: { text: string }) {
  return (
    <>
      {text.split(PLACEHOLDER).map((part, i) => {
        if (!isPlaceholder(part)) return <Fragment key={i}>{part}</Fragment>;
        if (!SHOW_PLACEHOLDERS) return null;
        return (
          <mark key={i} className="placeholder">
            {part}
          </mark>
        );
      })}
    </>
  );
}
