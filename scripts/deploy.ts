import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

async function main() {
  const merklePath = path.join(process.cwd(), "build/merkle.json");
  if (!fs.existsSync(merklePath)) throw new Error("build/merkle.json not found. Run `npm run gen:merkle`.");
  const { merkleRoot } = JSON.parse(fs.readFileSync(merklePath, "utf8"));

  const tokenAddress = process.env.TOKEN_ADDRESS;
  if (!tokenAddress) throw new Error("TOKEN_ADDRESS env var required");

  const Distributor = await ethers.getContractFactory("MerkleDistributor");
  const [deployer] = await ethers.getSigners();
  const distributor = await Distributor.deploy(tokenAddress, merkleRoot, await deployer.getAddress());
  await distributor.waitForDeployment();

  console.log("MerkleDistributor deployed at:", await distributor.getAddress());
}

main().catch((e) => { console.error(e); process.exit(1); });
