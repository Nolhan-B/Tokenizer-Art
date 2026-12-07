// Deploys the TokenizeArt42 contract and saves its address in
// deployment/deployments/<network>.json so the mint scripts can find it.
//
// Usage: npx hardhat run scripts/deploy.js --network bscTestnet
const fs = require("fs");
const path = require("path");
const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  if (!deployer) {
    throw new Error("No deployer account: set PRIVATE_KEY in deployment/.env");
  }

  const networkName = hre.network.name;
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log(`Network  : ${networkName} (chain id ${hre.network.config.chainId ?? "local"})`);
  console.log(`Deployer : ${deployer.address}`);
  console.log(`Balance  : ${hre.ethers.formatEther(balance)}`);
  if (balance === 0n) {
    throw new Error("Deployer has no funds: get test coins from a faucet first");
  }

  // The deployer becomes the contract owner (the only one allowed to mint).
  const contract = await hre.ethers.deployContract("TokenizeArt42", [deployer.address]);
  await contract.waitForDeployment();
  const contractAddress = await contract.getAddress();
  const deployTx = contract.deploymentTransaction();

  console.log(`\nTokenizeArt42 deployed at: ${contractAddress}`);
  console.log(`Transaction hash         : ${deployTx.hash}`);

  const deploymentInfo = {
    network: networkName,
    chainId: Number((await hre.ethers.provider.getNetwork()).chainId),
    contractAddress,
    owner: deployer.address,
    transactionHash: deployTx.hash,
    deployedAt: new Date().toISOString(),
  };
  const outputDir = path.join(__dirname, "..", "deployments");
  fs.mkdirSync(outputDir, { recursive: true });
  const outputFile = path.join(outputDir, `${networkName}.json`);
  fs.writeFileSync(outputFile, JSON.stringify(deploymentInfo, null, 2) + "\n");
  console.log(`Deployment info saved to : ${path.relative(process.cwd(), outputFile)}`);
}

main().catch((error) => {
  console.error(`Deployment failed: ${error.shortMessage || error.message}`);
  process.exitCode = 1;
});
