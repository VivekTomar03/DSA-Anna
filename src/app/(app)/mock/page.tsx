import type { Metadata } from "next";
import Link from "next/link";
import { StartMock } from "@/components/mock/StartMock";
import { pageUser } from "@/lib/auth";
import { isOver, listMocks } from "@/lib/mock";

export const metadata: Metadata = { title: "Mock test" };

export default async function MockList() {
  const user = await pageUser();
  const mocks = await listMocks(user.id);
  const running = mocks.find((mock) => !isOver(mock));

  return (
    <div className="page page-narrow stack-lg">
      <div className="page-head" style={{ marginBottom: 0 }}>
        <div>
          <h1>Mock test</h1>
          <p>Five questions against the clock, picked for your level. No hints and no dry run step, like the real thing.</p>
        </div>
      </div>

      {running ? (
        <p className="notice notice-warn">
          <span>
            You have a test running. <Link href={`/mock/${running.id}`}>Go back to it</Link>.
          </span>
        </p>
      ) : (
        <StartMock />
      )}

      {mocks.length > 0 && (
        <div className="ledger-wrap">
          <table className="ledger">
            <thead>
              <tr>
                <th>Started</th>
                <th>Length</th>
                <th>Solved</th>
                <th>
                  <span className="sr-only">Open</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {mocks.map((mock) => (
                <tr key={mock.id}>
                  <td className="mono">{mock.createdAt.slice(0, 10)}</td>
                  <td>{mock.durationMin} min</td>
                  <td>
                    {Object.values(mock.results).filter((result) => result.solved).length} of {mock.slugs.length}
                  </td>
                  <td>
                    <Link href={`/mock/${mock.id}`}>{isOver(mock) ? "Report" : "Continue"}</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
