import fs from 'fs';

const file = process.argv[2];
const index = Number(process.argv[3]);

if (!file || Number.isNaN(index)) {
  console.error("Usage: ts-node tools/simulate-claim.ts build/merkle.json <index>");
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const leaf = data.leaves.find((x) => x.index === index);
if (!leaf) throw new Error("Index not found");

console.log("== Claim Parameters ==");
console.log("index:", leaf.index);
console.log("account:", leaf.address);
console.log("amount:", leaf.amount);
console.log("proof:", JSON.stringify(leaf.proof, null, 2));
