import { body, route } from "@/lib/api";
import { apiUser } from "@/lib/auth";
import { createMock } from "@/lib/mock";

export const POST = route(async (request) => {
  const user = await apiUser();
  const data = await body(request, 1_000);
  const mock = await createMock(user, data.durationMin === 90 ? 90 : 60);
  return { id: mock.id };
});
