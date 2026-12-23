import { Folder } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { NewFolder } from "@/components/folders/NewFolder";
import { listAttempts } from "@/lib/attempts";
import { pageUser } from "@/lib/auth";
import { listFolders } from "@/lib/banks";
import { customQuestions } from "@/lib/content";

export const metadata: Metadata = { title: "My folders" };

export default async function Folders() {
  const user = await pageUser();
  const [folders, own, attempts] = await Promise.all([
    listFolders(user.id),
    customQuestions(user.id),
    listAttempts(user.id),
  ]);
  const solved = new Set(attempts.filter((attempt) => attempt.solved).map((attempt) => attempt.slug));
  const filed = new Set(folders.flatMap((folder) => folder.slugs));
  const loose = own.filter((question) => !filed.has(question.slug));

  return (
    <div className="page stack-lg">
      <div className="page-head" style={{ marginBottom: 0 }}>
        <div>
          <h1>My folders</h1>
          <p>Your own question banks: questions from the list, or ones you were asked in interviews.</p>
        </div>
        <NewFolder />
      </div>

      {folders.length === 0 ? (
        <p className="notice">No folders yet. Make one, then add a question to it.</p>
      ) : (
        <div className="folder-grid">
          {folders.map((folder) => {
            const done = folder.slugs.filter((slug) => solved.has(slug)).length;
            return (
              <Link key={folder.id} href={`/folders/${folder.id}`} className="folder-card">
                <h3>
                  <Folder size={17} aria-hidden /> {folder.name}
                </h3>
                <div className="meter" aria-hidden>
                  <span style={{ width: `${folder.slugs.length ? (done / folder.slugs.length) * 100 : 0}%` }} />
                </div>
                <span className="label">
                  {done} of {folder.slugs.length} solved
                </span>
              </Link>
            );
          })}
        </div>
      )}

      {loose.length > 0 && (
        <section className="stack">
          <h2>Your questions that are in no folder</h2>
          <ul>
            {loose.map((question) => (
              <li key={question.slug}>
                <Link href={`/problems/${question.slug}`}>{question.title}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
