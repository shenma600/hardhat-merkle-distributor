import fs from 'fs';
import { parse } from 'csv-parse/sync';
import keccak256 from 'keccak256';
import { MerkleTree } from 'merkletreejs';

// CSV: index(optional),address,amount
const input = process.argv[2];
if (!input) {
  console.error("Usage: ts-node tools/generate-merkle.ts data/airdrop.csv");
  process.exit(1);
}

const csv = fs.readFileSync(input, 'utf8');
const rows = parse(csv, { columns: true, skip_empty_lines: true, trim: true });

const normalized = rows.map((r, i) => ({
  index: r.index !== undefined && r.index !== "" ? Number(r.index) : i,
  address: r.address,
  amount: BigInt(r.amount).toString()
}));

function leaf(r) {
  const enc = Buffer.concat([
    Buffer.from(r.index.toString()),
    Buffer.from(r.address.slice(2).toLowerCase(), 'hex'),
    Buffer.from(BigInt(r.amount).toString())
  ]);
  return keccak256(enc);
}

const leaves = normalized.map(leaf);
const tree = new MerkleTree(leaves, keccak256, { sortPairs: true });
const root = "0x" + tree.getRoot().toString('hex');

const proofs = normalized.map((r) => ({
  index: r.index,
  address: r.address,
  amount: r.amount,
  proof: tree.getHexProof(leaf(r))
}));

fs.mkdirSync("build", { recursive: true });
fs.writeFileSync("build/merkle.json", JSON.stringify({ merkleRoot: root, leaves: proofs }, null, 2));
console.log("Wrote build/merkle.json with root:", root);
