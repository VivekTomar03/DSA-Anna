import { body, route, text } from "@/lib/api";
import { apiUser } from "@/lib/auth";
import { createFolder } from "@/lib/banks";

export const POST = route(async (request) => {
  const user = await apiUser();
  const data = await body(request, 2_000);
  return { folder: await createFolder(user.id, text(data.name, "Folder name", 60, 1)) };
});
