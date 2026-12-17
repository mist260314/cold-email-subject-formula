// Cold Email Subject Formula — writes the one-line formula entry.
//
// A subject-line formula only works if it stays short, so the
// checks below mirror the contest rules: single line, no more
// than 180 characters, no more than 25 words.
import * as fs from "node:fs";
import * as path from "node:path";

// Bracketed placeholders show the reader exactly what to swap in;
// the quoted tail is the curiosity hook, receipt included.
const formula =
  '[Their bottleneck] + [one specific number] + "worth a 7-minute look?" — curiosity with a receipt attached.';

const limits = { characters: 180, words: 25 } as const;

function wordTotal(line: string): number {
  const trimmed = line.trim();
  return trimmed === "" ? 0 : trimmed.split(/\s+/).length;
}

function assertUsable(line: string): void {
  if (line.trim().length === 0) throw new Error("formula is empty");
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("formula must fit on one line");
  }
  if (line.length > limits.characters) {
    throw new Error(`formula too long: ${line.length} > ${limits.characters}`);
  }
  if (wordTotal(line) > limits.words) {
    throw new Error(`formula has too many words: ${wordTotal(line)}`);
  }
}

// Collapse any accidental runs of whitespace first; a subject
// formula with double spaces looks broken in an inbox preview.
const normalizedFormula = formula.replace(/\s+/g, " ").trim();
assertUsable(normalizedFormula);
if (!normalizedFormula.includes("?")) {
  throw new Error("formula lost its question hook");
}

// Prefer the runner-supplied directory; /output is the default
// collection point when the variable is not set.
const destinationDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
fs.mkdirSync(destinationDir, { recursive: true });

const destinationFile = path.join(destinationDir, "entry.txt");
fs.writeFileSync(destinationFile, `${normalizedFormula}\n`, "utf8");

console.log(
  `entry.txt written (${normalizedFormula.length} chars, ${wordTotal(normalizedFormula)} words) -> ${destinationFile}`,
);
