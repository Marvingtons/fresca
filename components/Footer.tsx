import type { CSSProperties } from "react";
import Link from "next/link";
import { contact, footerLinks, privacy, site } from "@/content/site";
import ContactForm from "./ContactForm";
import Copy from "./Copy";
import Reveal from "./Reveal";
import { FooterMotion } from "./SectionMotion";

export default function Footer() {
  const link = "inline-flex min-h-[44px] items-center no-underline hover:text-ground";

  return (
    <footer id="contact" className="overflow-hidden bg-ink px-pad pt-section text-ground">
      <div className="grid grid-cols-1 gap-x-gutter gap-y-block min-[1024px]:grid-cols-12">
        <div className="min-[1024px]:col-[1/8]">
          <hgroup>
            <Reveal as="h2" variant="fade" className="cap text-on-dark">
              {contact.eyebrow}
            </Reveal>
            <Reveal as="p" variant="lines" className="mb-inner mt-tight section-h leading-[.94]">
              {contact.heading[0]} <br />
              <em>{contact.heading[1]}</em>
            </Reveal>
          </hgroup>
          <Reveal variant="fade" stagger style={{ "--after": "3" } as CSSProperties}>
            <p className="copy text-on-dark">
              <Copy text={contact.text} />
            </p>
            <p className="copy mt-tight text-on-dark">
              <span className="cap mr-2 text-ground">{contact.serviceArea.label}</span>
              {contact.serviceArea.text}
            </p>
          </Reveal>
        </div>
        <ContactForm />
      </div>

      <Reveal variant="rule" className="mt-section text-ground/[.16]" />
      <div className="flex flex-wrap justify-between gap-x-gutter gap-y-tight py-tight text-[length:var(--text-label)] text-on-dark">
        <nav aria-label="Footer" className="flex flex-wrap gap-x-gutter gap-y-1">
          {footerLinks.map((l) => (
            <a key={l.href} href={l.href} className={link}>
              <span className="link-draw">{l.label}</span>
            </a>
          ))}
          <a href={site.instagram.href} className={link}>
            <span className="link-draw">{site.instagram.handle}</span>
          </a>
          <Link href={privacy.link.href} className={link}>
            <span className="link-draw">{privacy.link.label}</span>
          </Link>
        </nav>
        <span>
          <a href={site.phone.href} className={link}>
            <span className="link-draw">{site.phone.label}</span>
          </a>
          {" · "}
          <a href={`mailto:${site.email}`} className={link}>
            <span className="link-draw">{site.email}</span>
          </a>
        </span>
        {/* Year at render time; suppress the warning if the build year differs. */}
        <span suppressHydrationWarning>
          © {new Date().getFullYear()} {site.legalName} · <span className="whitespace-nowrap">{site.location}</span>
        </span>
      </div>

      <p aria-hidden="true" className="f-word mt-tight text-center font-serif text-[min(27vw,518px)] italic leading-[.78] tracking-[-.02em]">
        <span>{site.shortName}</span>
      </p>
      <FooterMotion />
    </footer>
  );
}
