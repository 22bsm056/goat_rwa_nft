// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

interface IGoatRWANFT {
    function totalFractionsHeld(address account) external view returns (uint256);
}

interface IGoatTokenVotes {
    function getPastVotes(address account, uint256 timepoint) external view returns (uint256);

    function getVotes(address account) external view returns (uint256);

    function balanceOf(address account) external view returns (uint256);
}

/// @notice On-chain proposals: GOAT voting weight at snapshot block + current RWA fraction totals (NFT is not snapshotted on-chain).
contract GoatGovernance is AccessControl, ReentrancyGuard {
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");

    IGoatRWANFT public immutable rwaNFT;
    IGoatTokenVotes public immutable goatToken;

    uint256 public minProposalGoat;

    function setMinProposalGoat(uint256 amount) external onlyRole(DEFAULT_ADMIN_ROLE) {
        minProposalGoat = amount;
    }

    uint256 public proposalCount;
    struct Proposal {
        string description;
        uint256 votingDeadline;
        uint256 snapshotBlock;
        uint256 votesFor;
        uint256 votesAgainst;
        bool executed;
        address proposer;
        address target;
        bytes payload;
        bool hasPayload;
    }

    mapping(uint256 => Proposal) public proposals;
    mapping(uint256 => mapping(address => bool)) public hasVoted;
    mapping(uint256 => mapping(address => uint256)) public voteWeight;

    event ProposalCreated(
        uint256 indexed proposalId,
        address indexed proposer,
        string description,
        uint256 votingDeadline,
        uint256 snapshotBlock,
        address target,
        bytes payload
    );
    event VoteCast(uint256 indexed proposalId, address indexed voter, bool support, uint256 weight);
    event ProposalExecuted(uint256 indexed proposalId, bool success);

    constructor(address admin, address nft_, address goat_, uint256 minProposalGoat_) {
        require(nft_ != address(0) && goat_ != address(0), "GoatGovernance: zero");
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(ADMIN_ROLE, admin);
        rwaNFT = IGoatRWANFT(nft_);
        goatToken = IGoatTokenVotes(goat_);
        minProposalGoat = minProposalGoat_;
    }

    /// @dev Approximate live voting power for UI: delegated GOAT votes + RWA fractions.
    function votingPower(address account) public view returns (uint256) {
        return goatToken.getVotes(account) + rwaNFT.totalFractionsHeld(account);
    }

    /// @dev Weight at proposal snapshot for GOAT; NFT leg uses current balances (see spec gap).
    function votingPowerAtSnapshot(address account, uint256 snapshotBlock) public view returns (uint256) {
        uint256 tokenVotes = goatToken.getPastVotes(account, snapshotBlock);
        return tokenVotes + rwaNFT.totalFractionsHeld(account);
    }

    function createProposal(
        string calldata description,
        uint256 votingDeadline,
        address target,
        bytes calldata payload
    ) external returns (uint256 proposalId) {
        require(votingDeadline > block.timestamp, "GoatGovernance: bad deadline");
        bool isAdmin = hasRole(ADMIN_ROLE, msg.sender) || hasRole(DEFAULT_ADMIN_ROLE, msg.sender);
        require(isAdmin || goatToken.balanceOf(msg.sender) >= minProposalGoat, "GoatGovernance: threshold");

        uint256 snap = block.number > 0 ? block.number - 1 : 0;

        proposalId = ++proposalCount;
        proposals[proposalId] = Proposal({
            description: description,
            votingDeadline: votingDeadline,
            snapshotBlock: snap,
            votesFor: 0,
            votesAgainst: 0,
            executed: false,
            proposer: msg.sender,
            target: target,
            payload: payload,
            hasPayload: target != address(0) && payload.length > 0
        });
        emit ProposalCreated(proposalId, msg.sender, description, votingDeadline, snap, target, payload);
    }

    function castVote(uint256 proposalId, bool support) external nonReentrant {
        Proposal storage p = proposals[proposalId];
        require(p.votingDeadline >= block.timestamp, "GoatGovernance: ended");
        require(!hasVoted[proposalId][msg.sender], "GoatGovernance: voted");

        uint256 weight = votingPowerAtSnapshot(msg.sender, p.snapshotBlock);
        require(weight > 0, "GoatGovernance: no power");

        hasVoted[proposalId][msg.sender] = true;
        voteWeight[proposalId][msg.sender] = weight;
        if (support) {
            p.votesFor += weight;
        } else {
            p.votesAgainst += weight;
        }
        emit VoteCast(proposalId, msg.sender, support, weight);
    }

    function executeProposal(uint256 proposalId) external nonReentrant {
        Proposal storage p = proposals[proposalId];
        require(block.timestamp > p.votingDeadline, "GoatGovernance: not ended");
        require(!p.executed, "GoatGovernance: done");
        require(p.hasPayload, "GoatGovernance: no payload");
        require(p.votesFor > p.votesAgainst, "GoatGovernance: not passed");
        p.executed = true;
        (bool ok, ) = p.target.call(p.payload);
        emit ProposalExecuted(proposalId, ok);
    }
}
