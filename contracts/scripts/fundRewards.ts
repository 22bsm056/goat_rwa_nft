import { ethers, config } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Funding rewards from deployer:", deployer.address);

  // Hardcoded addresses from recent deploy
  const USDC_ADDR = "0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9";
  const STAKING_ADDR = "0xa513E6E4b8f2a923D98304ec87F64353C4D5C853";

  // Connect to USDC
  const usdc = await ethers.getContractAt("MockUSDC", USDC_ADDR);
  
  // Amount to fund: 1,000,000 USDC
  const amountToFund = ethers.parseUnits("1000000", 6);

  console.log(`Approving ${ethers.formatUnits(amountToFund, 6)} USDC for Staking contract...`);
  let tx = await usdc.approve(STAKING_ADDR, amountToFund);
  await tx.wait();
  console.log("Approval successful");

  // Connect to Staking
  const staking = await ethers.getContractAt("PropertyStaking", STAKING_ADDR);

  console.log("Funding staking contract...");
  tx = await staking.fundRewards(amountToFund);
  await tx.wait();
  
  console.log("Successfully funded the staking contract with 1,000,000 USDC!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
