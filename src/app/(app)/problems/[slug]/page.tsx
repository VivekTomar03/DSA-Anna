import "@/components/workspace/workspace.css";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Workspace } from "@/components/workspace/Workspace";
import { aiReady } from "@/lib/ai";
import { readAttempt } from "@/lib/attempts";
import { pageUser } from "@/lib/auth";
import { listFolders } from "@/lib/banks";
import { findQuestion, publicQuestion } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const user = await pageUser();
  const question = await findQuestion((await params).slug, user.id);
  return { title: question?.title ?? "Question" };
}

export default async function QuestionPage({ params }: Props) {
  const { slug } = await params;
  const user = await pageUser();
  const question = await findQuestion(slug, user.id);
  if (!question) notFound();

  if (question.status === "draft") {
    return (
      <div className="page page-narrow stack">
        <p className="label">
          {question.topic} · {question.difficulty}
        </p>
        <h1>{question.title}</h1>
        <p className="notice">
          The full statement and test cases for this one are still being written. Meanwhile, here is the pattern and the
          edge cases to think about.
        </p>
        <p>
          Pattern: <strong>{question.pattern}</strong>
        </p>
        <ul>
          {question.edgeCases.map((edge) => (
            <li key={edge}>{edge}</li>
          ))}
        </ul>
        <div>
          <Link href="/problems" className="btn">
            Back to questions
          </Link>
        </div>
      </div>
    );
  }

  const [attempt, folders] = await Promise.all([
    readAttempt(user.id, slug, user.profile.language),
    listFolders(user.id),
  ]);

  return (
    <Workspace
      key={slug}
      question={publicQuestion(question)}
      initial={attempt}
      aiOn={aiReady(user)}
      preferred={user.profile.language}
      folders={folders.map((folder) => ({ id: folder.id, name: folder.name, has: folder.slugs.includes(slug) }))}
    />
  );
}
