// SPDX-License-Identifier: MIT
// Reverse the lines of a file byte-for-byte using only node:fs and node:path.
// All line endings are treated as LF (0x0A). No other characters are special.
// The program operates on Buffers to avoid any text decoding.
//
// Grader mode (no CLI argument): reads the sole *.in file from /input,
// writes the transformed bytes to /output/<id>.out where <id> is the basename without .in.
// Brief mode (first argument is a path): reads that file, writes the result to stdout.
//
// No network, no child processes, no other imports.
const fs = require('node:fs');
const path = require('node:path');

function reverseLines(buffer) {
  // Empty input must give empty output
  if (buffer.length === 0) {
    return Buffer.alloc(0);
  }

  // Find all positions of LF (0x0A)
  const offsets = [];
  let pos = 0;
  while ((pos = buffer.indexOf(0x0A, pos)) !== -1) {
    offsets.push(pos);
    pos += 1; // move past the found byte
  }

  // Build array of line ranges: {start, end}
  const lines = [];
  for (let i = 0; i < offsets.length; i++) {
    const start = i === 0 ? 0 : offsets[i - 1] + 1;
    const end = offsets[i]; // exclusive
    lines.push({ start, end });
  }

  // If the file does not end with LF, add the last line that goes to buffer.length
  if (
    offsets.length === 0 ||
    offsets[offsets.length - 1] !== buffer.length - 1
  ) {
    const start = offsets.length === 0 ? 0 : offsets[offsets.length - 1] + 1;
    const end = buffer.length; // exclusive
    lines.push({ start, end });
  }

  // Compute size of output: every input byte stays, and the reversed file
  // always ends with a single LF. If the input already ends with LF, none is
  // added; otherwise the output is one byte longer.
  const lastByte = buffer[buffer.length - 1];
  const outSize = lastByte === 0x0A ? buffer.length : buffer.length + 1;
  const out = Buffer.alloc(outSize);
  let outPos = 0;

  // Copy lines in reverse order
  for (let li = lines.length - 1; li >= 0; li--) {
    const { start, end } = lines[li];
    const len = end - start;
    if (len > 0) {
      buffer.copy(out, outPos, start, end);
      outPos += len;
    }
    // Append a single LF byte
    out[outPos++] = 0x0A;
  }

  return out;
}

function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    // Grader mode
    const inputDir = '/input';
    const files = fs.readdirSync(inputDir);
    const inFile = files.find((f) => f.endsWith('.in'));
    if (!inFile) {
      console.error('No .in file found in /input');
      process.exit(1);
    }
    const filePath = path.join(inputDir, inFile);
    const data = fs.readFileSync(filePath);
    const result = reverseLines(data);
    const outDir = '/output';
    const id = inFile.slice(0, -3); // remove .in
    const outPath = path.join(outDir, `${id}.out`);
    fs.writeFileSync(outPath, result);
  } else {
    // Brief mode: read file and write to stdout
    const filePath = args[0];
    const data = fs.readFileSync(filePath);
    const result = reverseLines(data);
    process.stdout.write(result);
  }
}

if (require.main === module) {
  main();
}
