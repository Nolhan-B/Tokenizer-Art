# TokenizeArt 42 — Whitepaper

## 1. What it is

**TokenizeArt 42** (symbol `TA42`) is a small collection of digital artworks recorded on
the Ethereum Sepolia testnet as **non-fungible tokens** (ERC-721, also called BEP-721 on BNB Smart Chain).

Its first piece, **"Orbit 42"** by **nbilyj**, shows a chrome 42 in front of a retro sunset,
above a neon grid: a nod to 42, *the answer to life, the universe and everything*, and to
the school where the project was made.

It can be minted with its metadata on IPFS (`mint`) or fully on-chain, image included
(`mintOnChain`).

## 2. What an NFT is, here

A fungible token (like BNB) is interchangeable: one BNB = any other BNB.
A **non-fungible** token is unique: each token has its own id and its own owner.

For this collection, one token =
- a unique **token id** (1, 2, … up to 42),
- an **owner** address, recorded on-chain and readable by anyone with `ownerOf(tokenId)`,
- a **token URI** pointing to a metadata JSON on IPFS, which describes the artwork
  (title, artist, description) and links to the image, also on IPFS.

```
 Sepolia (contract)                     IPFS
 ┌──────────────────────────┐          ┌──────────────────────────────┐
 │ token #1                 │          │ metadata JSON                │
 │  owner    = 0xAbc…       │          │  name   : "Orbit 42"         │
 │  tokenURI = ipfs://Qm1 ──┼────────► │  artist : "nbilyj"           │
 └──────────────────────────┘          │  image  : ipfs://Qm2 ────┐   │
                                       └──────────────────────────┼───┘
                                                     image PNG ◄──┘
```

Owning the token means owning the on-chain certificate of this artwork: it can be shown in
a wallet, transferred or sold, and its history is public and cannot be falsified.

## 3. Features

| Feature | Who | How |
|---|---|---|
| Mint a new artwork | Contract owner only | `mint(recipient, metadataURI)` |
| Check who owns a token | Anyone | `ownerOf(tokenId)` |
| Read an artwork's metadata | Anyone | `tokenURI(tokenId)` then open the IPFS JSON |
| Count tokens of an address | Anyone | `balanceOf(address)` |
| Transfer a token | Its holder (or an approved address) | `safeTransferFrom(from, to, tokenId)` |
| Let someone else transfer | Holder | `approve` / `setApprovalForAll` |
| Hand over or give up admin rights | Contract owner | `transferOwnership` / `renounceOwnership` |

## 4. Rules of the collection

- At most **42** tokens can ever exist (`MAX_SUPPLY`).
- Only the creator (contract owner) can create tokens: nobody can mint fake copies
  in this collection.
- The artwork and metadata are on IPFS, addressed by their hash: they cannot be modified
  after minting without the hash, and thus the token URI, changing.
- The artist of every token is `nbilyj` (constant `ARTIST` in the contract and `artist`
  field in the metadata).

## 5. Technical summary

| Item | Choice |
|---|---|
| Blockchain | Ethereum Sepolia testnet (chain id 11155111); BSC Testnet also supported |
| Standard | BEP-721 / ERC-721 with URI storage |
| Language | Solidity 0.8.28, OpenZeppelin Contracts v5 |
| Tooling | Hardhat (compile, test, deploy), ethers.js v6 (mint, read) |
| Storage | IPFS via Pinata (image PNG + metadata JSON) |

The reasons behind each choice are in the [README](../README.md#choices-and-reasons).
