# Project rules

These are not preferences. A change that breaks one is wrong.

## Product

1. AI Anna never gives a full solution. Keep the server-side guard on every AI reply shown to a student.
2. Tests decide pass or fail, never the AI.
3. AI is optional. Every new AI feature needs a path that works with no key, and a failed AI call must not block the student.
4. The editor opens after the explanation and the dry run are submitted. Neither has to be correct.

## Secrets and data

5. API keys are encrypted at rest, never logged, never returned to the browser.
6. Hidden test cases, expected answers and reference solutions never reach the browser, with one exception: a failed Submit shows its first failing case. Build client question data with `publicQuestion()`.
7. Custom questions, folders and attempts are always filtered by the signed-in user.
8. Expected answers never go into the code harness: compare on the server.
9. The local code runner stays disabled in production unless explicitly allowed. Child processes get a clean environment.
10. Uploaded resumes and notebook photos are not stored.

## Content

11. Statements and test cases are written for this project. Do not copy or scrape another site's text.
12. Every test case must pass `npm run seed`.

## Interface

13. Light and dark themes must both work, including the editor and whiteboard. Use the tokens in `globals.css`, not raw colours. Monaco cannot read CSS variables, so `CodeEditor.tsx` repeats some values: change both together.
14. No CDN requests: fonts, Monaco and Excalidraw assets are served by the app.
15. Keyboard access and visible focus for every control.

## Before saying it is done

16. `npm run typecheck`, `npm run build` and `npm test` pass. Say plainly what was not tested.
