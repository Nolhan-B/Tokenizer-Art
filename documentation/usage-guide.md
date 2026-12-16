# Usage guide

Everything needed to deploy, mint and display a TokenizeArt 42 NFT from scratch.

## 0. Prerequisites

| Need | Why | Where |
|---|---|---|
| Node.js ≥ 18 and npm | run Hardhat and the scripts | https://nodejs.org |
| A **testnet-only** wallet (MetaMask) | owns the contract and pays gas | https://metamask.io |
| Test BNB | gas on BSC Testnet | https://www.bnbchain.org/en/testnet-faucet (or any free faucet) |
| A Pinata account and JWT | pin files on IPFS | https://app.pinata.cloud → *API Keys* |

> Use a wallet created **only** for testnets: its private key is stored in local `.env`
> files. Never use a wallet holding real funds.

**Add BSC Testnet to MetaMask**: *Networks → Add network manually*

| Field | Value |
|---|---|
| Network name | BNB Smart Chain Testnet |
| RPC URL | `https://data-seed-prebsc-1-s1.bnbchain.org:8545` |
| Chain ID | `97` |
| Currency symbol | `tBNB` |
| Block explorer | `https://testnet.bscscan.com` |

Export the private key: *Account details → Show private key*.

## 1. Configure secrets

```bash
cp deployment/.env.example deployment/.env   # PRIVATE_KEY=0x...
cp mint/.env.example mint/.env               # PRIVATE_KEY=0x... (same wallet), PINATA_JWT=...
```

Both `.env` files are git-ignored: they never end up in the repository.

## 2. Compile, test and deploy the contract (`deployment/`)

```bash
cd deployment
npm install
npm run compile        # compiles code/TokenizeArt42.sol (deployment/contracts → ../code)
npm test               # 7 unit tests on a local in-memory chain
npm run deploy         # deploys on BSC Testnet
```

The deploy script prints the contract address and saves it in
`deployment/deployments/bscTestnet.json`; the mint scripts read it from there.

Other networks: `npm run deploy:sepolia`, or for a rehearsal on a local chain:

```bash
npx hardhat node                                         # terminal 1 (keep it open)
npx hardhat run scripts/deploy.js --network localhost    # terminal 2
```

Optional, publish the verified source on the explorer (needs `ETHERSCAN_API_KEY`):

```bash
npx hardhat verify --network bscTestnet <contract address> <owner address>
```

## 3. Upload the artwork to IPFS (`mint/`)

```bash
cd mint
npm install
npm run render     # (optional) re-renders assets/nft42.svg → assets/nft42.png
npm run upload     # uploads the PNG, then the metadata JSON, to IPFS
```

Output: the image CID, the metadata CID, and the **token URI** `ipfs://<metadata CID>`,
saved in `mint/metadata/ipfs.json`. The generated metadata is in `mint/metadata/nft42.json`:

```json
{
  "name": "Orbit 42",
  "description": "Orbit 42 — the number 42 in neon, ...",
  "image": "ipfs://<image CID>",
  "artist": "nbilyj",
  "attributes": [{ "trait_type": "Artist", "value": "nbilyj" }, ...]
}
```

## 4. Mint

```bash
npm run mint                                   # mints to the owner wallet, with the uploaded URI
npm run mint -- --to 0xRecipient               # mints to another address
npm run mint -- --uri ipfs://<CID>             # with an explicit metadata URI
npm run mint -- --network sepolia              # on another network
npm run mint -- --contract 0xContractAddress   # on a specific contract
```

The script checks that the wallet is the contract owner, sends the transaction, waits for
the confirmation and prints the new token id and its `ownerOf`.

### On-chain mint (bonus)

```bash
npm run mint -- --onchain
npm run show -- --token 2
```

The metadata and the SVG image are stored in the contract itself: no IPFS needed.

## 5. Show the NFT, its metadata and its owner

```bash
npm run show -- --token 1
```

Prints the collection, `ownerOf(1)`, `tokenURI(1)`, and the metadata read from IPFS
(name, **artist**, description, image link). No private key needed.

**In MetaMask**: switch to BSC Testnet → *NFTs* tab → *Import NFT* → contract address and
token id `1`. The image is loaded from IPFS.

**On the explorer**: `https://testnet.bscscan.com/address/<contract>` → *Read Contract* →
`ownerOf` with `tokenId = 1`.

## 6. Common errors

| Message | Cause / fix |
|---|---|
| `PRIVATE_KEY is not set` | create the `.env` file (step 1) |
| `Deployer has no funds` / `not enough funds` | get test BNB from a faucet |
| `no deployment found for bscTestnet` | run `npm run deploy` first, or pass `--contract` |
| `contract ABI not found` | run `npm run compile` in `deployment/` |
| `... is not the contract owner` | only the deployer's key can mint |
| `the maximum supply of 42 tokens has been reached` | the collection is full |
| `this token does not exist` | wrong token id |
| `Pinata answered 401` | wrong or expired `PINATA_JWT` |
