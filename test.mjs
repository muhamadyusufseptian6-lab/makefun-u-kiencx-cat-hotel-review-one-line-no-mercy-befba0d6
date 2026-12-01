// Test suite for the Cat Hotel Review entry generator.
// Runs main.ts twice into scratch folders and checks the output is
// exactly the one review line, byte for byte, every time.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const EXPECTED_LINE =
  "The salmon pâté arrived lukewarm, the bed had a snoring human in it, and housekeeping vacuumed my 4 p.m. sunbeam. Five stars. Rebooked for life.";

const HERE = dirname(fileURLToPath(import.meta.url));
const MAIN_TS = join(HERE, "main.ts");
const SCRATCH = join(tmpdir(), `cat-hotel-check-${process.pid}`);

let checksPassed = 0;

function expect(name, ok) {
  if (!ok) {
    console.error(`FAIL: ${name}`);
    process.exit(1);
  }
  checksPassed += 1;
  console.log(`PASS: ${name}`);
}

function runGenerator(outPath) {
  return spawnSync(process.execPath, [MAIN_TS, outPath], { encoding: "utf8" });
}

mkdirSync(SCRATCH, { recursive: true });
const firstOut = join(SCRATCH, "attempt-one", "entry.txt");
const secondOut = join(SCRATCH, "attempt-two", "entry.txt");

const firstRun = runGenerator(firstOut);
expect("generator exits 0 on the first run", firstRun.status === 0);
expect("first run creates the output file", existsSync(firstOut));

const secondRun = runGenerator(secondOut);
expect("generator exits 0 on the second run", secondRun.status === 0);
expect("second run creates the output file", existsSync(secondOut));

const firstBytes = readFileSync(firstOut);
const secondBytes = readFileSync(secondOut);
expect("two runs produce byte-identical output", firstBytes.equals(secondBytes));

const text = firstBytes.toString("utf8");
expect("output round-trips cleanly as UTF-8", Buffer.from(text, "utf8").equals(firstBytes));
expect(`review line is 1-159 chars (got ${text.length})`, text.length >= 1 && text.length <= 159);
expect("review is a single line with no line breaks", !text.includes("\n") && !text.includes("\r"));
expect("review has no trailing newline", !text.endsWith("\n"));
expect("review equals the exact expected line", text === EXPECTED_LINE);

const mainSource = readFileSync(MAIN_TS, "utf8");
const fromImports = [...mainSource.matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1]);
const bareImports = [...mainSource.matchAll(/import\s+["']([^"']+)["']/g)].map((m) => m[1]);
const everyImport = [...fromImports, ...bareImports];
expect(
  "every import comes from the node: standard library",
  everyImport.length > 0 && everyImport.every((spec) => spec.startsWith("node:")),
);

rmSync(SCRATCH, { recursive: true, force: true });
console.log(`ALL TESTS PASS (${checksPassed} checks)`);
