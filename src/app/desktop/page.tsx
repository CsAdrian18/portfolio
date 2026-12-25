import type { Metadata } from "next";
import FullScreenDeskApp from "@/components/FullScreenDeskApp";
import { OG_ROOM_IMAGE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Adrian Williams · Desktop & Projects",
  description:
    "Interactive desktop portfolio of Adrian Williams: Sentinel ID, MajorHub, Tolu, Homelab, Willtech site, Built After 5, About, Résumé, and Contact.",
  alternates: {
    canonical: "/desktop/",
  },
  openGraph: {
    title: "Adrian Williams · Desktop & Projects",
    description:
      "Project write-ups, screenshots, About, Résumé, and Contact on Adrian Williams' studio desktop.",
    url: "/desktop/",
    type: "website",
    images: [
      {
        url: OG_ROOM_IMAGE,
        width: 1200,
        height: 630,
        alt: "Adrian Williams' after-hours studio room",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Adrian Williams · Desktop & Projects",
    description:
      "Project write-ups, screenshots, About, Résumé, and Contact on Adrian Williams' studio desktop.",
    images: [OG_ROOM_IMAGE],
  },
};

export default function DesktopPage() {
  return <FullScreenDeskApp />;
}
