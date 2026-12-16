// Displays everything about one token: its owner (ownerOf), its metadata
// (artist, name...) read from IPFS, and a link to its image.
// Read-only: needs no private key and costs no gas.
//
// Usage: npm run show -- [--network bscTestnet] [--token 1] [--contract <address>]
const {
  NETWORKS, fail, parseOptions, selectNetwork, getProvider,
  getContractAddress, getContract, ipfsToHttp, describeError,
} = require("./common");

/** On-chain data: URIs are very long: only show their beginning. */
function shorten(uri) {
  return uri.startsWith("data:") ? `${uri.slice(0, 60)}... (stored on-chain)` : uri;
}

async function main() {
  const options = parseOptions(["network", "token", "contract"]);
  const networkName = selectNetwork(options);
  const contractAddress = getContractAddress(options, networkName);
  const nft = await getContract(contractAddress, getProvider(networkName));

  const tokenId = options.token ?? "1";
  if (!/^\d+$/.test(tokenId)) fail(`"${tokenId}" is not a valid token id`);

  const [collectionName, symbol, contractOwner, totalMinted] = await Promise.all([
    nft.name(), nft.symbol(), nft.owner(), nft.totalMinted(),
  ]);
  const tokenOwner = await nft.ownerOf(tokenId);
  const tokenURI = await nft.tokenURI(tokenId);

  console.log(`Collection     : ${collectionName} (${symbol}) on ${networkName}`);
  console.log(`Contract       : ${contractAddress}`);
  console.log(`Contract owner : ${contractOwner}`);
  console.log(`Total minted   : ${totalMinted}`);
  console.log(`\nToken #${tokenId}`);
  console.log(`  ownerOf      : ${tokenOwner}`);
  console.log(`  tokenURI     : ${shorten(tokenURI)}`);

  const response = await fetch(ipfsToHttp(tokenURI));
  if (!response.ok) fail(`cannot download metadata (${response.status})`);
  const metadata = await response.json();
  console.log(`  name         : ${metadata.name}`);
  console.log(`  artist       : ${metadata.artist}`);
  console.log(`  description  : ${metadata.description}`);
  console.log(`  image        : ${shorten(metadata.image)}`);
  if (metadata.image.startsWith("ipfs://")) console.log(`  image (http) : ${ipfsToHttp(metadata.image)}`);

  const explorer = NETWORKS[networkName].explorer;
  if (explorer) console.log(`  explorer     : ${explorer}/nft/${contractAddress}/${tokenId}`);
}

main().catch((error) => fail(describeError(error)));
