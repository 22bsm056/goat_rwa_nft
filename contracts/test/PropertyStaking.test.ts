import { expect } from "chai";
import { ethers } from "hardhat";
import { time } from "@nomicfoundation/hardhat-network-helpers";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";

describe("Goat RWA — PropertyNFT & PropertyStaking", function () {
  // ── Contracts ──
  let propertyNFT: any;
  let propertyStaking: any;
  let mockUSDC: any;

  // ── Signers ──
  let owner: SignerWithAddress;
  let alice: SignerWithAddress;
  let bob: SignerWithAddress;

  // ── Constants ──
  const NFT_NAME = "Goat RWA Property";
  const NFT_SYMBOL = "GRWA";
  const BASE_URI = "ipfs://QmTest/";
  const MINT_PRICE = ethers.parseEther("0.01");
  const MAX_SUPPLY = 100;
  const MAX_PER_WALLET = 5;

  const TIME_UNIT = 3600; // 1 hour
  const REWARDS_PER_UNIT_TIME = 1000; // 0.001 USDC per hour per NFT
  const USDC_DECIMALS = 6;

  // ── Helper: mint tokens to a user ──
  async function mintNFTs(user: SignerWithAddress, quantity: number): Promise<number[]> {
    const tx = await propertyNFT
      .connect(user)
      .publicMint(quantity, { value: MINT_PRICE * BigInt(quantity) });
    const receipt = await tx.wait();

    // Get minted token IDs
    const tokenIds: number[] = [];
    const balance = await propertyNFT.balanceOf(user.address);
    for (let i = balance - BigInt(quantity); i < balance; i++) {
      const tokenId = await propertyNFT.tokenOfOwnerByIndex(user.address, i);
      tokenIds.push(Number(tokenId));
    }
    return tokenIds;
  }

  // ── Helper: approve + stake ──
  async function stakeNFTs(user: SignerWithAddress, tokenIds: number[]) {
    await propertyNFT.connect(user).setApprovalForAll(await propertyStaking.getAddress(), true);
    await propertyStaking.connect(user).stake(tokenIds);
  }

  // ── Deploy fresh contracts before each test ──
  beforeEach(async function () {
    [owner, alice, bob] = await ethers.getSigners();

    // Deploy MockUSDC
    const MockUSDC = await ethers.getContractFactory("MockUSDC");
    mockUSDC = await MockUSDC.deploy();
    await mockUSDC.waitForDeployment();

    // Deploy PropertyNFT
    const PropertyNFT = await ethers.getContractFactory("PropertyNFT");
    propertyNFT = await PropertyNFT.deploy(
      NFT_NAME,
      NFT_SYMBOL,
      BASE_URI,
      MINT_PRICE,
      MAX_SUPPLY,
      MAX_PER_WALLET
    );
    await propertyNFT.waitForDeployment();

    // Activate sale
    await propertyNFT.setSaleActive(true);

    // Deploy PropertyStaking
    const PropertyStaking = await ethers.getContractFactory("PropertyStaking");
    propertyStaking = await PropertyStaking.deploy(
      await propertyNFT.getAddress(),
      await mockUSDC.getAddress(),
      TIME_UNIT,
      REWARDS_PER_UNIT_TIME
    );
    await propertyStaking.waitForDeployment();

    // Fund the staking contract with 10,000 USDC
    const fundAmount = 10_000n * 10n ** BigInt(USDC_DECIMALS);
    await mockUSDC.approve(await propertyStaking.getAddress(), fundAmount);
    await propertyStaking.fundRewards(fundAmount);
  });

  // ═══════════════════════════════════════════════════════════════
  //  PropertyNFT Tests
  // ═══════════════════════════════════════════════════════════════

  describe("PropertyNFT", function () {
    describe("Minting", function () {
      it("should mint a single NFT", async function () {
        const tokenIds = await mintNFTs(alice, 1);
        expect(tokenIds.length).to.equal(1);
        expect(await propertyNFT.ownerOf(tokenIds[0])).to.equal(alice.address);
        expect(await propertyNFT.totalSupply()).to.equal(1);
      });

      it("should mint multiple NFTs at once", async function () {
        const tokenIds = await mintNFTs(alice, 3);
        expect(tokenIds.length).to.equal(3);
        expect(await propertyNFT.balanceOf(alice.address)).to.equal(3);
      });

      it("should reject minting when sale is inactive", async function () {
        await propertyNFT.setSaleActive(false);
        await expect(
          propertyNFT.connect(alice).publicMint(1, { value: MINT_PRICE })
        ).to.be.revertedWithCustomError(propertyNFT, "SaleNotActive");
      });

      it("should reject minting with insufficient payment", async function () {
        await expect(
          propertyNFT.connect(alice).publicMint(1, { value: 0 })
        ).to.be.revertedWithCustomError(propertyNFT, "InsufficientPayment");
      });

      it("should reject minting beyond max supply", async function () {
        // Set max supply to 2 for this test
        await propertyNFT.setMaxSupply(2);
        await mintNFTs(alice, 2);
        await expect(
          propertyNFT.connect(bob).publicMint(1, { value: MINT_PRICE })
        ).to.be.revertedWithCustomError(propertyNFT, "ExceedsMaxSupply");
      });

      it("should reject minting beyond max per wallet", async function () {
        await mintNFTs(alice, MAX_PER_WALLET);
        await expect(
          propertyNFT.connect(alice).publicMint(1, { value: MINT_PRICE })
        ).to.be.revertedWithCustomError(propertyNFT, "ExceedsMaxPerWallet");
      });

      it("should reject minting zero quantity", async function () {
        await expect(
          propertyNFT.connect(alice).publicMint(0, { value: 0 })
        ).to.be.revertedWithCustomError(propertyNFT, "ZeroQuantity");
      });
    });

    describe("Token URI", function () {
      it("should return correct token URI", async function () {
        const tokenIds = await mintNFTs(alice, 1);
        const uri = await propertyNFT.tokenURI(tokenIds[0]);
        expect(uri).to.equal(`${BASE_URI}${tokenIds[0]}.json`);
      });
    });

    describe("Owner Controls", function () {
      it("should allow owner to change mint price", async function () {
        const newPrice = ethers.parseEther("0.05");
        await propertyNFT.setMintPrice(newPrice);
        expect(await propertyNFT.mintPrice()).to.equal(newPrice);
      });

      it("should allow owner to change base URI", async function () {
        await propertyNFT.setBaseURI("ipfs://NewURI/");
        const tokenIds = await mintNFTs(alice, 1);
        expect(await propertyNFT.tokenURI(tokenIds[0])).to.contain("ipfs://NewURI/");
      });

      it("should allow owner to set property info", async function () {
        const tokenIds = await mintNFTs(alice, 1);
        await propertyNFT.setPropertyInfo(tokenIds[0], "Tashkent Tower A", "Tashkent, UZ", "9.4%");
        const info = await propertyNFT.propertyInfo(tokenIds[0]);
        expect(info.propertyName).to.equal("Tashkent Tower A");
        expect(info.location).to.equal("Tashkent, UZ");
        expect(info.projectedAPR).to.equal("9.4%");
      });

      it("should allow owner to withdraw ETH", async function () {
        await mintNFTs(alice, 2);
        const contractBalance = await ethers.provider.getBalance(await propertyNFT.getAddress());
        expect(contractBalance).to.equal(MINT_PRICE * 2n);

        const ownerBalanceBefore = await ethers.provider.getBalance(owner.address);
        await propertyNFT.withdraw();
        const ownerBalanceAfter = await ethers.provider.getBalance(owner.address);

        // Owner should have received ETH (minus gas)
        expect(ownerBalanceAfter).to.be.gt(ownerBalanceBefore);
      });

      it("should prevent non-owner from calling admin functions", async function () {
        await expect(
          propertyNFT.connect(alice).setSaleActive(false)
        ).to.be.revertedWithCustomError(propertyNFT, "OwnableUnauthorizedAccount");
      });
    });

    describe("tokensOfOwner", function () {
      it("should return all token IDs owned by address", async function () {
        await mintNFTs(alice, 3);
        const tokens = await propertyNFT.tokensOfOwner(alice.address);
        expect(tokens.length).to.equal(3);
      });
    });
  });

  // ═══════════════════════════════════════════════════════════════
  //  PropertyStaking Tests
  // ═══════════════════════════════════════════════════════════════

  describe("PropertyStaking", function () {
    describe("Staking", function () {
      it("should stake a single NFT", async function () {
        const tokenIds = await mintNFTs(alice, 1);
        await stakeNFTs(alice, tokenIds);

        const [stakedTokenIds] = await propertyStaking.getStakeInfo(alice.address);
        expect(stakedTokenIds.length).to.equal(1);
        expect(Number(stakedTokenIds[0])).to.equal(tokenIds[0]);

        // NFT should now be owned by staking contract
        expect(await propertyNFT.ownerOf(tokenIds[0])).to.equal(
          await propertyStaking.getAddress()
        );
      });

      it("should stake multiple NFTs", async function () {
        const tokenIds = await mintNFTs(alice, 3);
        await stakeNFTs(alice, tokenIds);

        const count = await propertyStaking.getStakedTokenCount(alice.address);
        expect(count).to.equal(3);
      });

      it("should reject staking empty array", async function () {
        await expect(
          propertyStaking.connect(alice).stake([])
        ).to.be.revertedWithCustomError(propertyStaking, "EmptyTokenIds");
      });

      it("should reject staking tokens the caller doesn't own", async function () {
        const tokenIds = await mintNFTs(alice, 1);
        await propertyNFT.connect(alice).setApprovalForAll(await propertyStaking.getAddress(), true);

        // Bob tries to stake Alice's token
        await expect(
          propertyStaking.connect(bob).stake(tokenIds)
        ).to.be.revertedWithCustomError(propertyStaking, "NotTokenOwner");
      });

      it("should allow multiple users to stake independently", async function () {
        const aliceTokens = await mintNFTs(alice, 2);
        const bobTokens = await mintNFTs(bob, 2);

        await stakeNFTs(alice, aliceTokens);
        await stakeNFTs(bob, bobTokens);

        const [aliceStaked] = await propertyStaking.getStakeInfo(alice.address);
        const [bobStaked] = await propertyStaking.getStakeInfo(bob.address);

        expect(aliceStaked.length).to.equal(2);
        expect(bobStaked.length).to.equal(2);
      });
    });

    describe("Reward Accrual", function () {
      it("should accrue zero rewards immediately after staking", async function () {
        const tokenIds = await mintNFTs(alice, 1);
        await stakeNFTs(alice, tokenIds);

        const rewards = await propertyStaking.getClaimableRewards(alice.address);
        expect(rewards).to.equal(0);
      });

      it("should accrue rewards after time passes", async function () {
        const tokenIds = await mintNFTs(alice, 1);
        await stakeNFTs(alice, tokenIds);

        // Advance 1 hour
        await time.increase(3600);

        const rewards = await propertyStaking.getClaimableRewards(alice.address);
        // Should be approximately rewardsPerUnitTime (1000) for 1 NFT × 1 hour
        expect(rewards).to.be.gte(REWARDS_PER_UNIT_TIME);
      });

      it("should accrue proportionally more rewards for more staked NFTs", async function () {
        // Alice stakes 1 NFT
        const aliceTokens = await mintNFTs(alice, 1);
        await stakeNFTs(alice, aliceTokens);

        // Bob stakes 3 NFTs
        const bobTokens = await mintNFTs(bob, 3);
        await stakeNFTs(bob, bobTokens);

        // Advance 2 hours
        await time.increase(7200);

        const aliceRewards = await propertyStaking.getClaimableRewards(alice.address);
        const bobRewards = await propertyStaking.getClaimableRewards(bob.address);

        // Bob should earn ~3x what Alice earns
        expect(bobRewards).to.be.gte(aliceRewards * 2n); // Using >= 2x due to timing precision
      });

      it("should accrue rewards linearly over time", async function () {
        const tokenIds = await mintNFTs(alice, 1);
        await stakeNFTs(alice, tokenIds);

        // Advance 1 hour
        await time.increase(3600);
        const rewards1h = await propertyStaking.getClaimableRewards(alice.address);

        // Advance another hour (total 2 hours)
        await time.increase(3600);
        const rewards2h = await propertyStaking.getClaimableRewards(alice.address);

        // 2-hour rewards should be roughly double 1-hour rewards
        expect(rewards2h).to.be.gte(rewards1h * 2n - 10n); // small tolerance
      });
    });

    describe("Claiming Rewards", function () {
      it("should transfer USDC to staker when claiming", async function () {
        const tokenIds = await mintNFTs(alice, 1);
        await stakeNFTs(alice, tokenIds);

        // Advance 2 hours
        await time.increase(7200);

        const rewardsBefore = await propertyStaking.getClaimableRewards(alice.address);
        expect(rewardsBefore).to.be.gt(0);

        const usdcBalanceBefore = await mockUSDC.balanceOf(alice.address);

        await propertyStaking.connect(alice).claimRewards();

        const usdcBalanceAfter = await mockUSDC.balanceOf(alice.address);
        expect(usdcBalanceAfter).to.be.gt(usdcBalanceBefore);

        // Claimable should reset to ~0
        const rewardsAfter = await propertyStaking.getClaimableRewards(alice.address);
        expect(rewardsAfter).to.be.lt(REWARDS_PER_UNIT_TIME); // less than 1 unit accrued since claim
      });

      it("should reject claiming when no rewards are available", async function () {
        const tokenIds = await mintNFTs(alice, 1);
        await stakeNFTs(alice, tokenIds);

        // No time passed, no rewards
        await expect(
          propertyStaking.connect(alice).claimRewards()
        ).to.be.revertedWithCustomError(propertyStaking, "NoRewardsToClaim");
      });

      it("should allow claiming multiple times", async function () {
        const tokenIds = await mintNFTs(alice, 1);
        await stakeNFTs(alice, tokenIds);

        // First claim after 1 hour
        await time.increase(3600);
        await propertyStaking.connect(alice).claimRewards();
        const balance1 = await mockUSDC.balanceOf(alice.address);

        // Second claim after another hour
        await time.increase(3600);
        await propertyStaking.connect(alice).claimRewards();
        const balance2 = await mockUSDC.balanceOf(alice.address);

        expect(balance2).to.be.gt(balance1);
      });
    });

    describe("Withdrawing (Unstaking)", function () {
      it("should return NFTs and claim rewards on withdraw", async function () {
        const tokenIds = await mintNFTs(alice, 2);
        await stakeNFTs(alice, tokenIds);

        // Advance 1 hour
        await time.increase(3600);

        // Withdraw all
        await propertyStaking.connect(alice).withdraw(tokenIds);

        // NFTs should be back in Alice's wallet
        for (const id of tokenIds) {
          expect(await propertyNFT.ownerOf(id)).to.equal(alice.address);
        }

        // USDC should have been transferred
        const usdcBalance = await mockUSDC.balanceOf(alice.address);
        expect(usdcBalance).to.be.gt(0);

        // Staking data should be cleared
        const [stakedTokenIds] = await propertyStaking.getStakeInfo(alice.address);
        expect(stakedTokenIds.length).to.equal(0);
      });

      it("should allow partial withdrawal", async function () {
        const tokenIds = await mintNFTs(alice, 3);
        await stakeNFTs(alice, tokenIds);

        await time.increase(3600);

        // Withdraw only 1 of 3
        await propertyStaking.connect(alice).withdraw([tokenIds[0]]);

        const [stakedAfter] = await propertyStaking.getStakeInfo(alice.address);
        expect(stakedAfter.length).to.equal(2);

        // The withdrawn NFT should be back
        expect(await propertyNFT.ownerOf(tokenIds[0])).to.equal(alice.address);
      });

      it("should reject withdrawal of tokens not staked by caller", async function () {
        const aliceTokens = await mintNFTs(alice, 1);
        await stakeNFTs(alice, aliceTokens);

        // Bob tries to withdraw Alice's staked token
        await expect(
          propertyStaking.connect(bob).withdraw(aliceTokens)
        ).to.be.revertedWithCustomError(propertyStaking, "NotStaker");
      });

      it("should reject empty withdrawal array", async function () {
        await expect(
          propertyStaking.connect(alice).withdraw([])
        ).to.be.revertedWithCustomError(propertyStaking, "EmptyTokenIds");
      });
    });

    describe("Admin — Reward Funding", function () {
      it("should show correct reward balance", async function () {
        const balance = await propertyStaking.getRewardBalance();
        expect(balance).to.equal(10_000n * 10n ** BigInt(USDC_DECIMALS));
      });

      it("should allow admin to withdraw unused rewards", async function () {
        const withdrawAmount = 5_000n * 10n ** BigInt(USDC_DECIMALS);

        const ownerBalanceBefore = await mockUSDC.balanceOf(owner.address);
        await propertyStaking.withdrawUnusedRewards(withdrawAmount);
        const ownerBalanceAfter = await mockUSDC.balanceOf(owner.address);

        expect(ownerBalanceAfter - ownerBalanceBefore).to.equal(withdrawAmount);
      });

      it("should reject funding with zero amount", async function () {
        await expect(
          propertyStaking.fundRewards(0)
        ).to.be.revertedWithCustomError(propertyStaking, "ZeroAmount");
      });

      it("should reject non-owner from funding", async function () {
        await expect(
          propertyStaking.connect(alice).fundRewards(1000)
        ).to.be.revertedWithCustomError(propertyStaking, "OwnableUnauthorizedAccount");
      });

      it("should reject claiming when contract has insufficient USDC", async function () {
        // Withdraw all reward funds
        const balance = await propertyStaking.getRewardBalance();
        await propertyStaking.withdrawUnusedRewards(balance);

        // Stake and accrue rewards
        const tokenIds = await mintNFTs(alice, 1);
        await stakeNFTs(alice, tokenIds);
        await time.increase(3600);

        // Claiming should fail — no USDC in contract
        await expect(
          propertyStaking.connect(alice).claimRewards()
        ).to.be.revertedWithCustomError(propertyStaking, "InsufficientRewardBalance");
      });
    });

    describe("Admin — Configuration", function () {
      it("should allow admin to update reward config", async function () {
        await propertyStaking.setRewardConfig(1800, 2000);
        expect(await propertyStaking.timeUnit()).to.equal(1800);
        expect(await propertyStaking.rewardsPerUnitTime()).to.equal(2000);
      });

      it("should reject zero time unit", async function () {
        await expect(
          propertyStaking.setRewardConfig(0, 2000)
        ).to.be.revertedWithCustomError(propertyStaking, "InvalidTimeUnit");
      });

      it("should reject zero rewards per unit time", async function () {
        await expect(
          propertyStaking.setRewardConfig(3600, 0)
        ).to.be.revertedWithCustomError(propertyStaking, "InvalidRewardsPerUnitTime");
      });
    });

    describe("End-to-End Flow", function () {
      it("should handle full lifecycle: mint → stake → accrue → claim → unstake", async function () {
        // 1. Mint 2 NFTs
        const tokenIds = await mintNFTs(alice, 2);
        expect(await propertyNFT.balanceOf(alice.address)).to.equal(2);

        // 2. Stake both NFTs
        await stakeNFTs(alice, tokenIds);
        expect(await propertyNFT.balanceOf(alice.address)).to.equal(0);
        expect(await propertyStaking.getStakedTokenCount(alice.address)).to.equal(2);

        // 3. Advance 4 hours
        await time.increase(4 * 3600);

        // 4. Check rewards: 2 NFTs × 4 hours × 1000/hour = ~8000
        const claimable = await propertyStaking.getClaimableRewards(alice.address);
        expect(claimable).to.be.gte(8000);

        // 5. Claim rewards (without unstaking)
        await propertyStaking.connect(alice).claimRewards();
        const usdcAfterClaim = await mockUSDC.balanceOf(alice.address);
        expect(usdcAfterClaim).to.be.gte(8000);

        // 6. Advance another 2 hours
        await time.increase(2 * 3600);

        // 7. Withdraw all (auto-claims remaining rewards)
        await propertyStaking.connect(alice).withdraw(tokenIds);

        // 8. Verify: NFTs returned, more USDC received
        expect(await propertyNFT.balanceOf(alice.address)).to.equal(2);
        const usdcFinal = await mockUSDC.balanceOf(alice.address);
        expect(usdcFinal).to.be.gt(usdcAfterClaim);

        // 9. No more staked tokens
        const [stakedAfter] = await propertyStaking.getStakeInfo(alice.address);
        expect(stakedAfter.length).to.equal(0);
      });
    });
  });
});
