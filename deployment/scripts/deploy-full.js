const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Starting comprehensive 0x Protocol deployment...");
  
  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);
  console.log("Account balance:", (await deployer.getBalance()).toString());

  // Create deployment results object
  const deploymentResults = {
    network: hre.network.name,
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
    contracts: {},
    verificationCommands: []
  };

  try {
    // 1. Deploy FullMigration contract
    console.log("\n=== 1. DEPLOYING FULLMIGRATION ===");
    const FullMigration = await ethers.getContractFactory("FullMigration");
    const fullMigration = await FullMigration.deploy(deployer.address);
    await fullMigration.deployed();
    console.log("FullMigration deployed to:", fullMigration.address);
    deploymentResults.contracts.FullMigration = fullMigration.address;
    deploymentResults.verificationCommands.push(
      `npx hardhat verify --network ${hre.network.name} ${fullMigration.address} "${deployer.address}"`
    );

    // 2. Deploy ZeroExOptimized contract
    console.log("\n=== 2. DEPLOYING ZEROEXOPTIMIZED ===");
    const ZeroExOptimized = await ethers.getContractFactory("ZeroExOptimized");
    const zeroExOptimized = await ZeroExOptimized.deploy(fullMigration.address);
    await zeroExOptimized.deployed();
    console.log("ZeroExOptimized deployed to:", zeroExOptimized.address);
    deploymentResults.contracts.ZeroExOptimized = zeroExOptimized.address;
    deploymentResults.verificationCommands.push(
      `npx hardhat verify --network ${hre.network.name} ${zeroExOptimized.address} "${fullMigration.address}"`
    );

    // 3. Deploy all Feature contracts
    console.log("\n=== 3. DEPLOYING FEATURE CONTRACTS ===");
    const features = {};

    // Core features
    const featureContracts = [
      "SimpleFunctionRegistryFeature",
      "OwnableFeature", 
      "TransformERC20Feature",
      "MetaTransactionsFeature",
      "NativeOrdersFeature",
      "OtcOrdersFeature",
      "ERC165Feature",
      "FundRecoveryFeature",
      "TokenSpenderFeature",
      "LiquidityProviderFeature",
      "UniswapFeature",
      "UniswapV3Feature",
      "PancakeSwapFeature",
      "BatchFillNativeOrdersFeature"
    ];

    for (const contractName of featureContracts) {
      try {
        console.log(`Deploying ${contractName}...`);
        const ContractFactory = await ethers.getContractFactory(contractName);
        const contract = await ContractFactory.deploy();
        await contract.deployed();
        
        const featureName = contractName.replace("Feature", "").toLowerCase();
        features[featureName] = contract.address;
        console.log(`${contractName} deployed to:`, contract.address);
        
        deploymentResults.verificationCommands.push(
          `npx hardhat verify --network ${hre.network.name} ${contract.address}`
        );
      } catch (error) {
        console.warn(`Failed to deploy ${contractName}:`, error.message);
      }
    }

    deploymentResults.contracts.features = features;

    // 4. Deploy additional contracts from artifacts
    console.log("\n=== 4. DEPLOYING ADDITIONAL CONTRACTS ===");
    const additionalContracts = [
      "WETH9",
      "ZRXToken", 
      "ERC20Token",
      "ERC721Token",
      "DummyERC20Token",
      "DummyERC721Token"
    ];

    const additionalDeployments = {};
    for (const contractName of additionalContracts) {
      try {
        console.log(`Deploying ${contractName}...`);
        const ContractFactory = await ethers.getContractFactory(contractName);
        const contract = await ContractFactory.deploy();
        await contract.deployed();
        
        additionalDeployments[contractName] = contract.address;
        console.log(`${contractName} deployed to:`, contract.address);
        
        deploymentResults.verificationCommands.push(
          `npx hardhat verify --network ${hre.network.name} ${contract.address}`
        );
      } catch (error) {
        console.warn(`Failed to deploy ${contractName}:`, error.message);
      }
    }

    deploymentResults.contracts.additional = additionalDeployments;

    // 5. Execute migration
    console.log("\n=== 5. EXECUTING MIGRATION ===");
    
    // Prepare migration parameters
    const migrateOpts = {
      transformerDeployer: deployer.address
    };

    // Execute the migration
    console.log("Executing migrateZeroEx...");
    const migrationTx = await fullMigration.migrateZeroEx(
      deployer.address, // owner
      zeroExOptimized.address, // zeroEx
      {
        registry: features.registry,
        ownable: features.ownable,
        transformERC20: features.transformerc20,
        metaTransactions: features.metatransactions,
        nativeOrders: features.nativeorders,
        otcOrders: features.otcorders
      }, // features
      migrateOpts // migrateOpts
    );
    
    await migrationTx.wait();
    console.log("Migration completed successfully!");

    // 6. Save deployment results
    const deploymentPath = path.join(__dirname, "..", "deployments", `${hre.network.name}.json`);
    const deploymentDir = path.dirname(deploymentPath);
    
    if (!fs.existsSync(deploymentDir)) {
      fs.mkdirSync(deploymentDir, { recursive: true });
    }
    
    fs.writeFileSync(deploymentPath, JSON.stringify(deploymentResults, null, 2));
    console.log(`\nDeployment results saved to: ${deploymentPath}`);

    // 7. Print comprehensive summary
    console.log("\n=== DEPLOYMENT SUMMARY ===");
    console.log("Network:", hre.network.name);
    console.log("Deployer:", deployer.address);
    console.log("FullMigration:", fullMigration.address);
    console.log("ZeroExOptimized:", zeroExOptimized.address);
    console.log("Features deployed:", Object.keys(features).length);
    console.log("Additional contracts deployed:", Object.keys(additionalDeployments).length);
    
    console.log("\n=== CONTRACT VERIFICATION COMMANDS ===");
    console.log("Run these commands to verify contracts on Blockscout:");
    deploymentResults.verificationCommands.forEach((command, index) => {
      console.log(`${index + 1}. ${command}`);
    });

    // 8. Create verification script
    const verificationScriptPath = path.join(__dirname, "..", "verify-contracts.sh");
    const verificationScript = `#!/bin/bash
# Contract verification script for ${hre.network.name}
# Generated on ${new Date().toISOString()}

echo "Verifying contracts on ${hre.network.name}..."

${deploymentResults.verificationCommands.join('\n')}

echo "Verification complete!"
`;

    fs.writeFileSync(verificationScriptPath, verificationScript);
    console.log(`\nVerification script created: ${verificationScriptPath}`);

  } catch (error) {
    console.error("Deployment failed:", error);
    throw error;
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
