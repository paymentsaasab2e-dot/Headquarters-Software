import { notFound } from "next/navigation";

import PageClient from "./page-client";
import { controlRoomEntityExists } from "@/lib/control-room-entity-cookie";

export default async function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!(await controlRoomEntityExists("invoices", id))) {
    notFound();
  }

  return <PageClient />;
}
