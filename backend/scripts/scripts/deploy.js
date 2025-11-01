// scripts/deploy.js
const hre = require("hardhat");

async function main() {
    const [owner] = await hre.ethers.getSigners();

    console.log("Deploying contracts with the account:", owner.address);

    // For now, we'll use a placeholder (zero) address for the ZKP Verifier
    // We can update this later when the ZKP part is ready.
    const zeroAddress = "0x0000000000000000000000000000000000000000";

    const CaseFactory = await hre.ethers.getContractFactory("CaseFactory");
    const caseFactory = await CaseFactory.deploy(zeroAddress); // Pass verifier address
    await caseFactory.waitForDeployment();

    console.log(`CaseFactory contract deployed to: ${caseFactory.target}`);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});