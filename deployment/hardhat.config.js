// Hardhat configuration for compiling, testing and deploying TokenizeArt42.
// Secrets (private key, API keys) are read from deployment/.env, which is
// git-ignored. Never write a key directly in this file.
require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

const DEPLOYER_PRIVATE_KEY = process.env.PRIVATE_KEY;
const deployerAccounts = DEPLOYER_PRIVATE_KEY ? [DEPLOYER_PRIVATE_KEY] : [];

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.28",
    // "cancun" is required by OpenZeppelin v5.x (mcopy opcode) and is
    // supported by both BSC and Ethereum testnets.
    settings: { optimizer: { enabled: true, runs: 200 }, evmVersion: "cancun" },
  },
  // The Solidity sources live in the repository's "code" folder;
  // deployment/contracts is a symbolic link to it (Hardhat's default path).
  networks: {
    // BNB Smart Chain testnet (chain id 97): free test BNB, BEP-721 standard.
    bscTestnet: {
      url: process.env.BSC_TESTNET_RPC_URL || "https://data-seed-prebsc-1-s1.bnbchain.org:8545",
      chainId: 97,
      accounts: deployerAccounts,
    },
    // Ethereum Sepolia testnet, kept as an alternative network.
    sepolia: {
      url: process.env.SEPOLIA_RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com",
      chainId: 11155111,
      accounts: deployerAccounts,
    },
  },
  // Used by `npx hardhat verify` to publish the source code on the explorer.
  etherscan: {
    apiKey: process.env.ETHERSCAN_API_KEY || "",
  },
};
