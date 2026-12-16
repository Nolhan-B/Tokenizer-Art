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
 *  - Two kinds of mint: `mint` (metadata on IPFS) and `mintOnChain`
 *    (metadata and image stored in this contract, no external storage).
 */

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {ERC721URIStorage} from "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {Base64} from "@openzeppelin/contracts/utils/Base64.sol";

contract TokenizeArt42 is ERC721URIStorage, Ownable {
    /// @notice Maximum number of tokens that can ever exist in this collection.
    uint256 public constant MAX_SUPPLY = 42;

    /// @notice Login of the artist, also written in every token's metadata.
    string public constant ARTIST = "nbilyj";

    /// @notice Id that will be given to the next minted token (ids start at 1).
    uint256 private _nextTokenId = 1;

    /// @dev Artwork stored directly on-chain (same drawing as mint/assets/nft42.svg).
    string private constant SVG =
        "<svg xmlns='http://www.w3.org/2000/svg' width='1000' height='1000' viewBox='0 0 1000 1000'><defs><linearGradient id='k' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#0b0524'/><stop offset='.6' stop-color='#3b0f63'/><stop offset='1' stop-color='#c2286e'/></linearGradient><linearGradient id='s' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#ffe66b'/><stop offset='1' stop-color='#ff2d87'/></linearGradient><linearGradient id='c' gradientUnits='userSpaceOnUse' x1='0' y1='290' x2='0' y2='710'><stop offset='0' stop-color='#fff'/><stop offset='.45' stop-color='#6ff3ff'/><stop offset='.55' stop-color='#2547b8'/><stop offset='1' stop-color='#ff8ae2'/></linearGradient></defs><rect width='1000' height='700' fill='url(#k)'/><path stroke='#fff' stroke-width='6' stroke-linecap='round' d='M80 90h0M210 200h0M330 70h0M140 370h0M470 130h0M640 60h0M760 180h0M900 100h0M930 340h0M60 540h0M870 470h0M560 210h0'/><circle cx='500' cy='450' r='300' fill='url(#s)'/><path stroke='#5a1668' d='M190 520h620' stroke-width='6'/><path stroke='#7a1b6b' d='M190 570h620' stroke-width='12'/><path stroke='#98206d' d='M190 625h620' stroke-width='18'/><rect y='700' width='1000' height='300' fill='#12062e'/><path fill='none' stroke='#ff3fc4' stroke-width='3' d='M0 700h1000M0 730h1000M0 772h1000M0 830h1000M0 908h1000M500 700V1000M440 700L260 1000M380 700L20 1000M320 700L0 887M260 700L0 784M560 700L740 1000M620 700L980 1000M680 700L1000 887M740 700L1000 784'/><g fill='none' stroke-linejoin='round' stroke-linecap='round'><path stroke='#12062e' stroke-width='112' transform='translate(14 16)' d='M390 330L220 580H470M390 450V670M560 410C560 355 600 325 665 325S770 360 770 425C770 470 745 500 705 535L565 670H780'/><path stroke='#ff3fc4' stroke-width='106' d='M390 330L220 580H470M390 450V670M560 410C560 355 600 325 665 325S770 360 770 425C770 470 745 500 705 535L565 670H780'/><path stroke='#12062e' stroke-width='84' d='M390 330L220 580H470M390 450V670M560 410C560 355 600 325 665 325S770 360 770 425C770 470 745 500 705 535L565 670H780'/><path stroke='url(#c)' stroke-width='66' d='M390 330L220 580H470M390 450V670M560 410C560 355 600 325 665 325S770 360 770 425C770 470 745 500 705 535L565 670H780'/></g></svg>";

    /// @dev True for the tokens whose metadata and image live in this contract.
    mapping(uint256 tokenId => bool) private _isOnChain;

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
     * @notice Mints a new NFT to `recipient` with the given metadata URI (IPFS).
     * @dev Only the contract owner can call this function (onlyOwner).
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

        tokenId = _mintNext(recipient);
        _setTokenURI(tokenId, metadataURI);

        emit ArtworkMinted(recipient, tokenId, metadataURI);
    }

    /**
     * @notice Mints a new NFT whose metadata and image are stored on-chain.
     * @dev Only the contract owner can call this function (onlyOwner).
     * @param recipient Address that will receive (own) the new NFT.
     * @return tokenId  Id of the newly minted token.
     */
    function mintOnChain(address recipient) external onlyOwner returns (uint256 tokenId) {
        tokenId = _mintNext(recipient);
        _isOnChain[tokenId] = true;

        emit ArtworkMinted(recipient, tokenId, "on-chain");
    }

    /**
     * @notice Metadata URI of a token: "ipfs://..." or, for on-chain tokens,
     *         a "data:application/json;base64,..." URI holding everything.
     */
    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        if (!_isOnChain[tokenId]) return super.tokenURI(tokenId);

        string memory json = string.concat(
            '{"name":"Vaporwave 42","artist":"', ARTIST,
            '","description":"Vaporwave 42, stored entirely on-chain.","image":"data:image/svg+xml;base64,',
            Base64.encode(bytes(SVG)),
            '"}'
        );
        return string.concat("data:application/json;base64,", Base64.encode(bytes(json)));
    }

    /// @dev Creates the next token id, within MAX_SUPPLY, and gives it to `recipient`.
    function _mintNext(address recipient) private returns (uint256 tokenId) {
        if (totalMinted() >= MAX_SUPPLY) revert MaxSupplyReached();

        tokenId = _nextTokenId;
        _nextTokenId += 1;

        _safeMint(recipient, tokenId);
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
