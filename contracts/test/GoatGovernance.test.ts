import { expect } from "chai";
import { ethers } from "hardhat";
import { time } from "@nomicfoundation/hardhat-network-helpers";

describe("GoatGovernance", function () {
  it("computes voting power as GOAT + fractions and executes payload after passing", async function () {
    const [admin, alice, bob] = await ethers.getSigners();

    const NFT = await ethers.getContractFactory("GoatRWANFT");
    const nft = await NFT.deploy(admin.address, ethers.ZeroAddress);
    await nft.waitForDeployment();

    const Goat = await ethers.getContractFactory("GoatToken");
    const goat = await Goat.deploy(admin.address);
    await goat.waitForDeployment();

    const Gov = await ethers.getContractFactory("GoatGovernance");
    const gov = await Gov.deploy(admin.address, await nft.getAddress(), await goat.getAddress(), 0n);
    await gov.waitForDeployment();

    const Target = await ethers.getContractFactory("TestTarget");
    const target = await Target.deploy();
    await target.waitForDeployment();

    // Give Alice some voting power: 10 GOAT + 5 fractions
    await goat.mint(alice.address, ethers.parseEther("10"));
    await nft.mintPropertyNFT(alice.address, 1, 5, "ipfs://p1");

    // Bob has none → cannot vote
    const weightAlice = await gov.votingPower(alice.address);
    expect(weightAlice).to.equal(ethers.parseEther("10") + 5n);

    const deadline = (await time.latest()) + 3600;
    const payload = target.interface.encodeFunctionData("setValue", [123]);
    const tx = await gov.connect(alice).createProposal("set target value", deadline, await target.getAddress(), payload);
    const receipt = await tx.wait();
    const ev = receipt!.logs.find((l: any) => l.fragment?.name === "ProposalCreated");
    expect(ev).to.not.equal(undefined);

    const proposalId = 1;
    await gov.connect(alice).castVote(proposalId, true);
    await expect(gov.connect(bob).castVote(proposalId, true)).to.be.revertedWith("GoatGovernance: no power");

    await time.increaseTo(deadline + 1);
    await gov.executeProposal(proposalId);
    expect(await target.value()).to.equal(123n);
  });
});

