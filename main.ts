// Umbrella one-line entry runner.
// Reads entry.txt from its own directory, validates it against the
// bounty's gate cap, and writes it to the output directory.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const CAP_BYTES = 280;

function entryPath(): string {
  const here = dirname(process.argv[1]);
  return join(here, "entry.txt");
}

function readLine(file: string): string {
  if (!existsSync(file)) {
    console.error("missing " + file + ", nothing to submit");
    process.exit(1);
  }
  const raw = readFileSync(file, "utf8");
  return raw.replace(/\r?\n$/, "");
}

function validate(line: string): void {
  if (line.trim() === "") {
    console.error("entry is blank, refusing to ship whitespace");
    process.exit(1);
  }
  const size = Buffer.byteLength(line, "utf8");
  if (size > CAP_BYTES) {
    console.error("entry is " + size + " bytes, gate allows " + CAP_BYTES + ", cut it down");
    process.exit(1);
  }
  console.log("entry ok, " + size + " bytes of " + CAP_BYTES + " allowed");
}

function main(): void {
  const line = readLine(entryPath());
  validate(line);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ? resolve(process.env.MAKEFUN_OUTPUT_DIR) : "/output";
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, "entry.txt");
  writeFileSync(target, line + "\n", "utf8");
  console.log("wrote " + Buffer.byteLength(line + "\n", "utf8") + " bytes to " + target);
}

main();
