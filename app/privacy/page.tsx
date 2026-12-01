import type { Metadata } from "next";
import Link from "next/link";
import { privacy, site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({ title: privacy.title, description: privacy.description, path: privacy.link.href });

export default function PrivacyPage() {
  return (
    <>
      <header className="flex items-center justify-between px-pad py-5">
        <Link href="/" className="flex flex-col leading-none no-underline" aria-label={`${site.name}, home`}>
          <b className="font-serif text-[32px] font-normal italic">{site.shortName}</b>
          <span className="mt-[3px] label">Interior Design</span>
        </Link>
        <Link href="/" className="hbtn">
          {privacy.back}
        </Link>
      </header>
      <main id="main" tabIndex={-1} className="outline-none px-pad py-section">
        <div className="mx-auto max-w-[42em]">
          <p className="cap text-muted">{privacy.eyebrow}</p>
          <h1 className="mb-block mt-tight section-h leading-[.98]">{privacy.heading}</h1>
          {privacy.sections.map((section) => (
            <section key={section.title} className="mb-block">
              <h2 className="row-h mb-tight">{section.title}</h2>
              {section.body.map((para) => (
                <p key={para} className="copy mb-tight text-body">
                  {para}
                </p>
              ))}
            </section>
          ))}
          <p className="mt-block border-t border-line pt-tight text-muted">
            {site.legalName} · {site.location} ·{" "}
            <a href={`mailto:${site.email}`} className="underline">
              {site.email}
            </a>
          </p>
        </div>
      </main>
    </>
  );
}
