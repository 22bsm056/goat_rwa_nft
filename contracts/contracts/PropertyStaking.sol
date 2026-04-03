// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/token/ERC721/IERC721Receiver.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title PropertyStaking
 * @author Goat RWA Protocol
 * @notice ERC-721 staking contract that distributes USDC rewards over time.
 * @dev Inspired by thirdweb's Stake ERC-721 pattern.
 *
 *      Reward formula:
 *        reward = (stakingDuration × rewardsPerUnitTime × numStakedNFTs) / timeUnit
 *
 *      Key design decisions:
 *        - Rewards are pre-funded by admin via `fundRewards()`
 *        - USDC (or any ERC-20) is used as the reward token — NO custom token minting
 *        - Checks-Effects-Interactions pattern throughout
 *        - Per-token staking timestamps for precise reward calculation
 */
contract PropertyStaking is IERC721Receiver, Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    // ──────────────────────────────────────────────────────────────────
    //  State Variables
    // ──────────────────────────────────────────────────────────────────

    /// @notice The ERC-721 NFT contract that can be staked
    IERC721 public immutable stakingToken;

    /// @notice The ERC-20 reward token (USDC on Sepolia)
    IERC20 public immutable rewardToken;

    /// @notice Time unit for reward calculation (in seconds). Default: 3600 (1 hour)
    uint256 public timeUnit;

    /// @notice Reward amount per `timeUnit` per staked NFT (in reward token smallest unit)
    /// @dev For USDC with 6 decimals: 1000 = 0.001 USDC per timeUnit per NFT
    uint256 public rewardsPerUnitTime;

    /// @notice Total rewards deposited by admin that are available for distribution
    uint256 public totalRewardFunds;

    /// @notice Total rewards already claimed by all users
    uint256 public totalRewardsClaimed;

    // ──────────────────────────────────────────────────────────────────
    //  Staking Data Structures
    // ──────────────────────────────────────────────────────────────────

    /// @notice Individual staking position for a single NFT
    struct StakeInfo {
        address staker;
        uint256 stakedAt; // block.timestamp when staked
    }

    /// @notice Per-staker aggregate data
    struct StakerData {
        uint256[] stakedTokenIds;    // Array of currently staked token IDs
        uint256 unclaimedRewards;    // Accumulated but unclaimed rewards
        uint256 lastClaimTimestamp;  // Timestamp of last reward snapshot
    }

    /// @notice tokenId => StakeInfo
    mapping(uint256 => StakeInfo) public stakeInfo;

    /// @notice staker address => StakerData
    mapping(address => StakerData) private _stakerData;

    /// @notice Quick lookup: tokenId => index in staker's stakedTokenIds array
    mapping(uint256 => uint256) private _tokenIdToIndex;

    // ──────────────────────────────────────────────────────────────────
    //  Events
    // ──────────────────────────────────────────────────────────────────

    event Staked(address indexed staker, uint256[] tokenIds);
    event Withdrawn(address indexed staker, uint256[] tokenIds);
    event RewardsClaimed(address indexed staker, uint256 amount);
    event RewardsFunded(address indexed funder, uint256 amount);
    event UnusedRewardsWithdrawn(address indexed admin, uint256 amount);
    event RewardConfigUpdated(uint256 timeUnit, uint256 rewardsPerUnitTime);

    // ──────────────────────────────────────────────────────────────────
    //  Errors
    // ──────────────────────────────────────────────────────────────────

    error EmptyTokenIds();
    error NotTokenOwner(uint256 tokenId);
    error NotStaker(uint256 tokenId);
    error NoRewardsToClaim();
    error InsufficientRewardBalance();
    error InvalidTimeUnit();
    error InvalidRewardsPerUnitTime();
    error ZeroAmount();

    // ──────────────────────────────────────────────────────────────────
    //  Constructor
    // ──────────────────────────────────────────────────────────────────

    /**
     * @param stakingToken_       Address of the ERC-721 NFT contract
     * @param rewardToken_        Address of the ERC-20 reward token (USDC)
     * @param timeUnit_           Time unit in seconds (e.g. 3600 for 1 hour)
     * @param rewardsPerUnitTime_ Reward per timeUnit per staked NFT
     */
    constructor(
        address stakingToken_,
        address rewardToken_,
        uint256 timeUnit_,
        uint256 rewardsPerUnitTime_
    ) Ownable(msg.sender) {
        if (timeUnit_ == 0) revert InvalidTimeUnit();
        if (rewardsPerUnitTime_ == 0) revert InvalidRewardsPerUnitTime();

        stakingToken = IERC721(stakingToken_);
        rewardToken = IERC20(rewardToken_);
        timeUnit = timeUnit_;
        rewardsPerUnitTime = rewardsPerUnitTime_;
    }

    // ──────────────────────────────────────────────────────────────────
    //  External — Staking Operations
    // ──────────────────────────────────────────────────────────────────

    /**
     * @notice Stake one or more NFTs into the contract.
     * @dev The caller must have approved this contract for each tokenId.
     * @param tokenIds Array of token IDs to stake
     */
    function stake(uint256[] calldata tokenIds) external nonReentrant {
        if (tokenIds.length == 0) revert EmptyTokenIds();

        // Snapshot existing rewards before state changes
        _updateUnclaimedRewards(msg.sender);

        StakerData storage data = _stakerData[msg.sender];

        for (uint256 i = 0; i < tokenIds.length; i++) {
            uint256 tokenId = tokenIds[i];

            // Verify ownership: the caller must own this NFT
            if (stakingToken.ownerOf(tokenId) != msg.sender) {
                revert NotTokenOwner(tokenId);
            }

            // Transfer NFT to this contract
            stakingToken.transferFrom(msg.sender, address(this), tokenId);

            // Record staking position
            stakeInfo[tokenId] = StakeInfo({
                staker: msg.sender,
                stakedAt: block.timestamp
            });

            // Add to staker's token list
            _tokenIdToIndex[tokenId] = data.stakedTokenIds.length;
            data.stakedTokenIds.push(tokenId);
        }

        emit Staked(msg.sender, tokenIds);
    }

    /**
     * @notice Withdraw (unstake) one or more NFTs. Auto-claims pending rewards.
     * @param tokenIds Array of token IDs to withdraw
     */
    function withdraw(uint256[] calldata tokenIds) external nonReentrant {
        if (tokenIds.length == 0) revert EmptyTokenIds();

        // Calculate and claim all pending rewards first
        _updateUnclaimedRewards(msg.sender);
        _claimRewardsInternal(msg.sender);

        StakerData storage data = _stakerData[msg.sender];

        for (uint256 i = 0; i < tokenIds.length; i++) {
            uint256 tokenId = tokenIds[i];

            // Verify the caller actually staked this token
            if (stakeInfo[tokenId].staker != msg.sender) {
                revert NotStaker(tokenId);
            }

            // Remove from staker's array (swap-and-pop for gas efficiency)
            _removeTokenFromStaker(msg.sender, tokenId);

            // Clear staking data
            delete stakeInfo[tokenId];

            // Transfer NFT back to staker
            stakingToken.transferFrom(address(this), msg.sender, tokenId);
        }

        emit Withdrawn(msg.sender, tokenIds);
    }

    /**
     * @notice Claim all accrued USDC rewards without unstaking NFTs.
     */
    function claimRewards() external nonReentrant {
        _updateUnclaimedRewards(msg.sender);
        if (_stakerData[msg.sender].unclaimedRewards == 0) revert NoRewardsToClaim();
        _claimRewardsInternal(msg.sender);
    }

    // ──────────────────────────────────────────────────────────────────
    //  External — Admin Operations
    // ──────────────────────────────────────────────────────────────────

    /**
     * @notice Deposit USDC into the staking contract to fund rewards.
     * @dev Admin must have approved this contract to spend `amount` of USDC.
     * @param amount Amount of USDC (in smallest unit) to deposit
     */
    function fundRewards(uint256 amount) external onlyOwner nonReentrant {
        if (amount == 0) revert ZeroAmount();

        rewardToken.safeTransferFrom(msg.sender, address(this), amount);
        totalRewardFunds += amount;

        emit RewardsFunded(msg.sender, amount);
    }

    /**
     * @notice Withdraw unused USDC reward funds back to admin.
     * @param amount Amount of USDC to withdraw
     */
    function withdrawUnusedRewards(uint256 amount) external onlyOwner nonReentrant {
        if (amount == 0) revert ZeroAmount();

        uint256 availableBalance = rewardToken.balanceOf(address(this));
        if (amount > availableBalance) revert InsufficientRewardBalance();

        rewardToken.safeTransfer(owner(), amount);

        // Adjust tracked funds (floor at 0 to prevent underflow)
        if (amount > totalRewardFunds) {
            totalRewardFunds = 0;
        } else {
            totalRewardFunds -= amount;
        }

        emit UnusedRewardsWithdrawn(owner(), amount);
    }

    /**
     * @notice Update reward configuration.
     * @param timeUnit_           New time unit in seconds
     * @param rewardsPerUnitTime_ New rewards per time unit per NFT
     */
    function setRewardConfig(
        uint256 timeUnit_,
        uint256 rewardsPerUnitTime_
    ) external onlyOwner {
        if (timeUnit_ == 0) revert InvalidTimeUnit();
        if (rewardsPerUnitTime_ == 0) revert InvalidRewardsPerUnitTime();

        timeUnit = timeUnit_;
        rewardsPerUnitTime = rewardsPerUnitTime_;

        emit RewardConfigUpdated(timeUnit_, rewardsPerUnitTime_);
    }

    // ──────────────────────────────────────────────────────────────────
    //  View Functions
    // ──────────────────────────────────────────────────────────────────

    /**
     * @notice Get full staking information for a staker.
     * @param staker Address to query
     * @return stakedTokenIds Array of currently staked token IDs
     * @return claimableRewards Amount of USDC currently claimable
     */
    function getStakeInfo(address staker)
        external
        view
        returns (uint256[] memory stakedTokenIds, uint256 claimableRewards)
    {
        StakerData storage data = _stakerData[staker];
        stakedTokenIds = data.stakedTokenIds;
        claimableRewards = _calculateRewards(staker);
    }

    /**
     * @notice Calculate claimable USDC rewards for a staker (view-only).
     * @param staker Address to query
     * @return Total claimable reward amount
     */
    function getClaimableRewards(address staker) external view returns (uint256) {
        return _calculateRewards(staker);
    }

    /**
     * @notice Get the number of NFTs a staker currently has staked.
     * @param staker Address to query
     */
    function getStakedTokenCount(address staker) external view returns (uint256) {
        return _stakerData[staker].stakedTokenIds.length;
    }

    /**
     * @notice Returns the available reward fund balance in this contract.
     */
    function getRewardBalance() external view returns (uint256) {
        return rewardToken.balanceOf(address(this));
    }

    // ──────────────────────────────────────────────────────────────────
    //  Internal — Reward Calculation
    // ──────────────────────────────────────────────────────────────────

    /**
     * @dev Calculate total pending rewards for a staker:
     *      unclaimed + newly accrued since last snapshot.
     *
     *      For each staked token:
     *        tokenReward = ((now - stakedAt) * rewardsPerUnitTime) / timeUnit
     *
     *      But we also subtract already-snapshotted rewards (stored in unclaimedRewards)
     *      to avoid double-counting. The approach:
     *        1. Sum rewards for all tokens based on their individual stakedAt.
     *        2. Add previously snapshotted `unclaimedRewards`.
     *
     *      Since `_updateUnclaimedRewards` is called before any state change,
     *      `unclaimedRewards` always reflects the accurate total.
     */
    function _calculateRewards(address staker) internal view returns (uint256) {
        StakerData storage data = _stakerData[staker];

        uint256 accruedSinceSnapshot = 0;

        for (uint256 i = 0; i < data.stakedTokenIds.length; i++) {
            uint256 tokenId = data.stakedTokenIds[i];
            StakeInfo storage info = stakeInfo[tokenId];

            // Use the later of: stakedAt or lastClaimTimestamp
            uint256 effectiveStart = info.stakedAt;
            if (data.lastClaimTimestamp > effectiveStart) {
                effectiveStart = data.lastClaimTimestamp;
            }

            uint256 stakingDuration = block.timestamp - effectiveStart;
            accruedSinceSnapshot += (stakingDuration * rewardsPerUnitTime) / timeUnit;
        }

        return data.unclaimedRewards + accruedSinceSnapshot;
    }

    /**
     * @dev Snapshot current rewards into `unclaimedRewards` and reset the clock.
     *      Must be called BEFORE any staking/unstaking state changes.
     */
    function _updateUnclaimedRewards(address staker) internal {
        StakerData storage data = _stakerData[staker];

        uint256 accruedSinceSnapshot = 0;

        for (uint256 i = 0; i < data.stakedTokenIds.length; i++) {
            uint256 tokenId = data.stakedTokenIds[i];
            StakeInfo storage info = stakeInfo[tokenId];

            uint256 effectiveStart = info.stakedAt;
            if (data.lastClaimTimestamp > effectiveStart) {
                effectiveStart = data.lastClaimTimestamp;
            }

            uint256 stakingDuration = block.timestamp - effectiveStart;
            accruedSinceSnapshot += (stakingDuration * rewardsPerUnitTime) / timeUnit;
        }

        data.unclaimedRewards += accruedSinceSnapshot;
        data.lastClaimTimestamp = block.timestamp;
    }

    /**
     * @dev Internal claim logic — transfers USDC to staker.
     */
    function _claimRewardsInternal(address staker) internal {
        StakerData storage data = _stakerData[staker];

        uint256 rewards = data.unclaimedRewards;
        if (rewards == 0) return;

        uint256 contractBalance = rewardToken.balanceOf(address(this));
        if (rewards > contractBalance) revert InsufficientRewardBalance();

        // Effects before interaction
        data.unclaimedRewards = 0;
        data.lastClaimTimestamp = block.timestamp;
        totalRewardsClaimed += rewards;

        // Interaction
        rewardToken.safeTransfer(staker, rewards);

        emit RewardsClaimed(staker, rewards);
    }

    // ──────────────────────────────────────────────────────────────────
    //  Internal — Array Management
    // ──────────────────────────────────────────────────────────────────

    /**
     * @dev Remove a token from a staker's array using swap-and-pop.
     *      O(1) removal instead of O(n) shift.
     */
    function _removeTokenFromStaker(address staker, uint256 tokenId) internal {
        StakerData storage data = _stakerData[staker];

        uint256 index = _tokenIdToIndex[tokenId];
        uint256 lastIndex = data.stakedTokenIds.length - 1;

        if (index != lastIndex) {
            uint256 lastTokenId = data.stakedTokenIds[lastIndex];
            data.stakedTokenIds[index] = lastTokenId;
            _tokenIdToIndex[lastTokenId] = index;
        }

        data.stakedTokenIds.pop();
        delete _tokenIdToIndex[tokenId];
    }

    // ──────────────────────────────────────────────────────────────────
    //  ERC-721 Receiver
    // ──────────────────────────────────────────────────────────────────

    /**
     * @dev Required to receive ERC-721 NFTs via `safeTransferFrom`.
     */
    function onERC721Received(
        address,
        address,
        uint256,
        bytes calldata
    ) external pure override returns (bytes4) {
        return IERC721Receiver.onERC721Received.selector;
    }
}
