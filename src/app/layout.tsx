import type { Metadata, Viewport } from "next";
import {
  Instrument_Serif,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
  Gochi_Hand,
} from "next/font/google";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const gochiHand = Gochi_Hand({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-hand",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0E131F",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://portfolio.pages.dev"),
  title: "Adrian Williams — Desk, After Hours",
  description:
    "Personal portfolio of Adrian Williams. IT Systems & Microsoft 365 professional in local government working in identity & access by day; building iOS apps, local AI hardware, security tools, and Built After 5 after hours.",
  keywords: [
    "Adrian Williams",
    "Technical Support Analyst",
    "Identity and Access Management",
    "Microsoft Entra ID",
    "Active Directory",
    "Intune",
    "Conditional Access",
    "Florida State University",
    "Cyber Criminology",
    "ISC2 Certified in Cybersecurity",
    "MajorHub",
    "Tolu Pocket AI",
    "Sentinel ID",
    "Built After 5",
  ],
  authors: [{ name: "Adrian Williams", url: "https://github.com/CsAdrian18" }],
  creator: "Adrian Williams",
  openGraph: {
    title: "Adrian Williams — building after 5",
    description:
      "IT Systems & Microsoft 365 professional by day. Building iOS apps, local AI on Raspberry Pi & ZimaBoard, and Built After 5 after hours.",
    type: "website",
    locale: "en_US",
    siteName: "Adrian Williams",
    images: [
      {
        url: "/scene/og-building-after-5.jpg",
        width: 1200,
        height: 630,
        alt: "Adrian Williams — building after 5",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Adrian Williams — building after 5",
    description:
      "IT Systems & Microsoft 365 professional by day. Building iOS apps, local AI on Raspberry Pi & ZimaBoard, and Built After 5 after hours.",
    images: ["/scene/og-building-after-5.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} ${gochiHand.variable}`}
    >
      <body className="font-sans bg-night text-cream antialiased selection:bg-amber selection:text-night">
        <div className="grain-overlay" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
