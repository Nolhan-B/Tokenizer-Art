// Unit tests for TokenizeArt42, run on Hardhat's local in-memory chain.
// Usage: npx hardhat test
const { expect } = require("chai");
const { ethers } = require("hardhat");

const SAMPLE_URI = "ipfs://bafkreiexamplemetadatacid";

describe("TokenizeArt42", function () {
  async function deployFixture() {
    const [owner, alice, bob] = await ethers.getSigners();
    const nft = await ethers.deployContract("TokenizeArt42", [owner.address]);
    return { nft, owner, alice, bob };
  }

  it("has the expected name, symbol, artist and owner", async function () {
    const { nft, owner } = await deployFixture();
    expect(await nft.name()).to.equal("TokenizeArt 42");
    expect(await nft.symbol()).to.equal("TA42");
    expect(await nft.ARTIST()).to.equal("nbilyj");
    expect(await nft.owner()).to.equal(owner.address);
  });

  it("lets the owner mint, and ownerOf/tokenURI reflect it", async function () {
    const { nft, alice } = await deployFixture();
    await expect(nft.mint(alice.address, SAMPLE_URI))
      .to.emit(nft, "ArtworkMinted")
      .withArgs(alice.address, 1n, SAMPLE_URI);
    expect(await nft.ownerOf(1)).to.equal(alice.address);
    expect(await nft.tokenURI(1)).to.equal(SAMPLE_URI);
    expect(await nft.balanceOf(alice.address)).to.equal(1n);
    expect(await nft.totalMinted()).to.equal(1n);
  });

  it("refuses minting by anyone but the owner", async function () {
    const { nft, alice } = await deployFixture();
    await expect(nft.connect(alice).mint(alice.address, SAMPLE_URI))
      .to.be.revertedWithCustomError(nft, "OwnableUnauthorizedAccount")
      .withArgs(alice.address);
  });

  it("refuses an empty metadata URI and the zero address", async function () {
    const { nft, alice } = await deployFixture();
    await expect(nft.mint(alice.address, "")).to.be.revertedWithCustomError(nft, "EmptyMetadataURI");
    await expect(nft.mint(ethers.ZeroAddress, SAMPLE_URI)).to.be.revertedWithCustomError(
      nft,
      "ERC721InvalidReceiver"
    );
  });

  it("caps the supply at 42 tokens", async function () {
    const { nft, alice } = await deployFixture();
    for (let i = 0; i < 42; i++) await nft.mint(alice.address, SAMPLE_URI);
    await expect(nft.mint(alice.address, SAMPLE_URI)).to.be.revertedWithCustomError(nft, "MaxSupplyReached");
  });

  it("only lets the token holder transfer it", async function () {
    const { nft, alice, bob } = await deployFixture();
    await nft.mint(alice.address, SAMPLE_URI);
    await expect(nft.connect(bob).transferFrom(alice.address, bob.address, 1)).to.be.revertedWithCustomError(
      nft,
      "ERC721InsufficientApproval"
    );
    await nft.connect(alice).transferFrom(alice.address, bob.address, 1);
    expect(await nft.ownerOf(1)).to.equal(bob.address);
  });

  it("reverts ownerOf for a token that does not exist", async function () {
    const { nft } = await deployFixture();
    await expect(nft.ownerOf(99)).to.be.revertedWithCustomError(nft, "ERC721NonexistentToken");
  });

  it("stores metadata and image on-chain with mintOnChain", async function () {
    const { nft, alice } = await deployFixture();
    await nft.mintOnChain(alice.address);
    const decode = (uri) => Buffer.from(uri.split(",")[1], "base64").toString();
    const metadata = JSON.parse(decode(await nft.tokenURI(1)));
    expect(metadata.name).to.equal("Vaporwave 42");
    expect(metadata.artist).to.equal("nbilyj");
    expect(decode(metadata.image)).to.match(/^<svg .*<\/svg>$/);
    expect(await nft.ownerOf(1)).to.equal(alice.address);
  });

  it("refuses mintOnChain by anyone but the owner", async function () {
    const { nft, alice } = await deployFixture();
    await expect(nft.connect(alice).mintOnChain(alice.address))
      .to.be.revertedWithCustomError(nft, "OwnableUnauthorizedAccount");
  });
});
