import type { Metadata } from "next";
import RoomExperienceShell from "@/components/RoomExperienceShell";

export const metadata: Metadata = {
  title: "Adrian Williams · Studio Room (After Hours)",
  description:
    "Step into Adrian Williams' 3D after-hours studio room: IT, cloud and security work in local government, and building iOS apps, local AI hardware, and Built After 5 after hours.",
};

export default function RoomPage() {
  return <RoomExperienceShell />;
}
