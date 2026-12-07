# Security: ownership, privileges and secrets

## Two kinds of ownership

| | Contract owner | Token holder |
|---|---|---|
| Who | the deployer (`owner()`) | whoever `ownerOf(tokenId)` returns |
| Can | mint, transfer/renounce contract ownership | transfer or approve **their own** token |
| Cannot | move or burn someone else's token | mint |

The contract owner has **no power over tokens once they are minted**: the ERC-721 rules
only let the holder (or an address they approved) move a token.

## Protections in the contract

- **`onlyOwner` on `mint`**: any other caller gets `OwnableUnauthorizedAccount`.
- **Capped supply** (`MAX_SUPPLY = 42`): the collection cannot be diluted.
- **`_safeMint`**: refuses the zero address and contracts that do not implement
  `onERC721Received`, so a token cannot be locked forever by mistake.
- **No empty metadata**: `EmptyMetadataURI`.
- **Solidity ≥ 0.8**: arithmetic overflow reverts automatically.
- **Audited base code**: the standard logic comes from OpenZeppelin v5, not reimplemented.
- **No payable function, no stored funds**: nothing to steal from the contract.
- The token id counter is incremented before `_safeMint` calls the receiver
  (checks-effects-interactions), so a malicious receiver cannot reuse an id.

All these behaviours are covered by the unit tests in
[`deployment/test/TokenizeArt42.test.js`](../deployment/test/TokenizeArt42.test.js).

## Secrets

- Private keys and API keys are read from `deployment/.env` and `mint/.env` only.
- Both are listed in `.gitignore`; the repository only contains `.env.example` templates.
- Use a dedicated testnet wallet: if its key leaked, only test coins would be at risk.
- Check before pushing: `git status` must not list any `.env` file.

## Known limits (by design)

- The token URI cannot be changed after minting (no `setTokenURI` function): the artwork
  is final. Combined with IPFS hashes, this makes the metadata immutable.
- If the owner calls `renounceOwnership()`, minting is disabled forever.
- IPFS files stay available as long as at least one node pins them (Pinata here).
