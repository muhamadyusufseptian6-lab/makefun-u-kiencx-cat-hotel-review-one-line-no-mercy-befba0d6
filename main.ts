// Cat Hotel Review: One Line, No Mercy.
// A tiny deterministic generator: its whole job is to place one exact
// review line into a file. No network, no clock, no randomness, no
// environment reads — the same bytes come out on every single run.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const REVIEW_LINE =
  "The salmon pâté arrived lukewarm, the bed had a snoring human in it, and housekeeping vacuumed my 4 p.m. sunbeam. Five stars. Rebooked for life.";

// Where the review lands when no output path is given on the command line.
const DEFAULT_OUTPUT_PATH = "/output/entry.txt";

function writeReview(targetPath: string): void {
  mkdirSync(dirname(targetPath), { recursive: true });
  writeFileSync(targetPath, REVIEW_LINE, "utf8");
}

function main(): void {
  const targetPath = process.argv[2] || DEFAULT_OUTPUT_PATH;
  writeReview(targetPath);
}

main();
