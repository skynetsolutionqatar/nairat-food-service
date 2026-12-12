import { SiteDocument } from "@/components/document/SiteDocument";

export { siteMetadata as metadata } from "@/components/document/siteMetadata";

export default function EnglishRootLayout({ children }: LayoutProps<"/">) {
  return <SiteDocument locale="en">{children}</SiteDocument>;
}
