import { expect } from "chai";
import { ethers } from "hardhat";

const USDT_DECIMALS = 6n;

describe("DividendVault (epochs + snapshots)", function () {
  async function setup() {
    const [admin, alice, bob, carol] = await ethers.getSigners();

    const USDT = await ethers.getContractFactory("MockUSDT");
    const usdt = await USDT.deploy(admin.address);
    await usdt.waitForDeployment();

    const NFT = await ethers.getContractFactory("GoatRWANFT");
    const nft = await NFT.deploy(admin.address, ethers.ZeroAddress);
    await nft.waitForDeployment();

    const Vault = await ethers.getContractFactory("DividendVault");
    const vault = await Vault.deploy(admin.address, await usdt.getAddress(), await nft.getAddress());
    await vault.waitForDeployment();

    return { admin, alice, bob, carol, usdt, nft, vault };
  }

  it("distributes epoch USDT pro-rata using snapshot balances", async function () {
    const { admin, alice, bob, usdt, nft, vault } = await setup();

    const propertyId = 1n;
    await nft.mintPropertyNFT(alice.address, propertyId, 25n, "ipfs://p1");
    await nft.mintPropertyNFT(bob.address, propertyId, 75n, "ipfs://p1");

    await ethers.provider.send("hardhat_mine", ["0x2"]);

    const deposit = 1_000n * 10n ** USDT_DECIMALS;
    await vault.submitRevenueData(propertyId, deposit);

    expect(await vault.currentEpochId(propertyId)).to.equal(1n);

    await usdt.mint(admin.address, deposit);
    await usdt.connect(admin).approve(await vault.getAddress(), deposit);
    await vault.depositDividend(propertyId, 1n);

    const alicePendingShare = (deposit * 25n) / 100n;
    const bobPendingShare = (deposit * 75n) / 100n;

    const a0 = await usdt.balanceOf(alice.address);
    await vault.connect(alice).claimDividend(propertyId, 1n);
    expect(await usdt.balanceOf(alice.address)).to.equal(a0 + alicePendingShare);

    const b0 = await usdt.balanceOf(bob.address);
    await vault.connect(bob).claimDividend(propertyId, 1n);
    expect(await usdt.balanceOf(bob.address)).to.equal(b0 + bobPendingShare);

    await expect(vault.connect(alice).claimDividend(propertyId, 1n)).to.be.revertedWith("DividendVault: claimed");
  });

  it("new minter after snapshot cannot claim on that epoch", async function () {
    const { admin, alice, carol, usdt, nft, vault } = await setup();

    const propertyId = 2n;
    await nft.mintPropertyNFT(alice.address, propertyId, 100n, "ipfs://p2");
    await ethers.provider.send("hardhat_mine", ["0x2"]);

    const deposit = 500n * 10n ** USDT_DECIMALS;
    await vault.submitRevenueData(propertyId, deposit);

    await nft.mintPropertyNFT(carol.address, propertyId, 100n, "ipfs://p2");

    await usdt.mint(admin.address, deposit);
    await usdt.connect(admin).approve(await vault.getAddress(), deposit);
    await vault.depositDividend(propertyId, 1n);

    await expect(vault.connect(carol).claimDividend(propertyId, 1n)).to.be.revertedWith("DividendVault: no share");

    await vault.connect(alice).claimDividend(propertyId, 1n);
    expect(await usdt.balanceOf(alice.address)).to.equal(deposit);
  });

  it("claimAllDividends settles multiple epochs", async function () {
    const { admin, alice, usdt, nft, vault } = await setup();

    const propertyId = 3n;
    await nft.mintPropertyNFT(alice.address, propertyId, 10n, "ipfs://p3");
    await ethers.provider.send("hardhat_mine", ["0x2"]);

    const d1 = 100n * 10n ** USDT_DECIMALS;
    const d2 = 200n * 10n ** USDT_DECIMALS;

    await vault.submitRevenueData(propertyId, d1);
    await ethers.provider.send("hardhat_mine", ["0x1"]);
    await vault.submitRevenueData(propertyId, d2);

    const total = d1 + d2;
    await usdt.mint(admin.address, total);
    await usdt.connect(admin).approve(await vault.getAddress(), total);
    await vault.depositDividend(propertyId, 1n);
    await vault.depositDividend(propertyId, 2n);

    const before = await usdt.balanceOf(alice.address);
    await vault.connect(alice).claimAllDividends([propertyId]);
    const gain = (await usdt.balanceOf(alice.address)) - before;
    expect(gain).to.equal(d1 + d2);
  });
});
