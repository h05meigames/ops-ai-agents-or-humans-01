import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The harness/grader may run with a custom output directory via
// MAKEFUN_OUTPUT_DIR. Respect it when set; fall back to /output.
// Previously the path was hardcoded to /output, so a custom output dir
// was silently ignored and the entry never landed where the grader looked.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR?.trim() || "/output";
const entryPath = join(outputDir, "entry.txt");

// One original line: by the end of 2027, AI agents out-earn humans —
// the mechanism is hiring speed: one prompt deploys a thousand agents
// before lunch, faster than any human workforce can onboard.
const line =
  "By the end of 2027, AI agents will out-earn humans: one prompt hires a thousand of them before lunch, and no human workforce on Earth onboards that fast.";

// The bounty requires a 1–280 character line. Count Unicode code points
// (not UTF-16 units or bytes) so multi-byte characters count once, and fail
// loudly instead of writing an out-of-range entry.
const codePoints = [...line].length;
if (codePoints < 1 || codePoints > 280) {
  throw new Error(`line must be 1–280 code points, got ${codePoints}`);
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(entryPath, line, "utf8");
chmodSync(entryPath, 0o644);

// Verify what actually landed on disk, not just the string in memory:
// the grader reads the file, so read it back and assert it is byte-for-byte
// the validated line — one line, no trailing newline.
const written = readFileSync(entryPath, "utf8");
if (written !== line) {
  throw new Error("entry.txt differs from the validated line");
}
if (written.includes("\n")) {
  throw new Error("entry.txt must be exactly one line");
}
