import type { Metadata, Viewport } from "next";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import "./ui.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CompareTray } from "@/components/CompareTray";
import { AccountSync } from "@/components/AccountSync";

export const metadata: Metadata = {
  title: { default: "HOMEVERSE: ontdek waar en hoe je zou wonen", template: "%s · HOMEVERSE" },
  description:
    "Zoek huur- en koopwoningen in België en ontdek wat wonen er echt betekent: buurt, mobiliteit, risico's en jouw huishouden, met een bron bij elk gegeven.",
};

export const viewport: Viewport = { themeColor: "#f5f2ec", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl-BE">
      <body>
        <a className="skip" href="#inhoud">Naar de inhoud</a>
        <SiteHeader />
        <main id="inhoud">{children}</main>
        <SiteFooter />
        <CompareTray />
        <AccountSync />
      </body>
    </html>
  );
}
