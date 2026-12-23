import "./landing.css";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { currentUser } from "@/lib/auth";

// The student's own dry run of "second largest value", with one wrong row.
const TRACE = [
  { i: 0, x: 7, largest: 7, second: "–" },
  { i: 1, x: 3, largest: 7, second: "3" },
  { i: 2, x: 9, largest: 9, second: "7" },
  { i: 3, x: 9, largest: 9, second: "9", wrong: true },
  { i: 4, x: 4, largest: 9, second: "9" },
];

export default async function Landing() {
  const user = await currentUser();
  const start = user ? "/dashboard" : "/login?new=1";

  return (
    <>
      <header className="landing-top">
        <Logo />
        <div className="row">
          <ThemeToggle />
          <Link href={user ? "/dashboard" : "/login"} className="btn">
            {user ? "Open dashboard" : "Sign in"}
          </Link>
        </div>
      </header>

      <main>
        <section className="hero">
          <div>
            <p className="label">DSA interview practice</p>
            <h1>
              <span className="marked">Think</span> first.
              <br />
              Then code.
            </h1>
            <p className="hero-lead">
              Explain the problem in your own words, dry run it by hand, then write the code. When you are stuck, AI Anna
              gives one hint at a time and never the answer.
            </p>
            <div className="hero-actions">
              <Link href={start} className="btn btn-primary btn-lg">
                Start practising <ArrowRight size={16} aria-hidden />
              </Link>
              <a href="#how" className="btn btn-lg">
                How it works
              </a>
            </div>
            <p className="muted small">
              Works without AI. Add your own Gemini, Groq, OpenAI or Claude key for a tutor that reads your work.
            </p>
          </div>

          <figure className="trace" aria-label="Example of a dry run with feedback">
            <div className="trace-head">
              <span className="label">Dry run · second largest value</span>
              <span className="label">JavaScript</span>
            </div>
            <div className="trace-input" aria-label="Input 7, 3, 9, 9, 4">
              {[7, 3, 9, 9, 4].map((value, i) => (
                <span key={i} data-mark={i === 3}>
                  {value}
                </span>
              ))}
            </div>
            <table>
              <thead>
                <tr>
                  <th>i</th>
                  <th>x</th>
                  <th>largest</th>
                  <th>second</th>
                </tr>
              </thead>
              <tbody>
                {TRACE.map((row) => (
                  <tr key={row.i} data-wrong={row.wrong}>
                    <td>{row.i}</td>
                    <td>{row.x}</td>
                    <td>{row.largest}</td>
                    <td>{row.second}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <figcaption className="trace-note">
              <span className="anna-mark" aria-hidden>
                A
              </span>
              <p>
                Row i = 3 dhyan se dekho. 9 do baar aaya hai, toh kya &quot;second largest&quot; sach me 9 hai? Largest ke
                barabar value aaye toh aapka rule kya karta hai?
              </p>
            </figcaption>
          </figure>
        </section>

        <section className="band" id="how">
          <div className="band-inner">
            <h2>Every question goes the way an interview does</h2>
            <p className="band-lead">You talk through it before you type. The editor opens after your dry run.</p>
            <ol className="flow">
              <li>
                <h3>Say what you understood</h3>
                <p>Input, output and rules, in your words. Type it or speak it.</p>
              </li>
              <li>
                <h3>Dry run it yourself</h3>
                <p>On the whiteboard, as text, or a photo of your notebook.</p>
              </li>
              <li>
                <h3>Write the code</h3>
                <p>JavaScript, Python or Java, checked against edge cases.</p>
              </li>
              <li>
                <h3>Review</h3>
                <p>See the target time and space complexity once you pass.</p>
              </li>
            </ol>
          </div>
        </section>

        <section className="band">
          <div className="band-inner split">
            <div>
              <h2>Stuck? Climb one rung at a time</h2>
              <p className="band-lead">
                A teacher does not hand you the answer. Each hint says a little more, and you stop as soon as you can carry
                on alone.
              </p>
            </div>
            <ul className="rungs">
              <li>
                <b>1</b>
                <div>
                  <strong>A nudge</strong>
                  <span>A question that points you in the right direction.</span>
                </div>
              </li>
              <li>
                <b>2</b>
                <div>
                  <strong>The idea</strong>
                  <span>Which approach fits, and why.</span>
                </div>
              </li>
              <li>
                <b>3</b>
                <div>
                  <strong>A walkthrough</strong>
                  <span>The idea on a small example.</span>
                </div>
              </li>
              <li>
                <b>4</b>
                <div>
                  <strong>One line</strong>
                  <span>The trickiest line, explained. Never more than that.</span>
                </div>
              </li>
            </ul>
          </div>
        </section>

        <section className="band">
          <div className="band-inner">
            <h2>Practice sets</h2>
            <div className="sets">
              <div>
                <b>20</b>
                <p>Must-solve questions, ready now with hidden edge cases.</p>
              </div>
              <div>
                <b>50</b>
                <p>The next tier. Listed now, tests still being written.</p>
              </div>
              <div>
                <b>150</b>
                <p>The full interview list by topic, so you can plan ahead.</p>
              </div>
              <div>
                <b>+ yours</b>
                <p>Paste a question you were asked and keep it in your own folder.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-foot band">
        <span>Tech-DSA</span>
        <span>Hints, not answers.</span>
      </footer>
    </>
  );
}
