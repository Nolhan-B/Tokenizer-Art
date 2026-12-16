# Contract reference — `TokenizeArt42`

Source: [`code/TokenizeArt42.sol`](../code/TokenizeArt42.sol)
Inherits: `ERC721URIStorage` (→ `ERC721`), `Ownable` from OpenZeppelin Contracts v5.

| Property | Value |
|---|---|
| Name / symbol | `TokenizeArt 42` / `TA42` |
| Standard | ERC-721 / BEP-721 (+ ERC-165 `supportsInterface`, ERC-4906 metadata events) |
| Token ids | start at `1`, increase by one |
| Max supply | `42` |

## Functions written for this project

| Function | Access | Description |
|---|---|---|
| `constructor(address initialOwner)` | deploy | Sets the collection name/symbol and the owner allowed to mint. |
| `mint(address recipient, string metadataURI) → uint256` | **owner only** | Creates the next token, gives it to `recipient`, stores its metadata URI, emits `ArtworkMinted`. Reverts on empty URI, full supply, zero/invalid recipient. |
| `mintOnChain(address recipient) → uint256` | **owner only** | Creates the next token with metadata and SVG image stored in the contract (bonus). |
| `tokenURI(uint256 tokenId) → string` | view | Returns the `ipfs://` URI, or a `data:` URI for on-chain tokens. |
| `totalMinted() → uint256` | view | Number of tokens minted so far. |
| `MAX_SUPPLY() → uint256` | view | `42`. |
| `ARTIST() → string` | view | `"nbilyj"`. |

## Inherited functions (OpenZeppelin)

| Function | Access | Description |
|---|---|---|
| `ownerOf(uint256 tokenId) → address` | view | **Owner of a token** (reverts if it does not exist). |
| `balanceOf(address owner) → uint256` | view | Number of tokens held. |
| `tokenURI(uint256 tokenId) → string` | view | Metadata URI (`ipfs://…`). |
| `name()`, `symbol()` | view | Collection name and symbol. |
| `transferFrom(from, to, tokenId)` | holder / approved | Moves a token. |
| `safeTransferFrom(from, to, tokenId[, data])` | holder / approved | Same, but checks a receiving contract can handle NFTs. |
| `approve(to, tokenId)`, `getApproved(tokenId)` | holder | Lets one address transfer one token. |
| `setApprovalForAll(operator, bool)`, `isApprovedForAll` | holder | Lets an operator manage all your tokens. |
| `owner()` | view | Current contract owner (the minter). |
| `transferOwnership(newOwner)` | owner only | Gives the mint right to another address. |
| `renounceOwnership()` | owner only | Removes the owner forever: no more tokens can be minted. |

## Events

| Event | When |
|---|---|
| `ArtworkMinted(recipient, tokenId, metadataURI)` | a token is minted |
| `Transfer(from, to, tokenId)` | mint (`from` = 0x0) and every transfer |
| `Approval`, `ApprovalForAll` | approvals |
| `MetadataUpdate(tokenId)` | a token URI is set |
| `OwnershipTransferred(previousOwner, newOwner)` | owner changes |

## Errors

| Error | Meaning |
|---|---|
| `OwnableUnauthorizedAccount(account)` | caller is not the owner |
| `MaxSupplyReached()` | 42 tokens already minted |
| `EmptyMetadataURI()` | `mint` called with `""` |
| `ERC721NonexistentToken(tokenId)` | token id does not exist |
| `ERC721InvalidReceiver(receiver)` | zero address or contract that cannot receive NFTs |
| `ERC721InsufficientApproval(operator, tokenId)` | caller may not transfer this token |
