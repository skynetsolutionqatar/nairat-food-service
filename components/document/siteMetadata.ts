import type { Metadata } from "next";

export const siteMetadata: Metadata = {
  metadataBase: new URL("https://nairatfoodservices.com"),
  title: {
    default: "Nairat Food Services — Fresh Fruit and Vegetable Importer & Distributor Qatar",
    template: "%s | Nairat Food Services",
  },
  description:
    "One of Qatar’s leading fresh fruit and vegetable importers, distributors, and cold-chain logistics partners for retail, wholesale, and foodservice.",
  openGraph: {
    type: "website",
    locale: "en_US",
    alternateLocale: ["ar_QA"],
    url: "https://nairatfoodservices.com",
    siteName: "Nairat Food Services",
    title: "Nairat Food Services — Fresh Fruit and Vegetable Importer & Distributor Qatar",
    description:
      "One of Qatar’s leading fresh fruit and vegetable importers, distributors, and cold-chain logistics partners for retail, wholesale, and foodservice.",
  },
  alternates: {
    canonical: "/",
    languages: {
      en: "/",
      ar: "/ar",
    },
  },
  twitter: {
    card: "summary_large_image",
    title: "Nairat Food Services — Fresh Fruit and Vegetable Importer & Distributor Qatar",
    description:
      "One of Qatar’s leading fresh fruit and vegetable importers, distributors, and cold-chain logistics partners for retail, wholesale, and foodservice.",
  },
};
