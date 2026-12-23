import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddQuestion } from "@/components/folders/AddQuestion";
import { FolderActions, RowActions } from "@/components/folders/FolderActions";
import { StatusDot } from "@/components/QuestionTable";
import { aiReady } from "@/lib/ai";
import { listAttempts } from "@/lib/attempts";
import { pageUser } from "@/lib/auth";
import { listFolders } from "@/lib/banks";
import { builtInQuestions, customQuestions, toRow } from "@/lib/content";
import { VALUE_TYPES } from "@/lib/signature";
import { statusBySlug } from "@/lib/status";
import type { QuestionRow } from "@/lib/types";

export const metadata: Metadata = { title: "Folder" };

export default async function FolderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await pageUser();
  const folder = (await listFolders(user.id)).find((item) => item.id === id);
  if (!folder) notFound();

  const [builtIn, own, attempts] = await Promise.all([
    builtInQuestions(),
    customQuestions(user.id),
    listAttempts(user.id),
  ]);
  const rows = new Map<string, QuestionRow>([...builtIn, ...own].map((question) => [question.slug, toRow(question)]));
  const questions = folder.slugs.map((slug) => rows.get(slug)).filter((row): row is QuestionRow => Boolean(row));
  const status = statusBySlug(attempts);

  return (
    <div className="page stack-lg">
      <div className="page-head" style={{ marginBottom: 0 }}>
        <div>
          <Link href="/folders" className="small">
            <ArrowLeft size={13} aria-hidden /> All folders
          </Link>
          <h1 style={{ marginTop: 6 }}>{folder.name}</h1>
          <p>
            {questions.filter((row) => status[row.slug] === "solved").length} of {questions.length} solved
          </p>
        </div>
        <FolderActions id={folder.id} name={folder.name} />
      </div>

      {questions.length > 0 && (
        <div className="ledger-wrap">
          <table className="ledger">
            <thead>
              <tr>
                <th>
                  <span className="sr-only">Status</span>
                </th>
                <th>Question</th>
                <th>Topic</th>
                <th>Level</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {questions.map((row) => (
                <tr key={row.slug}>
                  <td className="num">
                    <StatusDot status={status[row.slug]} />
                  </td>
                  <td className="title-cell">
                    <Link href={`/problems/${row.slug}`}>{row.title}</Link>
                    {row.custom && (
                      <span className="chip" style={{ marginLeft: 8 }}>
                        yours
                      </span>
                    )}
                  </td>
                  <td>{row.topic}</td>
                  <td>
                    <span className={`diff diff-${row.difficulty}`}>{row.difficulty}</span>
                  </td>
                  <td>
                    <RowActions folderId={folder.id} slug={row.slug} title={row.title} own={row.custom} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <AddQuestion
        folderId={folder.id}
        aiOn={aiReady(user)}
        types={VALUE_TYPES}
        builtIn={builtIn.map(toRow)}
        inFolder={folder.slugs}
      />
    </div>
  );
}
