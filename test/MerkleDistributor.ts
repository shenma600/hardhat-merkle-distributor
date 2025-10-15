import { expect } from "chai";
import { ethers } from "hardhat";
import keccak256 from 'keccak256';
import { MerkleTree } from 'merkletreejs';

function leaf(index: number, account: string, amount: bigint) {
  const enc = Buffer.concat([
    Buffer.from(index.toString()),
    Buffer.from(account.slice(2).toLowerCase(), 'hex'),
    Buffer.from(amount.toString())
  ]);
  return keccak256(enc);
}

describe("MerkleDistributor", function () {
  it("claims correctly", async function () {
    const [deployer, user] = await ethers.getSigners();
    const TestToken = await ethers.getContractFactory("contracts/test/TestToken.sol:TestToken");
    const token = await TestToken.deploy("Test", "TST");
    await token.waitForDeployment();

    const amount = 1000n;
    const l = leaf(0, await user.getAddress(), amount);
    const tree = new MerkleTree([l], (d: Buffer) => Buffer.from(ethers.keccak256(d).slice(2), 'hex'), { sortPairs: true });
    const root = tree.getHexRoot();

    const Dist = await ethers.getContractFactory("MerkleDistributor");
    const dist = await Dist.deploy(await token.getAddress(), root, await deployer.getAddress());
    await dist.waitForDeployment();

    await token.transfer(await dist.getAddress(), amount);

    const proof = tree.getHexProof(l);
    const distAsUser = dist.connect(user);
    await distAsUser.claim(0, await user.getAddress(), amount, proof);

    expect(await token.balanceOf(await user.getAddress())).to.equal(amount);
    expect(await dist.isClaimed(0)).to.equal(true);
  });
});
