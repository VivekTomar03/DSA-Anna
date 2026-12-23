# Tech-DSA

DSA interview practice where you **think first, then code**. You explain the problem in your own words, dry run it by hand, then write the code. When you are stuck, **AI Anna** gives one hint at a time and never the whole solution.

AI is optional. Without any API key every step still works, using hand-written explanations and hints.

## What is in it

- **150 questions** listed as Top 20 / Top 50 / Top 150, by topic. The Top 20 are complete with statements, edge-case tests and a four-level hint ladder. The other 130 are listed with their pattern and edge cases; their tests are not written yet.
- **Workspace**: question, then *Understand → Dry run → Code*. Dry run by typing, drawing on a whiteboard, or uploading a photo of your notebook.
- **Editor** (Monaco) for JavaScript, Python and Java, with Run (examples) and Submit (all tests).
- **Your own folders**: add questions from the list, or paste one you were asked in an interview. With AI, it writes the statement, tests and hints and checks the tests by running its own solution (which you never see). Duplicates are refused.
- **Mock test**: five questions against a timer, no hints.
- **Progress**: badges, streak, topic meters. Light and dark themes throughout.

## Quick start

Requirements: Node.js 22.13 or newer. Python 3 and a JDK (17+) only if you want to run those languages.

```bash
npm install
npm run dev
```

Open http://127.0.0.1:3000 and create an account. With no configuration, data is kept in `.data/db.json`.

## Turning AI on

Sign in → **Settings** → paste an API key for Google Gemini, Groq, OpenAI or Anthropic Claude. The key is checked, stored encrypted, and never sent back to the browser. Pick the model and tutor language (Hinglish or English) on the same page. Calls are billed to your own provider account; there is a daily cap (`AI_DAILY_LIMIT`, default 300).

## Configuration

Copy `.env.example` to `.env.local`. Everything is optional in development.

| Variable | Use |
|---|---|
| `MONGODB_URI`, `MONGODB_DB` | Store data in MongoDB instead of the local file |
| `APP_SECRET` | Encrypts API keys and signs sessions. **Required in production** |
| `PYTHON_BIN`, `JAVAC_BIN`, `JAVA_BIN` | Where Python and the JDK are, if not on PATH |
| `JUDGE0_URL`, `JUDGE0_KEY` | Run code on a [Judge0](https://judge0.com) server |
| `ALLOW_LOCAL_RUNNER` | `1` lets a production build run code on its own machine |
| `AI_DAILY_LIMIT` | AI calls per user per day |

`npm run seed` checks every test case against a reference answer. When `MONGODB_URI` is set (in the shell or in `.env.local`) it also loads the questions into the database. The app then serves them from there, so run it again after changing content.

## Running student code

In development, code runs with the Node, Python and Java installed on your computer. JavaScript is started with Node's permission model, which blocks file writes, child processes and workers but not network access. **Python and Java are not sandboxed.** This is why the local runner is off in production: for a public server, set `JUDGE0_URL`.

## Tests

```bash
npm run typecheck
npm run build
npm test
```

The tests use the installed Google Chrome, a separate data folder and a mock AI provider, so they need no API key. Python and Java tests are skipped if those tools are not found. Set the environment variable `SCREENSHOTS=1` to also save screenshots of the main pages to `test-results/screens/`.

## Deploying

1. Set `APP_SECRET`, `MONGODB_URI` and `JUDGE0_URL`.
2. `npm run build && npm start` behind HTTPS.
3. Run `npm run seed` against the production database.

## Layout

```
data/            question content and hand-written help
scripts/         seed, and copying editor/whiteboard files into public/
src/app/         pages and API routes
src/components/  UI
src/lib/         storage, auth, AI providers, code runner, practice rules
tests/e2e/       Playwright tests
```

Product requirements are in [PRD.md](PRD.md) (Hinglish), the question catalogue in [QUESTION-LIST.md](QUESTION-LIST.md), and notes for contributors and coding agents in [AGENTS.md](AGENTS.md).

## Not tested yet

The automated tests do not cover a real MongoDB server, a real Judge0 server, or real calls to the four AI providers.
