import type { Metadata } from "next";
import { QuestionTable } from "@/components/QuestionTable";
import { listAttempts } from "@/lib/attempts";
import { pageUser } from "@/lib/auth";
import { builtInQuestions, toRow } from "@/lib/content";
import { statusBySlug } from "@/lib/status";

export const metadata: Metadata = { title: "Questions" };

export default async function Questions() {
  const user = await pageUser();
  const [questions, attempts] = await Promise.all([builtInQuestions(), listAttempts(user.id)]);
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Questions</h1>
          <p>Start with the Top 20. Questions marked &quot;soon&quot; are listed but their tests are not written yet.</p>
        </div>
      </div>
      <QuestionTable rows={questions.map(toRow)} status={statusBySlug(attempts)} />
    </div>
  );
}
