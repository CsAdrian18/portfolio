import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter, DM_Mono } from "next/font/google";
import "./globals.css";
import portfolioData from "@/content/portfolio.json";

const instrumentSerif = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const dmMono = DM_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#F6F1E7",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://adrian-williams-portfolio.vercel.app"),
  title: portfolioData.meta.siteTitle,
  description: portfolioData.meta.siteDescription,
  keywords: [
    "Adrian Williams",
    "Identity and Access Management",
    "Microsoft Entra ID",
    "Active Directory",
    "Conditional Access",
    "City of Tallahassee",
    "Florida State University",
    "Cyber Criminology",
    "ISC2 Certified in Cybersecurity",
    "Sentinel ID",
    "MajorHub",
    "Tolu Raspberry Pi",
    "Willtech",
    "adriandior1",
  ],
  authors: [{ name: "Adrian Williams", url: "https://github.com/CsAdrian18" }],
  creator: "Adrian Williams",
  openGraph: {
    title: portfolioData.meta.siteTitle,
    description: portfolioData.meta.siteDescription,
    type: "website",
    locale: "en_US",
    siteName: "Adrian Williams — Issue 001",
    images: [
      {
        url: "/og-image.svg",
        width: 1200,
        height: 630,
        alt: "Adrian Williams — Issue 001: Identity, AI, and a little taste.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: portfolioData.meta.siteTitle,
    description: portfolioData.meta.siteDescription,
    images: ["/og-image.svg"],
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
      className={`${instrumentSerif.variable} ${inter.variable} ${dmMono.variable}`}
    >
      <body className="font-sans bg-paper text-espresso antialiased selection:bg-rust selection:text-paper">
        {children}
      </body>
    </html>
  );
}
