import { ArrowRight, Award, Info } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { aiReady } from "@/lib/ai";
import { listAttempts } from "@/lib/attempts";
import { pageUser } from "@/lib/auth";
import { builtInQuestions } from "@/lib/content";
import { computeProgress } from "@/lib/progress";
import { today } from "@/lib/today";

export const metadata: Metadata = { title: "Dashboard" };

const WEEKS = 16;

/** Week columns, Monday at the top, ending with the current week. */
function activityDays(end: string): { day: string; blank: boolean }[] {
  const last = new Date(`${end}T00:00:00Z`);
  const weekday = (last.getUTCDay() + 6) % 7;
  const start = new Date(last);
  start.setUTCDate(last.getUTCDate() - weekday - (WEEKS - 1) * 7);
  return Array.from({ length: WEEKS * 7 }, (_, i) => {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + i);
    return { day: date.toISOString().slice(0, 10), blank: date > last };
  });
}

export default async function Dashboard() {
  const user = await pageUser();
  const [questions, attempts, day] = await Promise.all([builtInQuestions(), listAttempts(user.id), today()]);
  const progress = computeProgress(attempts, questions, day);

  const solved = new Set(progress.solvedSlugs);
  const tried = new Set(attempts.filter((a) => !a.solved && (a.submissions || a.understanding.tries)).map((a) => a.slug));
  const top20 = questions.filter((q) => q.banks.includes("top20"));
  const resume = attempts
    .filter((a) => !a.solved && tried.has(a.slug))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .map((a) => questions.find((q) => q.slug === a.slug))
    .find(Boolean);
  const next = resume ?? top20.find((q) => !solved.has(q.slug)) ?? questions.find((q) => q.status === "ready" && !solved.has(q.slug));
  const active = new Set(progress.activeDays);
  const top20Solved = top20.filter((q) => solved.has(q.slug)).length;

  return (
    <div className="page stack-lg">
      <div className="page-head" style={{ marginBottom: 0 }}>
        <div>
          <h1>Hi {user.name.split(" ")[0]}</h1>
          <p>
            {next
              ? resume
                ? `You were on ${next.title}.`
                : `Next up: ${next.title}.`
              : "You have solved every question that is ready. Well done."}
          </p>
        </div>
        {next && (
          <Link href={`/problems/${next.slug}`} className="btn btn-primary btn-lg">
            {resume ? "Continue" : "Solve it"} <ArrowRight size={16} aria-hidden />
          </Link>
        )}
      </div>

      {!aiReady(user) && (
        <p className="notice">
          <Info size={16} aria-hidden />
          <span>
            AI is off, and everything still works with built-in hints. <Link href="/settings">Add your API key</Link> if
            you want AI Anna to read your explanation, dry run and code.
          </span>
        </p>
      )}

      <section className="stats" aria-label="Summary">
        <div className="stat">
          <p className="label">Solved</p>
          <p className="stat-value">
            {progress.solved} <small>of {progress.total}</small>
          </p>
          <p className="stat-note">{progress.customSolved} more from your own questions</p>
        </div>
        <div className="stat">
          <p className="label">Top 20</p>
          <p className="stat-value">
            {top20Solved} <small>of {top20.length}</small>
          </p>
          <p className="stat-note">The must-solve set</p>
        </div>
        <div className="stat">
          <p className="label">Streak</p>
          <p className="stat-value">
            {progress.streak} <small>{progress.streak === 1 ? "day" : "days"}</small>
          </p>
          <p className="stat-note">{progress.activeDays.length} active {progress.activeDays.length === 1 ? "day" : "days"} in all</p>
        </div>
        <div className="stat">
          <p className="label">Level</p>
          <p className="stat-value" style={{ textTransform: "capitalize" }}>
            {user.profile.level}
          </p>
          <p className="stat-note">
            <Link href="/profile">Change it</Link>
          </p>
        </div>
      </section>

      <div className="columns">
        <div className="stack-lg">
          <section className="panel">
            <div className="panel-head">
              <h2>Top 20</h2>
              <Link href="/problems" className="small">
                All questions
              </Link>
            </div>
            <div className="panel-body">
              <div className="cells">
                {top20.map((question, i) => (
                  <Link
                    key={question.slug}
                    href={`/problems/${question.slug}`}
                    className="cell"
                    data-state={
                      solved.has(question.slug)
                        ? "solved"
                        : next?.slug === question.slug
                          ? "next"
                          : tried.has(question.slug)
                            ? "tried"
                            : undefined
                    }
                    title={`${question.title}${solved.has(question.slug) ? " (solved)" : ""}`}
                    aria-label={`${question.title}${solved.has(question.slug) ? ", solved" : ""}`}
                  >
                    {i}
                  </Link>
                ))}
              </div>
              <p className="hint-text" style={{ marginTop: 10 }}>
                Each cell is one question, counted from 0 like an array. Filled means solved.
              </p>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>Progress by difficulty</h2>
            </div>
            <div className="panel-body stack">
              {(["easy", "medium", "hard"] as const).map((level) => {
                const { solved: done, total } = progress.byDifficulty[level];
                return (
                  <div className="meter-row" key={level}>
                    <span className={`diff diff-${level}`}>{level}</span>
                    <div className="meter" role="meter" aria-label={`${level} solved`} aria-valuenow={done} aria-valuemin={0} aria-valuemax={total}>
                      <span style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
                    </div>
                    <span>
                      {done}/{total}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>Progress by topic</h2>
            </div>
            <div className="panel-body stack">
              {progress.byTopic.map(({ topic, solved: done, total }) => (
                <div className="meter-row" key={topic}>
                  <span>{topic}</span>
                  <div className="meter" role="meter" aria-label={`${topic} solved`} aria-valuenow={done} aria-valuemin={0} aria-valuemax={total}>
                    <span style={{ width: `${(done / total) * 100}%` }} />
                  </div>
                  <span>
                    {done}/{total}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="stack-lg">
          <section className="panel">
            <div className="panel-head">
              <h2>Last {WEEKS} weeks</h2>
            </div>
            <div className="panel-body">
              <div className="activity" role="img" aria-label={`${progress.activeDays.length} days with an accepted solution`}>
                {activityDays(day).map((item) => (
                  <span key={item.day} data-on={active.has(item.day)} data-blank={item.blank} title={item.day} />
                ))}
              </div>
              <p className="hint-text" style={{ marginTop: 10 }}>
                A filled square is a day you got a solution accepted.
              </p>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>Badges</h2>
              <span className="label">
                {progress.badges.filter((b) => b.earned).length} of {progress.badges.length}
              </span>
            </div>
            <div className="panel-body badges">
              {progress.badges.map((badge) => (
                <div className="badge" key={badge.id} data-earned={badge.earned}>
                  <Award size={18} aria-hidden />
                  <div>
                    <strong>{badge.title}</strong>
                    <span>{badge.earned ? "Earned" : `${badge.detail} (${badge.progress}/${badge.goal})`}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
