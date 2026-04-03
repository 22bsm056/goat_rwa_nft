import { ethers } from "hardhat";

function envAddr(name: string): string | undefined {
  const v = process.env[name]?.trim();
  return v && v.length > 0 ? v : undefined;
}

async function grantAndMaybeRenounce(params: {
  contractName: string;
  contractAddr: string;
  roleNames: string[];
  grantee: string;
  renounceFrom: string;
}) {
  const c = await ethers.getContractAt(params.contractName, params.contractAddr);
  for (const r of params.roleNames) {
    const role =
      r === "DEFAULT_ADMIN_ROLE"
        ? "0x0000000000000000000000000000000000000000000000000000000000000000"
        : await (c as any)[r]();
    const has = await (c as any).hasRole(role, params.grantee);
    if (!has) {
      await (await (c as any).grantRole(role, params.grantee)).wait();
      console.log(`Granted ${r} on ${params.contractName} to`, params.grantee);
    }
    if (params.renounceFrom !== params.grantee) {
      const fromHas = await (c as any).hasRole(role, params.renounceFrom);
      if (fromHas) {
        await (await (c as any).renounceRole(role, params.renounceFrom)).wait();
        console.log(`Renounced ${r} on ${params.contractName} from`, params.renounceFrom);
      }
    }
  }
}

