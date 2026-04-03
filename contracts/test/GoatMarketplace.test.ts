import { expect } from "chai";
import { ethers } from "hardhat";

const USDT_DECIMALS = 6n;

describe("GoatMarketplace", function () {
  it("mints ERC1155 fractions on buy after register + Active + KYC", async function () {
    const [admin, buyer, treasury] = await ethers.getSigners();

    const USDT = await ethers.getContractFactory("MockUSDT");
    const usdt = await USDT.deploy(admin.address);
    await usdt.waitForDeployment();

    const SBT = await ethers.getContractFactory("GoatSBT");
    const sbt = await SBT.deploy(admin.address);
    await sbt.waitForDeployment();

    const NFT = await ethers.getContractFactory("GoatRWANFT");
    const nft = await NFT.deploy(admin.address, await sbt.getAddress());
    await nft.waitForDeployment();

    const Market = await ethers.getContractFactory("GoatMarketplace");
    const market = await Market.deploy(admin.address, await nft.getAddress(), await usdt.getAddress(), treasury.address);
    await market.waitForDeployment();

    await (await nft.setMarketplace(await market.getAddress())).wait();
    const MINTER_ROLE = await nft.MINTER_ROLE();
    await (await nft.grantRole(MINTER_ROLE, await market.getAddress())).wait();

    const propertyId = 1n;
    const totalFractions = 100n;
    await (await nft.registerProperty(propertyId, "ipfs://p1")).wait();
    await (await nft.setPropertyStatus(propertyId, 1)).wait(); // Active

    await (await sbt.mintSBT(buyer.address, "ipfs://kyc")).wait();

    const pricePer = 12_500_000n;
    await (await market.listProperty(propertyId, pricePer, totalFractions)).wait();

    const buyAmount = 4n;
    const cost = pricePer * buyAmount;
    await usdt.mint(buyer.address, 1_000n * 10n ** USDT_DECIMALS);
    await usdt.connect(buyer).approve(await market.getAddress(), cost);

    const treasuryBefore = await usdt.balanceOf(treasury.address);
    await expect(market.connect(buyer).buyFraction(propertyId, buyAmount)).to.emit(market, "FractionsPurchased");

    expect(await nft.balanceOf(buyer.address, propertyId)).to.equal(buyAmount);
    expect(await usdt.balanceOf(treasury.address)).to.equal(treasuryBefore + cost);

    const listing = await market.listings(propertyId);
    expect(listing.sold).to.equal(buyAmount);
    expect(listing.active).to.equal(true);
  });

  it("reverts buy for non-KYC when SBT is configured", async function () {
    const [admin, buyer, treasury] = await ethers.getSigners();

    const USDT = await ethers.getContractFactory("MockUSDT");
    const usdt = await USDT.deploy(admin.address);
    await usdt.waitForDeployment();

    const SBT = await ethers.getContractFactory("GoatSBT");
    const sbt = await SBT.deploy(admin.address);
    await sbt.waitForDeployment();

    const NFT = await ethers.getContractFactory("GoatRWANFT");
    const nft = await NFT.deploy(admin.address, await sbt.getAddress());
    await nft.waitForDeployment();

    const Market = await ethers.getContractFactory("GoatMarketplace");
    const market = await Market.deploy(admin.address, await nft.getAddress(), await usdt.getAddress(), treasury.address);
    await market.waitForDeployment();

    await (await nft.setMarketplace(await market.getAddress())).wait();
    await (await nft.grantRole(await nft.MINTER_ROLE(), await market.getAddress())).wait();

    await (await nft.registerProperty(1n, "ipfs://p1")).wait();
    await (await nft.setPropertyStatus(1n, 1)).wait();
    await (await market.listProperty(1n, 1_000_000n, 10n)).wait();

    await usdt.mint(buyer.address, 100n * 10n ** USDT_DECIMALS);
    await usdt.connect(buyer).approve(await market.getAddress(), 100n * 10n ** USDT_DECIMALS);

    await expect(market.connect(buyer).buyFraction(1n, 1n)).to.be.revertedWith("GoatRWANFT: KYC");
  });

  it("reverts when not listed / sold out / paused / not active property", async function () {
    const [admin, buyer, treasury] = await ethers.getSigners();

    const USDT = await ethers.getContractFactory("MockUSDT");
    const usdt = await USDT.deploy(admin.address);
    await usdt.waitForDeployment();

    const zero = ethers.ZeroAddress;
    const NFT = await ethers.getContractFactory("GoatRWANFT");
    const nft = await NFT.deploy(admin.address, zero);
    await nft.waitForDeployment();

    const Market = await ethers.getContractFactory("GoatMarketplace");
    const market = await Market.deploy(admin.address, await nft.getAddress(), await usdt.getAddress(), treasury.address);
    await market.waitForDeployment();

    await (await nft.setMarketplace(await market.getAddress())).wait();
    await (await nft.grantRole(await nft.MINTER_ROLE(), await market.getAddress())).wait();

    await expect(market.connect(buyer).buyFraction(1, 1)).to.be.revertedWith("GoatMarketplace: not listed");

    await (await nft.registerProperty(1n, "ipfs://p1")).wait();
    await expect(market.listProperty(1n, 1_000_000n, 2)).to.be.revertedWith("GoatMarketplace: not active");

    await (await nft.setPropertyStatus(1n, 1)).wait();
    await (await market.listProperty(1n, 1_000_000n, 2)).wait();

    await usdt.mint(buyer.address, 100n * 10n ** USDT_DECIMALS);
    await usdt.connect(buyer).approve(await market.getAddress(), 100n * 10n ** USDT_DECIMALS);

    await market.connect(buyer).buyFraction(1n, 2n);
    await expect(market.connect(buyer).buyFraction(1n, 1n)).to.be.revertedWith("GoatMarketplace: not listed");

    await (await nft.registerProperty(2n, "ipfs://p2")).wait();
    await (await nft.setPropertyStatus(2n, 1)).wait();
    await market.pause();
    await expect(market.listProperty(2n, 1_000_000n, 1)).to.be.revertedWithCustomError(market, "EnforcedPause");
    await expect(market.connect(buyer).buyFraction(2n, 1)).to.be.revertedWithCustomError(market, "EnforcedPause");
  });
});
