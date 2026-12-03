import { site } from "@/content/site";
import { ModalorCredit } from "./ModalorCredit";

/**
 * The small footer on the inner pages (privacy, 404): the legal line and the
 * agency credit in one bottom row, like the home footer's last row (Footer.tsx).
 * Ink is the footer's own colour so the credit, which inherits it at 0.72
 * opacity, keeps 6.4:1 on the ground; the legal line is muted as before.
 */
export default function PageFooter() {
  return (
    <footer className="px-pad text-ink">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 border-t border-line py-4 text-sm">
        {/* Year at render time; suppress the warning if the build year differs. */}
        <p suppressHydrationWarning className="text-muted">
          © {new Date().getFullYear()} {site.legalName} · <span className="whitespace-nowrap">{site.location}</span> ·{" "}
          <a href={`mailto:${site.email}`} className="underline">
            {site.email}
          </a>
        </p>
        <ModalorCredit mark={false} className="whitespace-nowrap" />
      </div>
    </footer>
  );
}
