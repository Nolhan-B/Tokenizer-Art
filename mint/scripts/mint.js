// Mints a TokenizeArt42 NFT. Must be run with the contract owner's key.
//
// Usage: npm run mint -- [--onchain]  (image and metadata stored in the contract)
//        npm run mint -- [--network bscTestnet] [--to <address>] [--uri ipfs://<CID>] [--contract <address>]
//   --to       recipient of the NFT (default: the owner wallet itself)
//   --uri      metadata URI (default: tokenURI saved by upload-to-ipfs.js)
//   --contract contract address (default: deployment/deployments/<network>.json)
const fs = require("fs");
const path = require("path");
const {
  ethers, MINT_DIR, NETWORKS, fail, parseOptions, selectNetwork, getProvider,
  getOwnerWallet, getContractAddress, getContract, describeError,
} = require("./common");

/** Default token URI: the one written by `npm run upload`. */
function readUploadedTokenURI() {
  const recordPath = path.join(MINT_DIR, "metadata", "ipfs.json");
  if (!fs.existsSync(recordPath)) {
    fail("no --uri given and metadata/ipfs.json not found: run `npm run upload` first");
  }
  return JSON.parse(fs.readFileSync(recordPath, "utf8")).tokenURI;
}

async function main() {
  const options = parseOptions(["network", "to", "uri", "contract"], ["onchain"]);
  if (options.onchain && options.uri) fail("--onchain and --uri cannot be used together");
  const networkName = selectNetwork(options);
  const ownerWallet = getOwnerWallet(getProvider(networkName));
  const contractAddress = getContractAddress(options, networkName);
  const nft = await getContract(contractAddress, ownerWallet);

  const recipient = options.to || ownerWallet.address;
  if (!ethers.isAddress(recipient)) fail(`"${recipient}" is not a valid recipient address`);
  const tokenURI = options.onchain ? "on-chain" : options.uri || readUploadedTokenURI();
  if (!options.onchain && !/^ipfs:\/\/\S+$/.test(tokenURI)) fail(`"${tokenURI}" is not an ipfs://<CID> URI`);

  // Check permissions before sending, to give a clear message instead of a failed transaction.
  const contractOwner = await nft.owner();
  if (contractOwner !== ownerWallet.address) {
    fail(`wallet ${ownerWallet.address} is not the contract owner (${contractOwner}): it cannot mint`);
  }

  console.log(`Network   : ${networkName}`);
  console.log(`Contract  : ${contractAddress}`);
  console.log(`Recipient : ${recipient}`);
  console.log(`Token URI : ${tokenURI}`);

  const tx = options.onchain
    ? await nft.mintOnChain(recipient)
    : await nft.mint(recipient, tokenURI);
  console.log(`\nTransaction sent: ${tx.hash} (waiting for confirmation...)`);
  const receipt = await tx.wait();

  // Read the token id from the ArtworkMinted event emitted by the contract.
  const mintedEvent = receipt.logs
    .map((log) => nft.interface.parseLog(log))
    .find((event) => event && event.name === "ArtworkMinted");
  const tokenId = mintedEvent.args.tokenId;

  console.log(`Minted token #${tokenId} in block ${receipt.blockNumber}`);
  console.log(`ownerOf(${tokenId}) = ${await nft.ownerOf(tokenId)}`);
  const explorer = NETWORKS[networkName].explorer;
  if (explorer) console.log(`Explorer  : ${explorer}/tx/${tx.hash}`);
}

main().catch((error) => fail(describeError(error)));
