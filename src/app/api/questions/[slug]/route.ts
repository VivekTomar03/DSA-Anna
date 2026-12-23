import { route } from "@/lib/api";
import { apiUser } from "@/lib/auth";
import { deleteCustomQuestion } from "@/lib/banks";

/** Only questions you added yourself can be deleted. */
export const DELETE = route(async (_request, { slug }) => {
  const user = await apiUser();
  await deleteCustomQuestion(user.id, slug);
  return { ok: true };
});
