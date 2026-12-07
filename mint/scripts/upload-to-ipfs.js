// Uploads the NFT image and its metadata JSON to IPFS through Pinata.
//
//  1. assets/nft42.png       → IPFS  → image CID
//  2. metadata/nft42.json    (built here, "image": "ipfs://<image CID>")
//                            → IPFS  → metadata CID
//  3. metadata/ipfs.json     records both CIDs; the token URI to mint is
//                            "ipfs://<metadata CID>".
//
// Requires PINATA_JWT in mint/.env (free account on https://pinata.cloud).
// Usage: npm run upload
const fs = require("fs");
const path = require("path");
const { MINT_DIR, fail, ipfsToHttp } = require("./common");

const PINATA_UPLOAD_URL = "https://uploads.pinata.cloud/v3/files";
const IMAGE_PATH = path.join(MINT_DIR, "assets", "nft42.png");
const METADATA_DIR = path.join(MINT_DIR, "metadata");
const METADATA_PATH = path.join(METADATA_DIR, "nft42.json");
const UPLOAD_RECORD_PATH = path.join(METADATA_DIR, "ipfs.json");

const ARTIST_LOGIN = "nbilyj";

/** Uploads one file to Pinata's public IPFS network and returns its CID. */
async function uploadToPinata(fileName, content, mimeType) {
  const form = new FormData();
  form.append("file", new Blob([content], { type: mimeType }), fileName);
  form.append("network", "public");
  form.append("name", fileName);

  const response = await fetch(PINATA_UPLOAD_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.PINATA_JWT}` },
    body: form,
  });
  if (!response.ok) {
    throw new Error(`Pinata answered ${response.status}: ${await response.text()}`);
  }
  const { data } = await response.json();
  return data.cid;
}

/** Builds the ERC-721 metadata JSON (OpenSea / MetaMask compatible format). */
function buildMetadata(imageCid) {
  return {
    name: "Orbit 42",
    description:
      "Orbit 42 — the number 42 in neon, orbited by two small worlds. " +
      "First artwork of the TokenizeArt 42 collection, made by nbilyj at 42.",
    image: `ipfs://${imageCid}`,
    artist: ARTIST_LOGIN,
    attributes: [
      { trait_type: "Artist", value: ARTIST_LOGIN },
      { trait_type: "Title", value: "Orbit 42" },
      { trait_type: "Collection", value: "TokenizeArt 42" },
      { trait_type: "Palette", value: "Neon cyan / magenta" },
    ],
  };
}

async function main() {
  if (!process.env.PINATA_JWT) fail("PINATA_JWT is not set in mint/.env");
  if (!fs.existsSync(IMAGE_PATH)) fail("assets/nft42.png not found: run `npm run render` first");

  console.log("Uploading image to IPFS...");
  const imageCid = await uploadToPinata("nft42.png", fs.readFileSync(IMAGE_PATH), "image/png");
  console.log(`  image CID    : ${imageCid}`);

  const metadata = buildMetadata(imageCid);
  const metadataJson = JSON.stringify(metadata, null, 2) + "\n";
  fs.mkdirSync(METADATA_DIR, { recursive: true });
  fs.writeFileSync(METADATA_PATH, metadataJson);

  console.log("Uploading metadata to IPFS...");
  const metadataCid = await uploadToPinata("nft42.json", metadataJson, "application/json");
  console.log(`  metadata CID : ${metadataCid}`);

  const tokenURI = `ipfs://${metadataCid}`;
  fs.writeFileSync(
    UPLOAD_RECORD_PATH,
    JSON.stringify({ imageCid, metadataCid, tokenURI }, null, 2) + "\n"
  );

  console.log(`\nToken URI to mint : ${tokenURI}`);
  console.log(`Image (gateway)   : ${ipfsToHttp(metadata.image)}`);
  console.log(`Metadata (gateway): ${ipfsToHttp(tokenURI)}`);
}

main().catch((error) => fail(error.message));
