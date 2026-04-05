import { notFound } from "next/navigation";

import PageClient from "./page-client";
import { controlRoomEntityExists } from "@/lib/control-room-entity-cookie";

export default async function RoleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!(await controlRoomEntityExists("roles", id))) {
    notFound();
  }

  return <PageClient />;
}
