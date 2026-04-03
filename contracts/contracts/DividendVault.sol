// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

interface IGoatRWANFTSnap {
    function totalSupplyAt(uint256 id, uint256 blockNumber) external view returns (uint256);

    function balanceOfAt(address account, uint256 id, uint256 blockNumber) external view returns (uint256);
}

/// @notice Epoch-based USDT vault: oracle opens an epoch at snapshot block, funds it, holders claim pro-rata vs {GoatRWANFT} checkpoints.
contract DividendVault is AccessControl, ReentrancyGuard {
    using SafeERC20 for IERC20;

    bytes32 public constant ORACLE_ROLE = keccak256("ORACLE_ROLE");
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");

    IERC20 public immutable usdt;
    IGoatRWANFTSnap public immutable rwaNFT;

    struct Epoch {
        uint256 netDividendUSDT;
        uint256 snapshotBlock;
        uint256 snapshotTotalSupply;
        bool funded;
    }

    /// @dev Number of epochs created per property (epoch ids are 1..current).
    mapping(uint256 => uint256) public currentEpochId;
    mapping(uint256 => mapping(uint256 => Epoch)) public epochs;
    mapping(uint256 => mapping(uint256 => mapping(address => bool))) public claimed;

    event RevenueSubmitted(
        uint256 indexed propertyId,
        uint256 indexed epochId,
        uint256 netDividendUSDT,
        uint256 snapshotBlock,
        uint256 snapshotTotalSupply
    );
    event DividendDeposited(
        uint256 indexed propertyId,
        uint256 indexed epochId,
        uint256 amount,
        address indexed from
    );
    event DividendClaimed(address indexed user, uint256 indexed propertyId, uint256 indexed epochId, uint256 amount);

    modifier onlyOracleOrDefaultAdmin() {
        require(
            hasRole(ORACLE_ROLE, msg.sender) || hasRole(DEFAULT_ADMIN_ROLE, msg.sender),
            "DividendVault: not oracle or admin"
        );
        _;
    }

    constructor(address admin, address usdt_, address nft_) {
        require(usdt_ != address(0) && nft_ != address(0), "DividendVault: zero");
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(ADMIN_ROLE, admin);
        _grantRole(ORACLE_ROLE, admin);
        usdt = IERC20(usdt_);
        rwaNFT = IGoatRWANFTSnap(nft_);
    }

    /// @notice Phase 1 on-chain: open a new epoch using supply/balances at `block.number - 1`.
    function submitRevenueData(uint256 propertyId, uint256 netDividendUSDT) external onlyRole(ORACLE_ROLE) {
        require(netDividendUSDT > 0, "DividendVault: zero amount");
        uint256 snap = block.number > 0 ? block.number - 1 : 0;
        uint256 supplySnap = rwaNFT.totalSupplyAt(propertyId, snap);
        require(supplySnap > 0, "DividendVault: no supply snap");

        uint256 epochId = ++currentEpochId[propertyId];
        epochs[propertyId][epochId] = Epoch({
            netDividendUSDT: netDividendUSDT,
            snapshotBlock: snap,
            snapshotTotalSupply: supplySnap,
            funded: false
        });

        emit RevenueSubmitted(propertyId, epochId, netDividendUSDT, snap, supplySnap);
    }

    /// @notice Phase 2: pull USDT for a specific epoch (must match oracle-declared net).
    function depositDividend(uint256 propertyId, uint256 epochId) external onlyOracleOrDefaultAdmin nonReentrant {
        Epoch storage e = epochs[propertyId][epochId];
        require(e.netDividendUSDT > 0, "DividendVault: no epoch");
        require(!e.funded, "DividendVault: funded");
        uint256 amt = e.netDividendUSDT;
        usdt.safeTransferFrom(msg.sender, address(this), amt);
        e.funded = true;
        emit DividendDeposited(propertyId, epochId, amt, msg.sender);
    }

    function claimDividend(uint256 propertyId, uint256 epochId) external nonReentrant {
        _claim(msg.sender, propertyId, epochId, true);
    }

    function claimAllDividends(uint256[] calldata propertyIds) external nonReentrant {
        for (uint256 i = 0; i < propertyIds.length; ) {
            uint256 pid = propertyIds[i];
            uint256 n = currentEpochId[pid];
            for (uint256 eid = 1; eid <= n; ) {
                _claim(msg.sender, pid, eid, false);
                unchecked {
                    ++eid;
                }
            }
            unchecked {
                ++i;
            }
        }
    }

    function _claim(address user, uint256 propertyId, uint256 epochId, bool strict) internal {
        Epoch storage e = epochs[propertyId][epochId];
        if (!e.funded) {
            require(!strict, "DividendVault: not funded");
            return;
        }
        if (claimed[propertyId][epochId][user]) {
            require(!strict, "DividendVault: claimed");
            return;
        }
        if (block.number <= e.snapshotBlock) {
            require(!strict, "DividendVault: snapshot");
            return;
        }
        require(
            rwaNFT.totalSupplyAt(propertyId, e.snapshotBlock) == e.snapshotTotalSupply,
            "DividendVault: supply drift"
        );

        uint256 userBal = rwaNFT.balanceOfAt(user, propertyId, e.snapshotBlock);
        if (userBal == 0) {
            require(!strict, "DividendVault: no share");
            return;
        }

        uint256 payout = (userBal * e.netDividendUSDT) / e.snapshotTotalSupply;
        if (payout == 0) {
            require(!strict, "DividendVault: zero payout");
            return;
        }

        claimed[propertyId][epochId][user] = true;
        usdt.safeTransfer(user, payout);
        emit DividendClaimed(user, propertyId, epochId, payout);
    }
}
