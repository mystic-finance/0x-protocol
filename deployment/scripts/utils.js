const fs = require("fs");
const path = require("path");

/**
 * Load deployment results from file
 * @param {string} network - Network name
 * @returns {Object} Deployment results
 */
function loadDeploymentResults(network) {
  const deploymentPath = path.join(__dirname, "..", "deployments", `${network}.json`);
  
  if (!fs.existsSync(deploymentPath)) {
    throw new Error(`Deployment file not found: ${deploymentPath}`);
  }
  
  return JSON.parse(fs.readFileSync(deploymentPath, "utf8"));
}

/**
 * Save deployment results to file
 * @param {string} network - Network name
 * @param {Object} results - Deployment results
 */
function saveDeploymentResults(network, results) {
  const deploymentPath = path.join(__dirname, "..", "deployments", `${network}.json`);
  const deploymentDir = path.dirname(deploymentPath);
  
  if (!fs.existsSync(deploymentDir)) {
    fs.mkdirSync(deploymentDir, { recursive: true });
  }
  
  fs.writeFileSync(deploymentPath, JSON.stringify(results, null, 2));
}

/**
 * Generate verification commands for all deployed contracts
 * @param {Object} deploymentResults - Deployment results
 * @param {string} network - Network name
 * @returns {Array} Array of verification commands
 */
function generateVerificationCommands(deploymentResults, network) {
  const commands = [];
  
  // Main contracts
  if (deploymentResults.contracts.FullMigration) {
    commands.push(
      `npx hardhat verify --network ${network} ${deploymentResults.contracts.FullMigration} "${deploymentResults.deployer}"`
    );
  }
  
  if (deploymentResults.contracts.ZeroExOptimized) {
    commands.push(
      `npx hardhat verify --network ${network} ${deploymentResults.contracts.ZeroExOptimized} "${deploymentResults.contracts.FullMigration}"`
    );
  }
  
  // Feature contracts
  if (deploymentResults.contracts.features) {
    Object.entries(deploymentResults.contracts.features).forEach(([name, address]) => {
      commands.push(`npx hardhat verify --network ${network} ${address}`);
    });
  }
  
  // Additional contracts
  if (deploymentResults.contracts.additional) {
    Object.entries(deploymentResults.contracts.additional).forEach(([name, address]) => {
      commands.push(`npx hardhat verify --network ${network} ${address}`);
    });
  }
  
  return commands;
}

/**
 * Create verification script file
 * @param {Array} commands - Verification commands
 * @param {string} network - Network name
 * @param {string} outputPath - Output file path
 */
function createVerificationScript(commands, network, outputPath) {
  const script = `#!/bin/bash
# Contract verification script for ${network}
# Generated on ${new Date().toISOString()}

echo "Verifying contracts on ${network}..."

${commands.join('\n')}

echo "Verification complete!"
`;

  fs.writeFileSync(outputPath, script);
  
  // Make script executable on Unix systems
  if (process.platform !== 'win32') {
    fs.chmodSync(outputPath, '755');
  }
}

/**
 * Wait for transaction confirmation
 * @param {Object} tx - Transaction object
 * @param {number} confirmations - Number of confirmations to wait for
 * @returns {Object} Transaction receipt
 */
async function waitForConfirmation(tx, confirmations = 1) {
  console.log(`Waiting for ${confirmations} confirmation(s)...`);
  return await tx.wait(confirmations);
}

/**
 * Get contract factory with error handling
 * @param {Object} ethers - Ethers object
 * @param {string} contractName - Contract name
 * @returns {Object} Contract factory
 */
async function getContractFactory(ethers, contractName) {
  try {
    const [deployer] = await ethers.getSigners();
    const artifact = JSON.parse(
      fs.readFileSync(path.resolve(__dirname, `../dist/artifacts/${contractName}.json`))
    );
    return new ethers.ContractFactory(artifact.compilerOutput.abi, artifact.compilerOutput.evm.bytecode.object, deployer);
  } catch (error) {
    console.warn(`Failed to get contract factory for ${contractName}:`, error.message);
    return null;
  }
}

/**
 * Deploy contract with error handling
 * @param {Object} contractFactory - Contract factory
 * @param {Array} constructorArgs - Constructor arguments
 * @param {Object} deployOptions - Deployment options
 * @returns {Object} Deployed contract
 */
async function deployContract(contractFactory, constructorArgs = [], deployOptions = {}) {
  try {
    const contract = await contractFactory.deploy(...constructorArgs, deployOptions);
    await contract.deployed();
    return contract;
  } catch (error) {
    console.error(`Failed to deploy contract:`, error.message);
    throw error;
  }
}

/**
 * Verify contract with error handling
 * @param {Object} hre - Hardhat runtime environment
 * @param {string} address - Contract address
 * @param {Array} constructorArgs - Constructor arguments
 * @returns {boolean} Success status
 */
async function verifyContract(hre, address, constructorArgs = []) {
  try {
    await hre.run("verify:verify", {
      address: address,
      constructorArguments: constructorArgs,
    });
    return true;
  } catch (error) {
    console.warn(`Verification failed for ${address}:`, error.message);
    return false;
  }
}

module.exports = {
  loadDeploymentResults,
  saveDeploymentResults,
  generateVerificationCommands,
  createVerificationScript,
  waitForConfirmation,
  getContractFactory,
  deployContract,
  verifyContract
};
