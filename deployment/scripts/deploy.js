const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Starting 0x Protocol deployment...");
  
  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);
  console.log("Account balance:", (await deployer.getBalance()).toString());

  // Create deployment results object
  const deploymentResults = {
    network: hre.network.name,
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
    contracts: {}
  };

  try {
    // 1. Deploy FullMigration contract
    console.log("\n1. Deploying FullMigration contract...");
    const FullMigration = await ethers.getContractFactory("FullMigration");
    const fullMigration = await FullMigration.deploy(deployer.address);
    await fullMigration.deployed();
    console.log("FullMigration deployed to:", fullMigration.address);
    deploymentResults.contracts.FullMigration = fullMigration.address;

    // 2. Deploy ZeroExOptimized contract
    console.log("\n2. Deploying ZeroExOptimized contract...");
    const ZeroExOptimized = await ethers.getContractFactory("ZeroExOptimized");
    const zeroExOptimized = await ZeroExOptimized.deploy(fullMigration.address);
    await zeroExOptimized.deployed();
    console.log("ZeroExOptimized deployed to:", zeroExOptimized.address);
    deploymentResults.contracts.ZeroExOptimized = zeroExOptimized.address;

    // 3. Deploy Feature contracts
    console.log("\n3. Deploying Feature contracts...");
    const features = {};

    // Deploy SimpleFunctionRegistryFeature
    const SimpleFunctionRegistryFeature = await ethers.getContractFactory("SimpleFunctionRegistryFeature");
    const simpleFunctionRegistry = await SimpleFunctionRegistryFeature.deploy();
    await simpleFunctionRegistry.deployed();
    console.log("SimpleFunctionRegistryFeature deployed to:", simpleFunctionRegistry.address);
    features.registry = simpleFunctionRegistry.address;

    // Deploy OwnableFeature
    const OwnableFeature = await ethers.getContractFactory("OwnableFeature");
    const ownable = await OwnableFeature.deploy();
    await ownable.deployed();
    console.log("OwnableFeature deployed to:", ownable.address);
    features.ownable = ownable.address;

    // Deploy TransformERC20Feature
    const TransformERC20Feature = await ethers.getContractFactory("TransformERC20Feature");
    const transformERC20 = await TransformERC20Feature.deploy();
    await transformERC20.deployed();
    console.log("TransformERC20Feature deployed to:", transformERC20.address);
    features.transformERC20 = transformERC20.address;

    // Deploy MetaTransactionsFeature
    const MetaTransactionsFeature = await ethers.getContractFactory("MetaTransactionsFeature");
    const metaTransactions = await MetaTransactionsFeature.deploy();
    await metaTransactions.deployed();
    console.log("MetaTransactionsFeature deployed to:", metaTransactions.address);
    features.metaTransactions = metaTransactions.address;

    // Deploy NativeOrdersFeature
    const NativeOrdersFeature = await ethers.getContractFactory("NativeOrdersFeature");
    const nativeOrders = await NativeOrdersFeature.deploy();
    await nativeOrders.deployed();
    console.log("NativeOrdersFeature deployed to:", nativeOrders.address);
    features.nativeOrders = nativeOrders.address;

    // Deploy OtcOrdersFeature
    const OtcOrdersFeature = await ethers.getContractFactory("OtcOrdersFeature");
    const otcOrders = await OtcOrdersFeature.deploy();
    await otcOrders.deployed();
    console.log("OtcOrdersFeature deployed to:", otcOrders.address);
    features.otcOrders = otcOrders.address;

    deploymentResults.contracts.features = features;

    // 4. Execute migration
    console.log("\n4. Executing migration...");
    
    // Prepare migration parameters
    const migrateOpts = {
      transformerDeployer: deployer.address // You can change this to a specific transformer deployer address
    };

    // Execute the migration
    const migrationTx = await fullMigration.migrateZeroEx(
      deployer.address, // owner
      zeroExOptimized.address, // zeroEx
      features, // features
      migrateOpts // migrateOpts
    );
    
    await migrationTx.wait();
    console.log("Migration completed successfully!");

    // 5. Save deployment results
    const deploymentPath = path.join(__dirname, "..", "deployments", `${hre.network.name}.json`);
    const deploymentDir = path.dirname(deploymentPath);
    
    if (!fs.existsSync(deploymentDir)) {
      fs.mkdirSync(deploymentDir, { recursive: true });
    }
    
    fs.writeFileSync(deploymentPath, JSON.stringify(deploymentResults, null, 2));
    console.log(`\nDeployment results saved to: ${deploymentPath}`);

    // 6. Print summary
    console.log("\n=== DEPLOYMENT SUMMARY ===");
    console.log("Network:", hre.network.name);
    console.log("Deployer:", deployer.address);
    console.log("FullMigration:", fullMigration.address);
    console.log("ZeroExOptimized:", zeroExOptimized.address);
    console.log("Features deployed:", Object.keys(features).length);
    
    console.log("\n=== CONTRACT VERIFICATION ===");
    console.log("To verify contracts on Blockscout, run:");
    console.log(`npx hardhat verify --network ${hre.network.name} ${fullMigration.address} "${deployer.address}"`);
    console.log(`npx hardhat verify --network ${hre.network.name} ${zeroExOptimized.address} "${fullMigration.address}"`);
    
    // Verify feature contracts
    Object.entries(features).forEach(([name, address]) => {
      console.log(`npx hardhat verify --network ${hre.network.name} ${address}`);
    });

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
