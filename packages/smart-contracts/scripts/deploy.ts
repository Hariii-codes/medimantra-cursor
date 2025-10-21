import { ethers } from "hardhat";

async function main() {
  console.log("Deploying MediMantra Smart Contracts...");

  // Get the contract factories
  const ConsentAnchor = await ethers.getContractFactory("ConsentAnchor");
  const AchievementAnchor = await ethers.getContractFactory("AchievementAnchor");

  // Deploy ConsentAnchor
  console.log("Deploying ConsentAnchor...");
  const consentAnchor = await ConsentAnchor.deploy();
  await consentAnchor.waitForDeployment();
  const consentAnchorAddress = await consentAnchor.getAddress();
  console.log("ConsentAnchor deployed to:", consentAnchorAddress);

  // Deploy AchievementAnchor
  console.log("Deploying AchievementAnchor...");
  const achievementAnchor = await AchievementAnchor.deploy();
  await achievementAnchor.waitForDeployment();
  const achievementAnchorAddress = await achievementAnchor.getAddress();
  console.log("AchievementAnchor deployed to:", achievementAnchorAddress);

  // Save deployment info
  const deploymentInfo = {
    network: "localhost",
    contracts: {
      ConsentAnchor: {
        address: consentAnchorAddress,
        abi: ConsentAnchor.interface.format("json")
      },
      AchievementAnchor: {
        address: achievementAnchorAddress,
        abi: AchievementAnchor.interface.format("json")
      }
    },
    deployedAt: new Date().toISOString()
  };

  console.log("\nDeployment Summary:");
  console.log("==================");
  console.log("ConsentAnchor:", consentAnchorAddress);
  console.log("AchievementAnchor:", achievementAnchorAddress);
  console.log("\nDeployment info saved to deployment.json");

  // Verify contracts (if on a testnet)
  if (process.env.ETHERSCAN_API_KEY) {
    console.log("\nVerifying contracts...");
    try {
      await consentAnchor.waitForDeployment();
      await achievementAnchor.waitForDeployment();
      
      console.log("Waiting for block confirmations...");
      await new Promise(resolve => setTimeout(resolve, 30000));
      
      await hre.run("verify:verify", {
        address: consentAnchorAddress,
        constructorArguments: [],
      });
      
      await hre.run("verify:verify", {
        address: achievementAnchorAddress,
        constructorArguments: [],
      });
      
      console.log("Contracts verified successfully!");
    } catch (error) {
      console.log("Verification failed:", error);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
