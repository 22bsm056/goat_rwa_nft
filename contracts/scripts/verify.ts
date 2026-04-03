import { run } from "hardhat";

function must(name: string): string {
  const v = process.env[name]?.trim();
  if (!v) throw new Error(`Missing env ${name}`);
  return v;
}

async function main() {
  const usdt = must("NEXT_PUBLIC_USDT_ADDRESS");
  const nft = must("NEXT_PUBLIC_GOAT_RWA_NFT_ADDRESS");
  const sbt = must("NEXT_PUBLIC_SBT_CONTRACT_ADDRESS");
  const goat = must("NEXT_PUBLIC_GOAT_TOKEN_ADDRESS");
  const market = must("NEXT_PUBLIC_MARKETPLACE_ADDRESS");
  const vault = must("NEXT_PUBLIC_DIVIDEND_VAULT_ADDRESS");
  const gov = must("NEXT_PUBLIC_GOAT_GOVERNANCE_ADDRESS");
  const treasury = must("NEXT_PUBLIC_TREASURY_ADDRESS");

  const admin = process.env.SAFE_ADDRESS?.trim() || process.env.DEPLOYER_ADDRESS?.trim();
  if (!admin) {
    throw new Error("Set SAFE_ADDRESS (recommended) or DEPLOYER_ADDRESS (fallback) for constructor args");
  }

  console.log("Verifying GoatSBT...");
  await run("verify:verify", { address: sbt, constructorArguments: [admin] });

  console.log("Verifying GoatRWANFT...");
  await run("verify:verify", { address: nft, constructorArguments: [admin, sbt] });

  console.log("Verifying GoatToken...");
  await run("verify:verify", { address: goat, constructorArguments: [admin] });

  console.log("Verifying GoatMarketplace...");
  await run("verify:verify", { address: market, constructorArguments: [admin, nft, usdt, treasury] });

  console.log("Verifying DividendVault...");
  await run("verify:verify", { address: vault, constructorArguments: [admin, usdt, nft] });

  console.log("Verifying GoatGovernance...");
  await run("verify:verify", { address: gov, constructorArguments: [admin, nft, goat, 0n] });

  console.log("Done.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
