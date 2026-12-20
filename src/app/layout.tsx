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
    "Personal portfolio of Adrian Williams. Technical Support Analyst in local government (FL) working in identity & access by day; building iOS apps, local AI hardware, security tools, and Built After 5 after hours.",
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
    title: "Adrian Williams — Desk, After Hours",
    description:
      "Technical Support Analyst in FL by day. Building iOS apps, local AI on Raspberry Pi & ZimaBoard, and Built After 5 after hours.",
    type: "website",
    locale: "en_US",
    siteName: "Adrian Williams",
    images: [
      {
        url: "/scene/desk-night-on-1200.webp",
        width: 1200,
        height: 675,
        alt: "Adrian Williams — Desk, After Hours illustrated workspace",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Adrian Williams — Desk, After Hours",
    description:
      "Technical Support Analyst in FL by day. Building iOS apps, local AI on Raspberry Pi & ZimaBoard, and Built After 5 after hours.",
    images: ["/scene/desk-night-on-1200.webp"],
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
