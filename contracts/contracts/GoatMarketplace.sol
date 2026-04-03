// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

interface IGoatRWANFTMarket {
    function mintFromMarketplace(address to, uint256 id, uint256 amount) external;

    function propertyRegistered(uint256 id) external view returns (bool);

    function propertyStatus(uint256 id) external view returns (uint8);
}

/// @title GoatMarketplace
/// @notice Primary sale: USDT to treasury; fractions minted on purchase (no contract-held inventory).
contract GoatMarketplace is AccessControl, ReentrancyGuard, Pausable {
    using SafeERC20 for IERC20;

    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");

    /// @dev Active listing requires NFT propertyStatus == 1 (Active).
    uint8 private constant _STATUS_ACTIVE = 1;

    address public immutable propertyNFT;
    IERC20 public immutable usdt;
    address public treasury;

    struct Listing {
        uint256 pricePerFraction;
        uint256 totalFractions;
        uint256 sold;
        bool active;
    }

    mapping(uint256 => Listing) public listings;

    event TreasuryUpdated(address indexed treasury);
    event Listed(uint256 indexed propertyId, uint256 pricePerFraction, uint256 totalFractions);
    event FractionsPurchased(address indexed buyer, uint256 indexed propertyId, uint256 amount, uint256 totalCost);

    constructor(address admin, address nft_, address usdt_, address treasury_) {
        require(nft_ != address(0) && usdt_ != address(0) && treasury_ != address(0), "GoatMarketplace: zero");
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(ADMIN_ROLE, admin);
        propertyNFT = nft_;
        usdt = IERC20(usdt_);
        treasury = treasury_;
    }

    function setTreasury(address newTreasury) external onlyRole(DEFAULT_ADMIN_ROLE) {
        require(newTreasury != address(0), "GoatMarketplace: zero treasury");
        treasury = newTreasury;
        emit TreasuryUpdated(newTreasury);
    }

    function pause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _pause();
    }

    function unpause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _unpause();
    }

    function listProperty(uint256 id, uint256 pricePerFraction, uint256 totalFractions) external onlyRole(ADMIN_ROLE) whenNotPaused {
        require(pricePerFraction > 0 && totalFractions > 0, "GoatMarketplace: bad args");
        IGoatRWANFTMarket nft = IGoatRWANFTMarket(propertyNFT);
        require(nft.propertyRegistered(id), "GoatMarketplace: unknown property");
        require(nft.propertyStatus(id) == _STATUS_ACTIVE, "GoatMarketplace: not active");
        listings[id] = Listing({pricePerFraction: pricePerFraction, totalFractions: totalFractions, sold: 0, active: true});
        emit Listed(id, pricePerFraction, totalFractions);
    }

    function buyFraction(uint256 id, uint256 amount) external nonReentrant whenNotPaused {
        Listing storage L = listings[id];
        require(L.active, "GoatMarketplace: not listed");
        require(amount > 0, "GoatMarketplace: zero amount");
        require(L.sold + amount <= L.totalFractions, "GoatMarketplace: sold out");

        uint256 totalCost = L.pricePerFraction * amount;
        usdt.safeTransferFrom(msg.sender, treasury, totalCost);

        IGoatRWANFTMarket(propertyNFT).mintFromMarketplace(msg.sender, id, amount);

        L.sold += amount;
        if (L.sold == L.totalFractions) {
            L.active = false;
        }

        emit FractionsPurchased(msg.sender, id, amount, totalCost);
    }
}
