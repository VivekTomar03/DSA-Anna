import { rmSync } from "node:fs";
import path from "node:path";

export default function globalSetup() {
  // Every run starts with an empty database.
  rmSync(path.join(__dirname, "..", ".data-test"), { recursive: true, force: true });
}
