import "@fontsource-variable/fraunces/full-italic.css";
import "@fontsource-variable/fraunces/full.css";
import "@fontsource-variable/figtree/index.css";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { site } from "@/data/site";
import { branches } from "@/data/branches";
import { Footer, Header, Loader } from "@/components/Chrome";
import { MotionProvider } from "@/components/Motion";
import { TableProvider } from "@/components/TableContext";
import { TableDrawer, TablePeek } from "@/components/TableDrawer";

export const metadata: Metadata = {
  title: { default: "Cafe Uncover, Dwarka", template: "%s | Cafe Uncover, Dwarka" },
  description: "Walk through the gate, take your table and watch it fill. Three kitchens in Dwarka, New Delhi, at Sector 12, Sector 13 and Uncover Avenue.",
  robots: site.concept ? { index: false, follow: false } : undefined,
};
export const viewport: Viewport = { themeColor: "#17349f", width: "device-width", initialScale: 1 };

// Runs before paint: the opening curtain shows only on the first home visit of a session.
const introCheck = `try{if(location.pathname!=="/"||sessionStorage.getItem("uncover-seen"))document.documentElement.classList.add("intro-done")}catch(e){}`;
const schema = branches.map((b) => ({ "@context": "https://schema.org", "@type": "Restaurant", name: b.name, address: b.address, telephone: b.phone, servesCuisine: ["North Indian", "Italian", "Asian"] }));

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introCheck }} />
        {!site.concept && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />}
      </head>
      <body>
        <a className="skiplink" href="#main">Skip to content</a>
        <TableProvider>
          <MotionProvider>
            <Loader />
            <Header />
            <main id="main" tabIndex={-1}>{children}</main>
            <Footer />
            <TablePeek />
            <TableDrawer />
          </MotionProvider>
        </TableProvider>
      </body>
    </html>
  );
}
