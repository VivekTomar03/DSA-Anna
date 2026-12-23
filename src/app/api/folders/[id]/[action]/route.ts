import { body, pick, route, text } from "@/lib/api";
import { apiUser } from "@/lib/auth";
import { addManualQuestion, addToFolder, importWithAi, removeFromFolder } from "@/lib/banks";
import { ApiError } from "@/lib/errors";

export const POST = route(async (request, { id, action }) => {
  const user = await apiUser();
  const data = await body(request, 30_000);

  switch (action) {
    case "add":
      await addToFolder(user.id, id, text(data.slug, "Question", 200, 1));
      return { ok: true };
    case "remove":
      await removeFromFolder(user.id, id, text(data.slug, "Question", 200, 1));
      return { ok: true };
    case "import":
      return importWithAi(user, id, {
        title: text(data.title, "Title", 120),
        text: text(data.text, "The question", 6000, 30),
      });
    case "manual":
      return addManualQuestion(user, id, {
        title: text(data.title, "Title", 120, 3),
        statement: text(data.statement, "The question", 6000, 20),
        difficulty: pick(data.difficulty, ["easy", "medium", "hard"] as const, "Difficulty"),
        topic: text(data.topic, "Topic", 40),
        constraints: text(data.constraints, "Constraints", 1000)
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter(Boolean)
          .slice(0, 10),
        functionName: text(data.functionName, "Function name", 60),
        params: text(data.params, "Parameters", 300),
        returnType: text(data.returnType, "Return type", 30),
        tests: text(data.tests, "Test cases", 8000),
      });
    default:
      throw new ApiError(404, "Unknown action.");
  }
});
