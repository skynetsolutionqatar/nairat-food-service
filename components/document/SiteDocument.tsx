import React from "react";
import "@/app/globals.css";
import { Providers } from "@/app/providers";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import type { Locale } from "@/context/LocaleContext";
import { getCompanyProfile } from "@/sanity/lib/data";
import { getSiteSettings } from "@/sanity/lib/siteSettings";
import { fontVariables } from "./fonts";

interface SiteDocumentProps {
  locale: Locale;
  children: React.ReactNode;
}

/** The HTML document shared by the two root layouts, so each language is sent with its own direction. */
export async function SiteDocument({ locale, children }: SiteDocumentProps) {
  const [company, settings] = await Promise.all([getCompanyProfile(), getSiteSettings()]);

  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className={`${fontVariables} h-full antialiased`}>
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <Providers locale={locale} settings={settings}>
          <Navbar />
          <main className="flex-grow">{children}</main>
          <Footer company={company} />
          <WhatsAppButton phone={company.whatsapp} />
        </Providers>
      </body>
    </html>
  );
}
