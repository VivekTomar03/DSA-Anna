import { body, route, text } from "@/lib/api";
import { apiUser } from "@/lib/auth";
import { deleteFolder, renameFolder } from "@/lib/banks";

export const PATCH = route(async (request, { id }) => {
  const user = await apiUser();
  const data = await body(request, 2_000);
  return { folder: await renameFolder(user.id, id, text(data.name, "Folder name", 60, 1)) };
});

export const DELETE = route(async (_request, { id }) => {
  const user = await apiUser();
  await deleteFolder(user.id, id);
  return { ok: true };
});
