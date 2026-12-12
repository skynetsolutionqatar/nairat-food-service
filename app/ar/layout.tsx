import { SiteDocument } from "@/components/document/SiteDocument";

export { siteMetadata as metadata } from "@/components/document/siteMetadata";

export default function ArabicRootLayout({ children }: LayoutProps<"/ar">) {
  return <SiteDocument locale="ar">{children}</SiteDocument>;
}
