import { notFound } from "next/navigation";

import PageClient from "./page-client";
import { controlRoomEntityExists } from "@/lib/control-room-entity-cookie";

export default async function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!(await controlRoomEntityExists("leads", id))) {
    notFound();
  }

  return <PageClient />;
}
