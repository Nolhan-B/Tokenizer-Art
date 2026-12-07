# TokenizeArt 42 — *Orbit 42*

A BEP-721 non-fungible token collection deployed on the **BNB Smart Chain Testnet**,
whose first artwork, **"Orbit 42"**, is created by **nbilyj**.

<p align="center"><img src="mint/assets/nft42.png" width="360" alt="Orbit 42"></p>

## Deployed NFT

| | |
|---|---|
| Network | BNB Smart Chain **Testnet** (chain id `97`) |
| Contract address | `TO_FILL_AFTER_DEPLOYMENT` |
| Token | `#1` — *Orbit 42* |
| Owner of token #1 | `TO_FILL_AFTER_MINT` |
| Token URI | `ipfs://TO_FILL_AFTER_UPLOAD` |
| Explorer | `https://testnet.bscscan.com/address/<contract address>` |

Check the owner at any time (read-only, no key needed):

```bash
cd mint && npm install && npm run show -- --token 1
```

## Repository layout

| Folder | Content |
|---|---|
| [`code/`](code/) | The Solidity smart contract `TokenizeArt42.sol` |
| [`deployment/`](deployment/) | Hardhat project: compile, unit tests, deploy script, saved deployment addresses |
| [`mint/`](mint/) | Artwork (SVG/PNG), IPFS upload, mint script, ownerOf/metadata viewer |
| [`documentation/`](documentation/) | Whitepaper, usage guide, contract reference, security notes |

## Choices and reasons

### Blockchain: BNB Smart Chain (BSC) Testnet
- The subject is a partnership with BNB Chain and suggests the BSC Testnet.
- BSC is **EVM-compatible**: the same Solidity code, tools (Hardhat, ethers.js, MetaMask)
  and standard (BEP-721 = ERC-721) as Ethereum, which are the most documented in Web3.
- Very low fees and ~3 s blocks: deploying and minting during the defense is fast.
- A **testnet** is used so no real money is ever involved (test BNB from a faucet).
- The config also contains **Ethereum Sepolia** as a fallback network, should the BSC
  faucet or RPC be unavailable; nothing else changes.

### Language: Solidity
- Solidity is the native language of EVM chains (BSC, Ethereum…), so it is the natural
  choice to respect the BEP-721 standard.
- It lets us reuse **OpenZeppelin Contracts v5**, the audited reference implementation of
  ERC-721: we inherit a correct, battle-tested standard instead of rewriting it.
- Scripts (deploy, upload, mint, read) are in **JavaScript (Node.js)** with **ethers.js v6**,
  the standard library for talking to EVM chains.

### Tools: Hardhat
- Compiles, tests (local in-memory chain) and deploys in one tool, all from the terminal,
  which makes the defense reproducible. Remix was not chosen because it is manual and
  hard to version in a repository.

### Standard: BEP-721 (ERC-721)
- `ERC721URIStorage`: each token stores its own metadata URI.
- `Ownable`: only the contract owner (the deployer) can mint.
- Supply capped at **42** tokens.

### Storage: IPFS (Pinata)
- The subject requires the image to be stored on a distributed registry: the image **and**
  the metadata JSON are on **IPFS**, pinned with Pinata (free plan).
- IPFS content is addressed by its hash (CID): the token URI `ipfs://<CID>` guarantees the
  image and metadata can never be silently changed.

### Metadata
Standard OpenSea/MetaMask JSON: `name` = **"Orbit 42"** (contains 42 and a title),
`artist` = **"nbilyj"** (my login, also in `attributes`), `description`, `image` = `ipfs://…`.

### Security
- Minting restricted with `onlyOwner`; transfers only by the holder or an approved address
  (built into ERC-721).
- `_safeMint` refuses the zero address and contracts unable to receive NFTs.
- Private keys and API keys are **only** in `.env` files, which are git-ignored
  (`.env.example` files show the expected variables). No secret is in the repository.
- Details in [documentation/security.md](documentation/security.md).

## Quick start

```bash
# 1. Deploy (needs a funded testnet wallet in deployment/.env)
cd deployment && npm install && npm test && npm run deploy
# 2. Upload the artwork + metadata to IPFS, then mint (needs mint/.env)
cd ../mint && npm install && npm run upload && npm run mint
# 3. Show owner and metadata
npm run show -- --token 1
```

Full walkthrough: [documentation/usage-guide.md](documentation/usage-guide.md).

## Documentation

- [Whitepaper](documentation/whitepaper.md): what the NFT is and represents
- [Usage guide](documentation/usage-guide.md): set up, deploy, upload, mint, display
- [Contract reference](documentation/contract-reference.md): every function of the contract
- [Security](documentation/security.md): ownership, privileges, secrets
