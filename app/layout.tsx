import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Outfit } from "next/font/google";
import SmoothScroll from "@/components/SmoothScroll";
import { heroFilm } from "@/content/media";
import { site } from "@/content/site";
import { introScript } from "@/lib/intro";
import { sharing } from "@/lib/metadata";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

// The site's only two families, self-hosted by next/font (latin subset, swap,
// preloaded). Serif headings and the hero: Cormorant Garamond 500.
const cormorant = Cormorant_Garamond({
  weight: "500",
  style: ["normal", "italic"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-cormorant",
});

// Body, labels and captions: Outfit 300 and 400.
const outfit = Outfit({
  weight: ["300", "400"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  // Defaults; each page sets its own title, description, canonical and sharing tags
  // with pageMetadata (lib/metadata.ts).
  title: site.title,
  description: site.description,
  // Icons: app/favicon.ico, app/icon.svg and app/apple-icon.png (Next adds the
  // link tags), from assets/brand/favicon/. Manifest icons: app/manifest.ts.
  ...sharing,
};

export const viewport: Viewport = {
  themeColor: "#F4F2EB",
};

/**
 * `ld` is the @ld parallel route: each page's structured data graph
 * (lib/structured-data.ts), rendered here so it lands in <head> as one block.
 */
export default function RootLayout({ children, ld }: Readonly<{ children: React.ReactNode; ld: React.ReactNode }>) {
  return (
    // `intro`, data-preloader and --k / --dw may be added to <html> before hydration by introScript.
    <html lang="en" className={`${cormorant.variable} ${outfit.variable}`} suppressHydrationWarning>
      <head>
        {/* Also preloads the LCP image, the hero poster. */}
        <script dangerouslySetInnerHTML={{ __html: introScript(heroFilm.poster.avif) }} />
        {ld}
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
