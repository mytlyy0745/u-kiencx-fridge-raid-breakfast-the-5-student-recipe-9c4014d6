// Entry for make.fun competition u-kiencx-fridge-raid-breakfast-the-5-student-recipe-9c4014d6.
// Reads entry.txt, enforces the competition gate (UTF-8 text, 1 to 1000 chars,
// not only white space), writes it byte-identical to $MAKEFUN_OUTPUT_DIR/entry.txt
// (default /output/entry.txt), reads the output back and exits non-zero unless
// the bytes match. Node 22, standard library only, deterministic.
import { existsSync, readFileSync, statSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_CHARS = 1000;

const here = dirname(fileURLToPath(import.meta.url));
const entryPath = join(here, "entry.txt");
const input = readFileSync(entryPath);

let text;
try {
  text = new TextDecoder("utf-8", { fatal: true }).decode(input);
} catch {
  console.error("entry.txt is not valid UTF-8");
  process.exit(1);
}

// Improvement B: gate validation is a single named function, called up front
// before any output path is resolved or any directory is created, so a bad
// entry fails fast with a clear per-rule message and nothing is written.
function validateGate(value: string): void {
  if (value.length < 1) {
    console.error("entry.txt is empty; the gate requires 1 to 1000 characters");
    process.exit(1);
  }
  if (value.length > MAX_CHARS) {
    console.error(
      `entry.txt is ${value.length} characters; the gate allows at most ${MAX_CHARS}`,
    );
    process.exit(1);
  }
  if (value.trim().length === 0) {
    console.error("entry.txt must not be only white space");
    process.exit(1);
  }
}
validateGate(text);

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output/entry.txt";
const outPath = resolve(outDir.endsWith("entry.txt") ? outDir : join(outDir, "entry.txt"));

// Improvement A: create the output parent directory if missing, then verify it
// actually exists and is a directory before writing — never assume mkdirSync
// succeeded (e.g. a file may already occupy that path).
const parentDir = dirname(outPath);
mkdirSync(parentDir, { recursive: true });
if (!existsSync(parentDir) || !statSync(parentDir).isDirectory()) {
  console.error(`output parent directory is not a usable directory: ${parentDir}`);
  process.exit(1);
}
writeFileSync(outPath, input);

const back = readFileSync(outPath);
if (!back.equals(input)) {
  console.error("output bytes do not match entry.txt");
  process.exit(1);
}
console.log(`wrote ${input.length} bytes to ${outPath}`);
