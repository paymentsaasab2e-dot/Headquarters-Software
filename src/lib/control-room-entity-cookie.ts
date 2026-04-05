import { cookies } from "next/headers";

import {
  type ControlRoomEntityKind,
  CONTROL_ROOM_ENTITY_COOKIE,
  getDefaultControlRoomEntityIndex,
  parseControlRoomEntityIndex,
} from "@/lib/control-room-entity-index";

export async function controlRoomEntityExists(
  kind: ControlRoomEntityKind,
  id: string
) {
  const cookieStore = await cookies();
  const cookieValue = cookieStore.get(CONTROL_ROOM_ENTITY_COOKIE)?.value;
  const index = parseControlRoomEntityIndex(cookieValue) ?? getDefaultControlRoomEntityIndex();

  return index[kind].includes(id);
}
