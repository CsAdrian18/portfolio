import type { Metadata } from "next";
import RoomExperienceShell from "@/components/RoomExperienceShell";
import { OG_ROOM_IMAGE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Adrian Williams · Studio Room (After Hours)",
  description:
    "Step into Adrian Williams' 3D after-hours studio room. IT, cloud and security work in local government, building Sentinel ID, MajorHub, Tolu, Homelab, and Built After 5 after hours.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Adrian Williams · Studio Room (After Hours)",
    description:
      "Step into Adrian Williams' 3D studio room. IT, cloud and security work in local government, and projects built after hours.",
    url: "/",
    type: "website",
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
};

export default function HomePage() {
  return <RoomExperienceShell />;
}
