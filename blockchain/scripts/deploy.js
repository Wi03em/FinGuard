const hre = require("hardhat");

async function main() {
    const [deployer] = await hre.ethers.getSigners();

    console.log("Deploying with account:", deployer.address);

    const Registry = await hre.ethers.getContractFactory("FraudProofRegistry");
    const registry = await Registry.deploy();

    await registry.waitForDeployment();

    const address = await registry.getAddress();

    console.log("FraudProofRegistry deployed at:", address);
    console.log("Network:", hre.network.name);
    console.log("Chain ID:", (await hre.ethers.provider.getNetwork()).chainId.toString());
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
