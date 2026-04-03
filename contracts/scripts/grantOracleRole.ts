import { ethers } from "hardhat";

/**
 * Usage: ORACLE_ADDRESS=0x... npx hardhat run scripts/grantOracleRole.ts --network localhost
 * Grants ORACLE_ROLE on DividendVault and GoatRWANFT (if needed) to an address.
 */
async function main() {
  const oracle = process.env.ORACLE_ADDRESS;
  if (!oracle) throw new Error("Set ORACLE_ADDRESS");

  const [admin] = await ethers.getSigners();
  const vaultAddr = process.env.DIVIDEND_VAULT_ADDRESS;
  if (!vaultAddr) throw new Error("Set DIVIDEND_VAULT_ADDRESS");

  const vault = await ethers.getContractAt("DividendVault", vaultAddr);
  const ORACLE = await vault.ORACLE_ROLE();
  await (await vault.grantRole(ORACLE, oracle)).wait();
  console.log("Granted ORACLE_ROLE on DividendVault to", oracle);

  const nftAddr = process.env.GOAT_RWA_NFT_ADDRESS;
  if (nftAddr) {
    const nft = await ethers.getContractAt("GoatRWANFT", nftAddr);
    const OR_NFT = await nft.ORACLE_ROLE();
    await (await nft.grantRole(OR_NFT, oracle)).wait();
    console.log("Granted ORACLE_ROLE on GoatRWANFT to", oracle);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
