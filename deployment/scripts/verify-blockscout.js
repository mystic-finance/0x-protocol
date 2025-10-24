const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Starting Blockscout contract verification...");
  
  // Load deployment results
  const deploymentPath = path.join(__dirname, "..", "deployments", `${hre.network.name}.json`);
  
  if (!fs.existsSync(deploymentPath)) {
    console.error(`Deployment file not found: ${deploymentPath}`);
    console.error("Please run deployment first.");
    process.exit(1);
  }

  const deploymentResults = JSON.parse(fs.readFileSync(deploymentPath, "utf8"));
  console.log("Loaded deployment results for network:", deploymentResults.network);

  try {
    // Verify main contracts
    console.log("\n=== VERIFYING MAIN CONTRACTS ===");
    
    if (deploymentResults.contracts.FullMigration) {
      console.log("Verifying FullMigration...");
      try {
        await hre.run("verify:verify", {
          address: deploymentResults.contracts.FullMigration,
          constructorArguments: [deploymentResults.deployer],
        });
        console.log("✓ FullMigration verified");
      } catch (error) {
        console.warn("✗ FullMigration verification failed:", error.message);
      }
    }

    if (deploymentResults.contracts.ZeroExOptimized) {
      console.log("Verifying ZeroExOptimized...");
      try {
        await hre.run("verify:verify", {
          address: deploymentResults.contracts.ZeroExOptimized,
          constructorArguments: [deploymentResults.contracts.FullMigration],
        });
        console.log("✓ ZeroExOptimized verified");
      } catch (error) {
        console.warn("✗ ZeroExOptimized verification failed:", error.message);
      }
    }

    // Verify feature contracts
    console.log("\n=== VERIFYING FEATURE CONTRACTS ===");
    if (deploymentResults.contracts.features) {
      const features = deploymentResults.contracts.features;
      
      for (const [featureName, address] of Object.entries(features)) {
        console.log(`Verifying ${featureName}...`);
        try {
          await hre.run("verify:verify", {
            address: address,
            constructorArguments: [],
          });
          console.log(`✓ ${featureName} verified`);
        } catch (error) {
          console.warn(`✗ ${featureName} verification failed:`, error.message);
        }
      }
    }

    // Verify additional contracts
    console.log("\n=== VERIFYING ADDITIONAL CONTRACTS ===");
    if (deploymentResults.contracts.additional) {
      const additional = deploymentResults.contracts.additional;
      
      for (const [contractName, address] of Object.entries(additional)) {
        console.log(`Verifying ${contractName}...`);
        try {
          await hre.run("verify:verify", {
            address: address,
            constructorArguments: [],
          });
          console.log(`✓ ${contractName} verified`);
        } catch (error) {
          console.warn(`✗ ${contractName} verification failed:`, error.message);
        }
      }
    }

    console.log("\n=== VERIFICATION SUMMARY ===");
    console.log("Contract verification process completed.");
    console.log("Check the output above for any failed verifications.");
    console.log("You can also verify contracts manually using the commands in the deployment file.");

  } catch (error) {
    console.error("Verification process failed:", error);
    throw error;
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
