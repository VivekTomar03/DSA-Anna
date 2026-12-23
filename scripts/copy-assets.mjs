// Serves the code editor and whiteboard files from this app instead of a CDN.
// Runs before `dev` and `build`; the copies are not committed.
import { cpSync, existsSync, rmSync, statSync } from "node:fs";

const root = new URL("../", import.meta.url);
const copies = [
  ["node_modules/monaco-editor/min/vs", "public/monaco/vs"],
  ["node_modules/@excalidraw/excalidraw/dist/prod/fonts", "public/excalidraw-assets/fonts"],
];

for (const [from, to] of copies) {
  const source = new URL(from, root);
  const target = new URL(to, root);
  if (!existsSync(source)) {
    console.error(`Missing ${from}. Run npm install first.`);
    process.exit(1);
  }
  // Skip when the copy is already newer than the installed package.
  if (existsSync(target) && statSync(target).mtimeMs >= statSync(source).mtimeMs) continue;
  rmSync(target, { recursive: true, force: true });
  cpSync(source, target, { recursive: true });
  console.log(`Copied ${from} -> ${to}`);
}
