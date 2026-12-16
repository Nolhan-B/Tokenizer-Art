// Helpers shared by every mint script: command-line options, network
// selection, wallet, and access to the deployed TokenizeArt42 contract.
const fs = require("fs");
const path = require("path");
const { ethers } = require("ethers");
require("dotenv").config({ path: path.join(__dirname, "..", ".env"), quiet: true });

const MINT_DIR = path.join(__dirname, "..");
const DEPLOYMENT_DIR = path.join(MINT_DIR, "..", "deployment");
const ARTIFACT_PATH = path.join(
  DEPLOYMENT_DIR, "artifacts", "contracts", "TokenizeArt42.sol", "TokenizeArt42.json"
);

/** Networks the scripts know about. RPC URLs can be overridden in mint/.env. */
const NETWORKS = {
  bscTestnet: {
    rpcUrl: process.env.BSC_TESTNET_RPC_URL || "https://data-seed-prebsc-1-s1.bnbchain.org:8545",
    explorer: "https://testnet.bscscan.com",
  },
  sepolia: {
    rpcUrl: process.env.SEPOLIA_RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com",
    explorer: "https://sepolia.etherscan.io",
  },
  // Local chain started with `npx hardhat node` in deployment/ (for rehearsals).
  localhost: { rpcUrl: "http://127.0.0.1:8545", explorer: null },
};

/** Public HTTP gateway used to read ipfs:// URIs. */
const IPFS_GATEWAY = process.env.IPFS_GATEWAY || "https://ipfs.io/ipfs/";

/** Prints a message and stops the script with a non-zero exit code. */
function fail(message) {
  console.error(`Error: ${message}`);
  process.exit(1);
}

/**
 * Parses the command line. `valueNames` expect a value ("--to 0x..."),
 * `flagNames` do not ("--onchain"). Anything else is refused.
 */
function parseOptions(valueNames, flagNames = [], argv = process.argv.slice(2)) {
  const options = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const name = arg.slice(2);
    if (arg.startsWith("--") && flagNames.includes(name)) {
      options[name] = true;
      continue;
    }
    if (!arg.startsWith("--") || !valueNames.includes(name)) fail(`unknown argument "${arg}"`);
    const value = argv[i + 1];
    if (value === undefined || value.startsWith("--")) fail(`missing value for ${arg}`);
    options[name] = value;
    i++;
  }
  return options;
}

/** Returns the selected network name (--network, then NETWORK, then bscTestnet). */
function selectNetwork(options) {
  const networkName = options.network || process.env.NETWORK || "bscTestnet";
  if (!NETWORKS[networkName]) {
    fail(`unknown network "${networkName}" (known: ${Object.keys(NETWORKS).join(", ")})`);
  }
  return networkName;
}

function getProvider(networkName) {
  return new ethers.JsonRpcProvider(NETWORKS[networkName].rpcUrl);
}

/** Wallet built from PRIVATE_KEY in mint/.env: it must be the contract owner to mint. */
function getOwnerWallet(provider) {
  const privateKey = process.env.PRIVATE_KEY;
  if (!privateKey) fail("PRIVATE_KEY is not set in mint/.env");
  try {
    return new ethers.Wallet(privateKey, provider);
  } catch {
    fail("PRIVATE_KEY in mint/.env is not a valid private key");
  }
}

/** Contract address: --contract option, else the address saved by deployment/scripts/deploy.js. */
function getContractAddress(options, networkName) {
  if (options.contract) {
    if (!ethers.isAddress(options.contract)) fail(`"${options.contract}" is not a valid address`);
    return options.contract;
  }
  const deploymentFile = path.join(DEPLOYMENT_DIR, "deployments", `${networkName}.json`);
  if (!fs.existsSync(deploymentFile)) {
    fail(`no deployment found for ${networkName}: deploy first or pass --contract <address>`);
  }
  return JSON.parse(fs.readFileSync(deploymentFile, "utf8")).contractAddress;
}

/** Connects to the deployed contract using the ABI produced by `npx hardhat compile`. */
async function getContract(contractAddress, runner) {
  if (!fs.existsSync(ARTIFACT_PATH)) {
    fail("contract ABI not found: run `npm run compile` in deployment/ first");
  }
  const { abi } = JSON.parse(fs.readFileSync(ARTIFACT_PATH, "utf8"));
  const provider = runner.provider || runner;
  if ((await provider.getCode(contractAddress)) === "0x") {
    fail(`no contract deployed at ${contractAddress} on this network`);
  }
  return new ethers.Contract(contractAddress, abi, runner);
}

/** Turns "ipfs://<CID>" into an HTTP URL readable by any browser. */
function ipfsToHttp(uri) {
  return uri.startsWith("ipfs://") ? IPFS_GATEWAY + uri.slice("ipfs://".length) : uri;
}

/** Converts blockchain/contract errors into a short human-readable message. */
function describeError(error) {
  const revertName = error.revert?.name;
  const knownReverts = {
    OwnableUnauthorizedAccount: "only the contract owner can mint",
    MaxSupplyReached: "the maximum supply of 42 tokens has been reached",
    EmptyMetadataURI: "the metadata URI cannot be empty",
    ERC721NonexistentToken: "this token does not exist",
    ERC721InvalidReceiver: "the recipient cannot receive ERC-721 tokens",
  };
  if (revertName) return knownReverts[revertName] || `contract reverted with ${revertName}`;
  if (error.code === "INSUFFICIENT_FUNDS") return "not enough funds to pay for gas (use a faucet)";
  if (error.code === "NETWORK_ERROR" || error.code === "ECONNREFUSED") return "cannot reach the RPC node";
  return error.shortMessage || error.message;
}

module.exports = {
  ethers, MINT_DIR, NETWORKS, fail, parseOptions, selectNetwork, getProvider,
  getOwnerWallet, getContractAddress, getContract, ipfsToHttp, describeError,
};
