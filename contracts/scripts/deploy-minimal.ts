import { ethers } from "hardhat";

function envAddr(name: string): string | undefined {
  const v = process.env[name]?.trim();
  return v && v.length > 0 ? v : undefined;
}

async function main() {
  const [deployer] = await ethers.getSigners();
  if (!deployer) {
    throw new Error(
      "No deployer account. For Sepolia, set DEPLOYER_PRIVATE_KEY in contracts/.env and fund it with Sepolia ETH."
    );
  }

  const network = await ethers.provider.getNetwork();
  const chainId = Number(network.chainId);
  console.log("Deploying Minimal RWA Staking demo");
  console.log("Deployer:", deployer.address, "chainId:", chainId);

  // --- Reward token: USDC on Sepolia (or MockUSDC fallback)
  const forceMock = envAddr("FORCE_MOCK_USDC") === "true";
  const sepoliaUsdc =
    envAddr("SEPOLIA_USDC_ADDRESS") || envAddr("USDC_ADDRESS") || envAddr("NEXT_PUBLIC_USDC_ADDRESS");

  let usdcAddr: string;
  if (chainId === 11155111 && sepoliaUsdc && !forceMock) {
    usdcAddr = sepoliaUsdc;
    console.log("Using existing USDC address:", usdcAddr);
  } else {
    const MockUSDC = await ethers.getContractFactory("MockUSDC");
    const usdc = await MockUSDC.deploy();
    await usdc.waitForDeployment();
    usdcAddr = await usdc.getAddress();
    console.log("Deployed MockUSDC:", usdcAddr);
  }

  // --- PropertyNFT (sale contract)
  const name = process.env.PROPERTY_NFT_NAME || "PropertyNFT";
  const symbol = process.env.PROPERTY_NFT_SYMBOL || "PROP";
  const baseURI = process.env.PROPERTY_NFT_BASE_URI || "ipfs://example/";
  const mintPriceWei = process.env.PROPERTY_NFT_MINT_PRICE_WEI
    ? BigInt(process.env.PROPERTY_NFT_MINT_PRICE_WEI)
    : ethers.parseEther("0.01");
  const maxSupply = process.env.PROPERTY_NFT_MAX_SUPPLY
    ? BigInt(process.env.PROPERTY_NFT_MAX_SUPPLY)
    : 100n;
  const maxPerWallet = process.env.PROPERTY_NFT_MAX_PER_WALLET
    ? BigInt(process.env.PROPERTY_NFT_MAX_PER_WALLET)
    : 5n;

  const PropertyNFT = await ethers.getContractFactory("PropertyNFT");
  const propertyNft = await PropertyNFT.deploy(
    name,
    symbol,
    baseURI,
    mintPriceWei,
    maxSupply,
    maxPerWallet
  );
  await propertyNft.waitForDeployment();
  const propertyNftAddr = await propertyNft.getAddress();
  console.log("PropertyNFT:", propertyNftAddr);

  // Default to sale active for demos (can be turned off later).
  const saleActive = (process.env.PROPERTY_NFT_SALE_ACTIVE || "true") === "true";
  if (saleActive) {
    await (await propertyNft.setSaleActive(true)).wait();
    console.log("PropertyNFT saleActive = true");
  }

  // --- PropertyStaking (staking + USDC rewards)
  const timeUnit = process.env.STAKING_TIME_UNIT_SECONDS
    ? BigInt(process.env.STAKING_TIME_UNIT_SECONDS)
    : 3600n;
  const rewardsPerUnitTime = process.env.STAKING_REWARDS_PER_UNIT_TIME
    ? BigInt(process.env.STAKING_REWARDS_PER_UNIT_TIME)
    : 1000n; // 0.001 USDC (6 decimals) per timeUnit per NFT

  const PropertyStaking = await ethers.getContractFactory("PropertyStaking");
  const staking = await PropertyStaking.deploy(propertyNftAddr, usdcAddr, timeUnit, rewardsPerUnitTime);
  await staking.waitForDeployment();
  const stakingAddr = await staking.getAddress();
  console.log("PropertyStaking:", stakingAddr);

  console.log("\n--- Export for root .env ---");
  console.log("NEXT_PUBLIC_WALLET_CHAIN_ID=11155111");
  console.log(`NEXT_PUBLIC_PROPERTY_NFT_ADDRESS=${propertyNftAddr}`);
  console.log(`NEXT_PUBLIC_PROPERTY_STAKING_ADDRESS=${stakingAddr}`);
  console.log(`NEXT_PUBLIC_USDC_ADDRESS=${usdcAddr}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

