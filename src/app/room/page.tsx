import type { Metadata } from "next";
import RoomLegacyRedirect from "@/components/RoomLegacyRedirect";

export const metadata: Metadata = {
  title: "Redirecting · Adrian Williams",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function LegacyRoomRedirectPage() {
  return <RoomLegacyRedirect />;
}
