import { network } from "hardhat";

const { ethers, networkName } = await network.create();

console.log(`Deploying DocumentVerification to ${networkName}...`);

const contract = await ethers.deployContract("DocumentVerification");

console.log("Waiting for deployment...");
await contract.waitForDeployment();

console.log("Contract address:", await contract.getAddress());
console.log("Deployment successful!");
