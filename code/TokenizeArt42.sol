// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/*
 * TokenizeArt42 — a minimal, secure ERC-721 / BEP-721 NFT collection.
 *
 * Design choices (see README.md and documentation/ for details):
 *  - Built on OpenZeppelin v5, the audited reference implementation of ERC-721,
 *    so we do not re-implement (and risk breaking) the token standard ourselves.
 *  - ERC721URIStorage lets every token point to its own metadata JSON
 *    (stored on IPFS: "ipfs://<CID>").
 *  - Ownable restricts minting to the contract owner (the deployer):
 *    nobody else can create tokens.
 *  - The supply is capped at 42 tokens.
 */

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {ERC721URIStorage} from "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

contract TokenizeArt42 is ERC721URIStorage, Ownable {
    /// @notice Maximum number of tokens that can ever exist in this collection.
    uint256 public constant MAX_SUPPLY = 42;

    /// @notice Login of the artist, also written in every token's metadata.
    string public constant ARTIST = "nbilyj";

    /// @notice Id that will be given to the next minted token (ids start at 1).
    uint256 private _nextTokenId = 1;

    /// @notice Emitted each time a new token is minted.
    event ArtworkMinted(address indexed recipient, uint256 indexed tokenId, string metadataURI);

    /// @dev Thrown when trying to mint more than MAX_SUPPLY tokens.
    error MaxSupplyReached();

    /// @dev Thrown when the metadata URI is an empty string.
    error EmptyMetadataURI();

    /**
     * @param initialOwner Address that will own the contract (allowed to mint).
     */
    constructor(address initialOwner)
        ERC721("TokenizeArt 42", "TA42")
        Ownable(initialOwner)
    {}

    /**
     * @notice Mints a new NFT to `recipient` with the given metadata URI.
     * @dev Only the contract owner can call this function (onlyOwner).
     *      _safeMint refuses the zero address and contracts that cannot
     *      receive ERC-721 tokens, so tokens cannot be lost by mistake.
     * @param recipient   Address that will receive (own) the new NFT.
     * @param metadataURI URI of the metadata JSON, e.g. "ipfs://<CID>".
     * @return tokenId    Id of the newly minted token.
     */
    function mint(address recipient, string calldata metadataURI)
        external
        onlyOwner
        returns (uint256 tokenId)
    {
        if (bytes(metadataURI).length == 0) revert EmptyMetadataURI();
        if (totalMinted() >= MAX_SUPPLY) revert MaxSupplyReached();

        tokenId = _nextTokenId;
        _nextTokenId += 1;

        _safeMint(recipient, tokenId);
        _setTokenURI(tokenId, metadataURI);

        emit ArtworkMinted(recipient, tokenId, metadataURI);
    }

    /// @notice Number of tokens minted so far.
    function totalMinted() public view returns (uint256) {
        return _nextTokenId - 1;
    }

    /*
     * Inherited public functions worth knowing (from OpenZeppelin):
     *  - ownerOf(tokenId)                → current owner of a token
     *  - balanceOf(owner)                → number of tokens held by an address
     *  - tokenURI(tokenId)               → metadata URI of a token
     *  - transferFrom / safeTransferFrom → move a token (owner or approved only)
     *  - approve / setApprovalForAll     → delegate transfer rights
     *  - owner() / transferOwnership() / renounceOwnership() → contract admin
     */
}
