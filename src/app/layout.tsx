import type { Metadata, Viewport } from "next";
import {
  Instrument_Serif,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
  Gochi_Hand,
} from "next/font/google";
import { OG_ROOM_IMAGE, SITE_URL } from "@/lib/site";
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
  themeColor: "#080C15",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Adrian Williams · Studio Room (After Hours)",
  description:
    "Interactive 3D studio room and portfolio of Adrian Williams. IT, cloud and security work in local government, building identity tools, iOS apps, local AI hardware, and Built After 5 after hours.",
  alternates: {
    canonical: "/",
  },
  keywords: [
    "Adrian Williams",
    "Technical Support Analyst",
    "Identity and Access Management",
    "Microsoft Entra ID",
    "Active Directory",
    "Intune",
    "Conditional Access",
    "Cyber Criminology",
    "ISC2 Certified in Cybersecurity",
    "Sentinel ID",
    "MajorHub",
    "Tolu",
    "Built After 5",
  ],
  authors: [{ name: "Adrian Williams", url: "https://github.com/CsAdrian18" }],
  creator: "Adrian Williams",
  openGraph: {
    title: "Adrian Williams · Studio Room (After Hours)",
    description:
      "Step into Adrian Williams' 3D studio room. IT, cloud and security work in local government, and projects built after hours.",
    url: "/",
    type: "website",
    locale: "en_US",
    siteName: "Adrian Williams",
    images: [
      {
        url: OG_ROOM_IMAGE,
        width: 1200,
        height: 630,
        alt: "Adrian Williams' 3D after-hours studio room",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Adrian Williams · Studio Room (After Hours)",
    description:
      "Step into Adrian Williams' 3D studio room. IT, cloud and security work in local government, and projects built after hours.",
    images: [OG_ROOM_IMAGE],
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
