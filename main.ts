const fs = require("fs");
const path = require("path");

let input = process.env.INPUT_PATH;
let output = process.env.OUTPUT_PATH;
if (!input) {
  const name = fs.readdirSync("/input")[0];
  input = "/input/" + name;
  output = "/output/" + name.replace(/\.in$/, "") + ".out";
}

// latin1 keeps every byte value intact as one code unit, so line
// comparison and re-encoding are byte-exact for any input bytes.
const text = fs.readFileSync(input).toString("latin1");
const lines = text.split("\n");
if (text.endsWith("\n")) lines.pop();

// Scan backwards: the first time a line is seen from the end is its
// last occurrence. One Set pass, then reverse the (much shorter) kept
// list back into last-occurrence order. Benchmarked faster than a
// two-pass Map on 2M lines.
const seen = new Set();
const kept = [];
for (let i = lines.length - 1; i >= 0; i--) {
  const line = lines[i];
  if (!seen.has(line)) {
    seen.add(line);
    kept.push(line);
  }
}
kept.reverse();

fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, kept.length && text ? kept.join("\n") + "\n" : "", "latin1");
