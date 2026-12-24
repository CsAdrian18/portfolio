import type { Metadata } from "next";
import RoomExperienceShell from "@/components/RoomExperienceShell";
import companies from "../../../../../public/room/companies.json";

export const dynamicParams = false;

export async function generateStaticParams() {
  return Object.keys(companies).map((company) => ({ company }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ company: string }>;
}): Promise<Metadata> {
  const { company } = await params;
  const key = company.toLowerCase() as keyof typeof companies;
  const entry = companies[key];
  const displayName = entry?.name || company;
  return {
    title: `Hi, ${displayName} · Adrian Williams' Studio Room`,
    description:
      "Step into Adrian Williams' 3D after-hours studio room: IT, cloud and security work in local government, and building iOS apps, local AI hardware, and Built After 5 after hours.",
  };
}

export default async function RoomCompanyGreetingPage({
  params,
}: {
  params: Promise<{ company: string }>;
}) {
  const { company } = await params;
  return <RoomExperienceShell companySlug={company.toLowerCase()} />;
}