async function main() {
  const signers = await ethers.getSigners();
  if (signers.length === 0) {
    console.error(
      "No deployer account for this network. For Sepolia, set DEPLOYER_PRIVATE_KEY in contracts/.env (64 hex chars, 0x optional) and fund the wallet with Sepolia ETH."
    );
    process.exit(1);
  }
  const deployer = signers[0];
  const treasury = process.env.TREASURY_ADDRESS || deployer.address;
  const safe = envAddr("SAFE_ADDRESS");
  const oracle = envAddr("ORACLE_ADDRESS");

  console.log("Deploying with:", deployer.address, "treasury:", treasury);

  const network = await ethers.provider.getNetwork();
  const chainId = Number(network.chainId);

  const sepoliaUsdt = envAddr("SEPOLIA_USDT_ADDRESS") || envAddr("USDT_ADDRESS");
  const forceMock = envAddr("FORCE_MOCK_USDT") === "true";

  let usdtAddr: string;
  let usdt: any | null = null;

  if (chainId === 11155111 && sepoliaUsdt && !forceMock) {
    usdtAddr = sepoliaUsdt;
    console.log("Using existing Sepolia USDT:", usdtAddr);
  } else {
    const MockUSDT = await ethers.getContractFactory("MockUSDT");
    usdt = await MockUSDT.deploy(deployer.address);
    await usdt.waitForDeployment();
    usdtAddr = await usdt.getAddress();
    console.log("MockUSDT:", usdtAddr);
  }

  // Doc order: USDT (ext), GoatToken, SBT, GoatRWANFT, Marketplace, Vault, Governance
  const GoatToken = await ethers.getContractFactory("GoatToken");
  const goat = await GoatToken.deploy(deployer.address);
  await goat.waitForDeployment();
  const goatAddr = await goat.getAddress();
  console.log("GoatToken:", goatAddr);

  const GoatSBT = await ethers.getContractFactory("GoatSBT");
  const sbt = await GoatSBT.deploy(deployer.address);
  await sbt.waitForDeployment();
  const sbtAddr = await sbt.getAddress();
  console.log("GoatSBT:", sbtAddr);

  const GoatRWANFT = await ethers.getContractFactory("GoatRWANFT");
  const nft = await GoatRWANFT.deploy(deployer.address, sbtAddr);
  await nft.waitForDeployment();
  const nftAddr = await nft.getAddress();
  console.log("GoatRWANFT:", nftAddr);

  const GoatMarketplace = await ethers.getContractFactory("GoatMarketplace");
  const market = await GoatMarketplace.deploy(deployer.address, nftAddr, usdtAddr, treasury);
  await market.waitForDeployment();
  const marketAddr = await market.getAddress();
  console.log("GoatMarketplace:", marketAddr);

  await (await nft.setMarketplace(marketAddr)).wait();
  console.log("Set NFT marketplace:", marketAddr);

  const MINTER_ROLE = await nft.MINTER_ROLE();
  if (!(await nft.hasRole(MINTER_ROLE, marketAddr))) {
    await (await nft.grantRole(MINTER_ROLE, marketAddr)).wait();
    console.log("Granted MINTER_ROLE on GoatRWANFT to marketplace");
  }

  const DividendVault = await ethers.getContractFactory("DividendVault");
  const vault = await DividendVault.deploy(deployer.address, usdtAddr, nftAddr);
  await vault.waitForDeployment();
  const vaultAddr = await vault.getAddress();
  console.log("DividendVault:", vaultAddr);

  const GoatGovernance = await ethers.getContractFactory("GoatGovernance");
  const gov = await GoatGovernance.deploy(deployer.address, nftAddr, goatAddr, 0n);
  await gov.waitForDeployment();
  const govAddr = await gov.getAddress();
  console.log("GoatGovernance:", govAddr);

  if (usdt) {
    const mintAmt = 1_000_000n * 10n ** 6n;
    await (await usdt.mint(deployer.address, mintAmt)).wait();
    console.log("Minted USDT to deployer");
  }

  if (safe) {
    console.log("\n--- Post-deploy role transfer to SAFE_ADDRESS ---");
    await grantAndMaybeRenounce({
      contractName: "GoatRWANFT",
      contractAddr: nftAddr,
      roleNames: ["DEFAULT_ADMIN_ROLE", "ADMIN_ROLE", "MINTER_ROLE"],
      grantee: safe,
      renounceFrom: deployer.address,
    });
    await grantAndMaybeRenounce({
      contractName: "GoatMarketplace",
      contractAddr: marketAddr,
      roleNames: ["DEFAULT_ADMIN_ROLE", "ADMIN_ROLE"],
      grantee: safe,
      renounceFrom: deployer.address,
    });
    await grantAndMaybeRenounce({
      contractName: "DividendVault",
      contractAddr: vaultAddr,
      roleNames: ["DEFAULT_ADMIN_ROLE", "ADMIN_ROLE"],
      grantee: safe,
      renounceFrom: deployer.address,
    });
    await grantAndMaybeRenounce({
      contractName: "GoatToken",
      contractAddr: goatAddr,
      roleNames: ["DEFAULT_ADMIN_ROLE", "MINTER_ROLE"],
      grantee: safe,
      renounceFrom: deployer.address,
    });
    await grantAndMaybeRenounce({
      contractName: "GoatSBT",
      contractAddr: sbtAddr,
      roleNames: ["DEFAULT_ADMIN_ROLE", "MINTER_ROLE"],
      grantee: safe,
      renounceFrom: deployer.address,
    });
    await grantAndMaybeRenounce({
      contractName: "GoatGovernance",
      contractAddr: govAddr,
      roleNames: ["DEFAULT_ADMIN_ROLE", "ADMIN_ROLE"],
      grantee: safe,
      renounceFrom: deployer.address,
    });
    // Marketplace keeps MINTER_ROLE on GoatRWANFT (granted before admin transfer; not renounced here).
  }

  if (oracle) {
    console.log("\n--- Post-deploy oracle role grant ---");
    const vaultC = await ethers.getContractAt("DividendVault", vaultAddr);
    const ORACLE = await (vaultC as any).ORACLE_ROLE();
    if (!(await (vaultC as any).hasRole(ORACLE, oracle))) {
      await (await (vaultC as any).grantRole(ORACLE, oracle)).wait();
      console.log("Granted ORACLE_ROLE on DividendVault to", oracle);
    }
  }

  console.log("\n--- Export for .env.local ---");
  console.log(`NEXT_PUBLIC_USDT_ADDRESS=${usdtAddr}`);
  console.log(`NEXT_PUBLIC_GOAT_RWA_NFT_ADDRESS=${nftAddr}`);
  console.log(`NEXT_PUBLIC_SBT_CONTRACT_ADDRESS=${sbtAddr}`);
  console.log(`NEXT_PUBLIC_GOAT_TOKEN_ADDRESS=${goatAddr}`);
  console.log(`NEXT_PUBLIC_MARKETPLACE_ADDRESS=${marketAddr}`);
  console.log(`NEXT_PUBLIC_DIVIDEND_VAULT_ADDRESS=${vaultAddr}`);
  console.log(`NEXT_PUBLIC_GOAT_GOVERNANCE_ADDRESS=${govAddr}`);
  console.log(`NEXT_PUBLIC_TREASURY_ADDRESS=${treasury}`);
  if (safe) console.log(`SAFE_ADDRESS=${safe}`);
  if (oracle) console.log(`ORACLE_ADDRESS=${oracle}`);
}

main().catch((e) => {
  console.error(e);
    process.exit(1);
  });
