const { ethers } = require("hardhat");
const {
  saveDeploymentResults,
  generateVerificationCommands,
  createVerificationScript,
  waitForConfirmation,
  getContractFactory,
  deployContract,
  verifyContract
} = require("./utils");

async function main() {
  console.log("Starting optimized 0x Protocol deployment...");
  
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
    gasUsed: {},
    txHashes: {}
  };

  const plumeAddress = "0xEa237441c92CAe6FC17Caaf9a7acB3f953be4bd1"
  const stakingAddress = "0x0000000000000000000000000000000000000000"

  try {
    // 1. Deploy FullMigration contract
    console.log("\n=== 1. DEPLOYING FULLMIGRATION ===");
    const FullMigrationFactory = await getContractFactory(ethers, "FullMigration");
    if (!FullMigrationFactory) {
      throw new Error("Failed to get FullMigration factory");
    }
    
    const fullMigration = await deployContract(FullMigrationFactory, [deployer.address]);
    console.log("FullMigration deployed to:", fullMigration.address);
    deploymentResults.contracts.FullMigration = fullMigration.address;
    deploymentResults.gasUsed.FullMigration = (await fullMigration.deployTransaction.wait()).gasUsed.toString();
    deploymentResults.txHashes.FullMigration = fullMigration.deployTransaction.hash;

    // 2. Deploy ZeroExOptimized contract
    console.log("\n=== 2. DEPLOYING ZEROEXOPTIMIZED ===");
    const ZeroExOptimizedFactory = await getContractFactory(ethers, "ZeroExOptimized");
    if (!ZeroExOptimizedFactory) {
      throw new Error("Failed to get ZeroExOptimized factory");
    }
    
    const zeroExOptimized = await deployContract(ZeroExOptimizedFactory, [fullMigration.address]);
    console.log("ZeroExOptimized deployed to:", zeroExOptimized.address);
    deploymentResults.contracts.ZeroExOptimized = zeroExOptimized.address;
    deploymentResults.gasUsed.ZeroExOptimized = (await zeroExOptimized.deployTransaction.wait()).gasUsed.toString();
    deploymentResults.txHashes.ZeroExOptimized = zeroExOptimized.deployTransaction.hash;

    const FeeCollectorControllerFactory = await getContractFactory(ethers, "FeeCollectorController");
    if (!FeeCollectorControllerFactory) {
      throw new Error("Failed to get FeeCollectorController factory");
    }
    const feeCollectorController = await deployContract(FeeCollectorControllerFactory, [plumeAddress, stakingAddress]);
    console.log("FeeCollectorController deployed to:", feeCollectorController.address);
    deploymentResults.contracts.FeeCollectorController = feeCollectorController.address;
    deploymentResults.gasUsed.FeeCollectorController = (await feeCollectorController.deployTransaction.wait()).gasUsed.toString();
    deploymentResults.txHashes.FeeCollectorController = feeCollectorController.deployTransaction.hash;

    // 3. Deploy Feature contracts
    console.log("\n=== 3. DEPLOYING FEATURE CONTRACTS ===");
    const features = {};

    const featureContracts = [
      "SimpleFunctionRegistryFeature",
      "OwnableFeature", 
      "TransformERC20Feature",
      "MetaTransactionsFeature",
      "NativeOrdersFeature",
      "OtcOrdersFeature"
    ];

    const featureDeploymentData = [
      {
        contractName: "SimpleFunctionRegistryFeature",
        constructorArgs: []
      },
      {
        contractName: "OwnableFeature",
        constructorArgs: []
      },
      {
        contractName: "TransformERC20Feature",
        constructorArgs: []
      },
      {
        contractName: "MetaTransactionsFeature",
        constructorArgs: [zeroExOptimized.address]
      },
      {
        contractName: "NativeOrdersFeature",
        constructorArgs: [zeroExOptimized.address, plumeAddress, stakingAddress, feeCollectorController.address, 0]
      },
      {
        contractName: "OtcOrdersFeature",
        constructorArgs: [zeroExOptimized.address, plumeAddress]
      }
    ]

    for (const {contractName, constructorArgs} of featureContracts) {
      try {
        console.log(`Deploying ${contractName}...`);
        const ContractFactory = await getContractFactory(ethers, contractName);
        if (ContractFactory) {
          const contract = await deployContract(ContractFactory, constructorArgs);
          const featureName = contractName.replace("Feature", "").toLowerCase();
          features[featureName] = contract.address;
          console.log(`${contractName} deployed to:`, contract.address);
          
          // Store gas usage and transaction hash
          const receipt = await contract.deployTransaction.wait();
          deploymentResults.gasUsed[contractName] = receipt.gasUsed.toString();
          deploymentResults.txHashes[contractName] = contract.deployTransaction.hash;
        }
      } catch (error) {
        console.warn(`Failed to deploy ${contractName}:`, error.message);
      }
    }

    deploymentResults.contracts.features = features;

    // 4. Deploy additional contracts
    // console.log("\n=== 4. DEPLOYING ADDITIONAL CONTRACTS ===");
    // const additionalContracts = [
    //   "WETH9",
    //   "ZRXToken", 
    //   "ERC20Token"
    // ];

    // const additionalDeployments = {};
    // for (const contractName of additionalContracts) {
    //   try {
    //     console.log(`Deploying ${contractName}...`);
    //     const ContractFactory = await getContractFactory(ethers, contractName);
    //     if (ContractFactory) {
    //       const contract = await deployContract(ContractFactory);
    //       additionalDeployments[contractName] = contract.address;
    //       console.log(`${contractName} deployed to:`, contract.address);
          
    //       // Store gas usage and transaction hash
    //       const receipt = await contract.deployTransaction.wait();
    //       deploymentResults.gasUsed[contractName] = receipt.gasUsed.toString();
    //       deploymentResults.txHashes[contractName] = contract.deployTransaction.hash;
    //     }
    //   } catch (error) {
    //     console.warn(`Failed to deploy ${contractName}:`, error.message);
    //   }
    // }

    // deploymentResults.contracts.additional = additionalDeployments;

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
    
    const migrationReceipt = await waitForConfirmation(migrationTx);
    console.log("Migration completed successfully!");
    deploymentResults.gasUsed.Migration = migrationReceipt.gasUsed.toString();
    deploymentResults.txHashes.Migration = migrationTx.hash;

    // 6. Save deployment results
    saveDeploymentResults(hre.network.name, deploymentResults);
    console.log(`\nDeployment results saved to: deployments/${hre.network.name}.json`);

    // 7. Generate verification commands
    const verificationCommands = generateVerificationCommands(deploymentResults, hre.network.name);
    deploymentResults.verificationCommands = verificationCommands;

    // 8. Create verification script
    const verificationScriptPath = `verify-contracts-${hre.network.name}.sh`;
    createVerificationScript(verificationCommands, hre.network.name, verificationScriptPath);
    console.log(`Verification script created: ${verificationScriptPath}`);

    // 9. Print comprehensive summary
    console.log("\n=== DEPLOYMENT SUMMARY ===");
    console.log("Network:", hre.network.name);
    console.log("Deployer:", deployer.address);
    console.log("FullMigration:", deploymentResults.contracts.FullMigration);
    console.log("ZeroExOptimized:", deploymentResults.contracts.ZeroExOptimized);
    console.log("Features deployed:", Object.keys(features).length);
    console.log("Additional contracts deployed:", Object.keys(additionalDeployments).length);
    
    // Calculate total gas used
    const totalGasUsed = Object.values(deploymentResults.gasUsed)
      .reduce((sum, gas) => sum + parseInt(gas), 0);
    console.log("Total gas used:", totalGasUsed.toLocaleString());
    
    console.log("\n=== CONTRACT VERIFICATION ===");
    console.log("Run the verification script or use individual commands:");
    console.log(`bash ${verificationScriptPath}`);

    // 10. Optional: Auto-verify contracts
    console.log("\n=== AUTO-VERIFYING CONTRACTS ===");
    
    // Verify main contracts
    await verifyContract(hre, deploymentResults.contracts.FullMigration, [deploymentResults.deployer]);
    await verifyContract(hre, deploymentResults.contracts.ZeroExOptimized, [deploymentResults.contracts.FullMigration]);
    
    // Verify feature contracts
    for (const [name, address] of Object.entries(features)) {
      await verifyContract(hre, address);
    }
    
    // Verify additional contracts
    // for (const [name, address] of Object.entries(additionalDeployments)) {
    //   await verifyContract(hre, address);
    // }
  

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
