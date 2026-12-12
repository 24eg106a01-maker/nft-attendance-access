const hre = require("hardhat");

async function main() {
  const Factory = await hre.ethers.getContractFactory("AttendanceAccess");
  const contract = await Factory.deploy();
  await contract.waitForDeployment();
  const address = await contract.getAddress();
  console.log("AttendanceAccess deployed to:", address);
  console.log("Copy this address into frontend/.env as VITE_CONTRACT_ADDRESS");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
