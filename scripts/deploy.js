const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();

  console.log("Deployer address:", deployer.address);

  // Deploy AuthorizationManager
  const AuthorizationManager = await hre.ethers.getContractFactory(
    "AuthorizationManager"
  );
  const authManager = await AuthorizationManager.deploy(deployer.address);
  await authManager.deployed();

  console.log("AuthorizationManager deployed at:", authManager.address);

  // Deploy SecureVault
  const SecureVault = await hre.ethers.getContractFactory("SecureVault");
  const vault = await SecureVault.deploy(authManager.address);
  await vault.deployed();

  console.log("SecureVault deployed at:", vault.address);

  const network = await hre.ethers.provider.getNetwork();
  console.log("Network chainId:", network.chainId);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
