# hardhat-merkle-distributor (English)

A deployable ERC20 airdrop distributor secured by a Merkle root.

## Includes
- Solidity contract with bitmaps for efficient claim tracking
- CSV→Merkle builder (root + proofs)
- Claim parameter simulator
- Deploy script and unit test

## Quick Start
```bash
npm i
npm run gen:merkle
npm run build
npm test
TOKEN_ADDRESS=0x... npx hardhat run scripts/deploy.ts --network sepolia
```
