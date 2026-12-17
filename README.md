# TokenizeArt 42 — *Orbit 42*

An ERC-721 non-fungible token collection (the standard is called BEP-721 on BNB Chain) deployed on the **Ethereum Sepolia testnet**,
whose first artwork, **"Orbit 42"**, is created by me, **nbilyj**.

<p align="center"><img src="mint/assets/nft42.png" width="360" alt="Orbit 42"></p>

## Deployed NFT

| | |
|---|---|
| Network | Ethereum **Sepolia** testnet (chain id `11155111`) |
| Contract address | [`0xb7809E426F1D9Ad4983752c70F61710c5eE8cf60`](https://sepolia.etherscan.io/address/0xb7809E426F1D9Ad4983752c70F61710c5eE8cf60) |
| Contract owner | `0xA78Fff416d631179Be08f624488562e0c6956232` |
| Token `#1` — *Orbit 42* (metadata + image on IPFS) | owner: `0xA78Fff416d631179Be08f624488562e0c6956232` |
| Token URI of `#1` | `ipfs://bafkreiblfuhcxngiin7boeppyupu6gjp65kc3ls5rtqz4txk7flejgisca` |
| Token `#2` — *Orbit 42* (bonus: metadata + image **on-chain**) | owner: `0xA78Fff416d631179Be08f624488562e0c6956232` |
| Deployment tx | [`0xccec15cc506ba3438aee6182dc8c729b2a877957e09c4b5696e9005f0cb02c58`](https://sepolia.etherscan.io/tx/0xccec15cc506ba3438aee6182dc8c729b2a877957e09c4b5696e9005f0cb02c58) |
| Mint tx `#1` | [`0x3049c43e758c7ae96d9a19f15e138fed2fd73f61b99fb59aeed1e1f7840eef78`](https://sepolia.etherscan.io/tx/0x3049c43e758c7ae96d9a19f15e138fed2fd73f61b99fb59aeed1e1f7840eef78) |
| Mint tx `#2` | [`0x6dab7c385d9f868909d413eacfef4e205ca67da969f5323675baee6a93c10e78`](https://sepolia.etherscan.io/tx/0x6dab7c385d9f868909d413eacfef4e205ca67da969f5323675baee6a93c10e78) |
| Explorer | [https://sepolia.etherscan.io/address/0xb7809E426F1D9Ad4983752c70F61710c5eE8cf60](https://sepolia.etherscan.io/address/0xb7809E426F1D9Ad4983752c70F61710c5eE8cf60) |
| NFT pages | [`#1`](https://sepolia.etherscan.io/nft/0xb7809E426F1D9Ad4983752c70F61710c5eE8cf60/1) · [`#2`](https://sepolia.etherscan.io/nft/0xb7809E426F1D9Ad4983752c70F61710c5eE8cf60/2) |

Check the owner at any time (read-only, no key needed):

```bash
cd mint && npm install && npm run show -- --token 1   # ownerOf(1) + metadata
```

## Repository layout

| Folder | Content |
|---|---|
| [`code/`](code/) | The Solidity smart contract `TokenizeArt42.sol` |
| [`deployment/`](deployment/) | Hardhat project: compile, unit tests, deploy script, saved deployment addresses |
| [`mint/`](mint/) | Artwork (SVG/PNG), IPFS upload, mint script, ownerOf/metadata viewer |
| [`documentation/`](documentation/) | Whitepaper, usage guide, contract reference, security notes |

## Choices and reasons

### Blockchain: Ethereum Sepolia testnet
- The subject lets us use any public testnet and any free faucet, and BSC Testnet is only
  given as an example. Sepolia is the reference Ethereum testnet: stable RPCs, Etherscan
  explorer, native MetaMask support and easy-to-find free test ETH.
- It is **EVM-compatible**, like BNB Smart Chain: the same Solidity code, tools (Hardhat,
  ethers.js, MetaMask) and token standard (ERC-721, called **BEP-721** on BSC) work on both.
  The contract can be redeployed on BSC Testnet without any change (`npm run deploy:bsc`).
- A **testnet** is used so no real money is ever involved.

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

### Standard: ERC-721 (BEP-721 on BNB Chain)
- `ERC721URIStorage`: each token stores its own metadata URI.
- `Ownable`: only the contract owner (the deployer) can mint.
- Supply capped at **42** tokens.
- Bonus: `mintOnChain` stores the metadata and the SVG image **inside the contract** (token `#2`),
  with no external storage.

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
npm run mint -- --onchain   # bonus: token with on-chain metadata + image
# 3. Show owner and metadata
npm run show -- --token 1
```

Full walkthrough: [documentation/usage-guide.md](documentation/usage-guide.md).

## Documentation

- [Whitepaper](documentation/whitepaper.md): what the NFT is and represents
- [Usage guide](documentation/usage-guide.md): set up, deploy, upload, mint, display
- [Contract reference](documentation/contract-reference.md): every function of the contract
- [Security](documentation/security.md): ownership, privileges, secrets
