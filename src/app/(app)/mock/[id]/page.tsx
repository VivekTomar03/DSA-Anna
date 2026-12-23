import "@/components/workspace/workspace.css";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MockRunner } from "@/components/mock/MockRunner";
import { StatusDot } from "@/components/QuestionTable";
import { pageUser } from "@/lib/auth";
import { builtInQuestions, publicQuestion } from "@/lib/content";
import { isOver, listMocks } from "@/lib/mock";

export const metadata: Metadata = { title: "Mock test" };

export default async function MockPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await pageUser();
  const mock = (await listMocks(user.id)).find((item) => item.id === id);
  if (!mock) notFound();
  const all = await builtInQuestions();
  const questions = mock.slugs.flatMap((slug) => all.filter((question) => question.slug === slug));

  if (!isOver(mock)) {
    return <MockRunner mock={mock} questions={questions.map(publicQuestion)} preferred={user.profile.language} />;
  }

  const solved = questions.filter((question) => mock.results[question.slug]?.solved).length;
  const started = Date.parse(mock.createdAt);

  return (
    <div className="page page-narrow stack-lg">
      <div className="page-head" style={{ marginBottom: 0 }}>
        <div>
          <h1>Test report</h1>
          <p>
            You solved {solved} of {questions.length} in a {mock.durationMin} minute test.
          </p>
        </div>
        <Link href="/mock" className="btn">
          All tests
        </Link>
      </div>
      <div className="ledger-wrap">
        <table className="ledger">
          <thead>
            <tr>
              <th>
                <span className="sr-only">Status</span>
              </th>
              <th>Question</th>
              <th>Tests passed</th>
              <th>At minute</th>
            </tr>
          </thead>
          <tbody>
            {questions.map((question) => {
              const result = mock.results[question.slug];
              return (
                <tr key={question.slug}>
                  <td className="num">
                    <StatusDot status={result?.solved ? "solved" : result ? "tried" : undefined} />
                  </td>
                  <td className="title-cell">
                    <Link href={`/problems/${question.slug}`}>{question.title}</Link>
                  </td>
                  <td className="mono">{result ? `${result.passed}/${result.total}` : "not submitted"}</td>
                  <td className="mono">{result ? Math.ceil((Date.parse(result.submittedAt) - started) / 60_000) : "–"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="muted">Open any question above to practise it with hints.</p>
    </div>
  );
}
