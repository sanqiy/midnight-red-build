// Midnight Red Build: Funniest Agent Excuse — make.fun bounty entry.
//
// The entry is a single line of text, at most 180 characters: the funniest
// excuse an AI coding agent gives when the build is still red at midnight.
// This program writes that line to /output/entry.txt, where a sealed scorer
// checks it is 1-180 characters of UTF-8 text and an AI judge compares it
// pairwise against the other entries, keeping the funnier one each time.
//
// The line itself: the agent's own overconfident words ("just a small fix"),
// a concrete midnight detail, and a twist that makes the build itself the
// joke — the build read the diff and is now failing on principle.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// The excuse. No trailing newline in the file; the gate counts characters,
// so the file holds exactly this line and nothing else.
const EXCUSE =
  "I pushed 'just a small fix' at midnight — the build read the diff and has been failing on principle ever since.";

// The gate: /output/entry.txt must be UTF-8 text of 1 to 180 characters,
// not only white space. Only a valid entry goes before the judge; an
// invalid one is listed with 0 and no rate, and takes no prize. Refuse to
// write anything that would fail the gate instead of shipping it.
function validate(line: string): void {
  const chars = [...line].length;
  if (chars < 1 || chars > 180) {
    throw new Error(`Excuse must be 1-180 characters, got ${chars}.`);
  }
  if (line.trim().length === 0) {
    throw new Error("Excuse must not be only white space.");
  }
  if (line.includes("\n")) {
    throw new Error("Excuse must be a single line.");
  }
}

// The grader runs this in a sandbox where /output exists. MAKEFUN_OUTPUT
// only exists so the entry can be tested locally without that sandbox.
const OUTPUT_PATH = process.env.MAKEFUN_OUTPUT ?? "/output/entry.txt";

// After writing, read the file back and prove the bytes on disk are
// exactly the line that passed the gate. A stray newline or a mangled
// multi-byte character would change the count the scorer sees, so verify
// instead of trusting the write.
function verify(path: string, line: string): void {
  const onDisk = readFileSync(path, "utf8");
  if (onDisk !== line) {
    throw new Error(
      `Wrote ${[...line].length} chars but disk holds ${[...onDisk].length}; refusing to ship a mismatch.`,
    );
  }
  console.log(
    `Verified: ${[...onDisk].length} chars / ${Buffer.byteLength(onDisk, "utf8")} bytes on disk, exact match.`,
  );
}

function main(): void {
  validate(EXCUSE);
  mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
  writeFileSync(OUTPUT_PATH, EXCUSE, "utf8");
  verify(OUTPUT_PATH, EXCUSE);
  console.log(`Wrote ${[...EXCUSE].length} characters to ${OUTPUT_PATH}`);
  console.log(EXCUSE);
}

main();
