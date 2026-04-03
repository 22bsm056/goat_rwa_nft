// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC1155/extensions/ERC1155Supply.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/structs/Checkpoints.sol";
import "./interfaces/ISBT.sol";

/// @title GoatRWANFT
/// @notice ERC-1155 RWA property fractions with SBT-gated transfers, marketplace mint-on-buy, and on-chain status.
contract GoatRWANFT is ERC1155Supply, AccessControl, Pausable {
    using Checkpoints for Checkpoints.Trace256;

    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant ORACLE_ROLE = keccak256("ORACLE_ROLE");
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");

    enum PropertyStatus {
        Preparation,
        Active,
        Operating,
        Closed
    }

    ISBT public sbt;
    address public marketplace;

    mapping(uint256 => string) private _tokenURIs;
    /// @dev Property id registered (metadata set); supply may still be zero for mint-on-buy flow.
    mapping(uint256 => bool) public propertyRegistered;
    /// @dev Mirrors PropertyStatus enum as uint8 for simpler ABI consumers.
    mapping(uint256 => uint8) public propertyStatus;

    uint256[] private _allPropertyIds;
    mapping(uint256 => bool) private _idSeen;

    /// @dev Block-number keyed history for DividendVault snapshot reads (gas cost on transfers).
    mapping(uint256 => Checkpoints.Trace256) private _totalSupplyHistory;
    mapping(uint256 => mapping(address => Checkpoints.Trace256)) private _balanceHistory;

    event PropertyStatusUpdated(uint256 indexed id, uint8 status);
    event PropertyMinted(address indexed to, uint256 indexed id, uint256 amount, string tokenURI);
    event MarketplaceUpdated(address indexed marketplace);
    event SBTUpdated(address indexed sbt);

    constructor(address defaultAdmin, address sbt_) ERC1155("") {
        _grantRole(DEFAULT_ADMIN_ROLE, defaultAdmin);
        _grantRole(ADMIN_ROLE, defaultAdmin);
        _grantRole(MINTER_ROLE, defaultAdmin);
        sbt = ISBT(sbt_);
    }

    function setSBT(address sbt_) external onlyRole(DEFAULT_ADMIN_ROLE) {
        sbt = ISBT(sbt_);
        emit SBTUpdated(sbt_);
    }

    function setMarketplace(address mkt) external onlyRole(DEFAULT_ADMIN_ROLE) {
        marketplace = mkt;
        emit MarketplaceUpdated(mkt);
    }

    function pause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _pause();
    }

    function unpause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _unpause();
    }

    function setPropertyStatus(uint256 id, uint8 status) external onlyRole(ADMIN_ROLE) {
        require(propertyRegistered[id], "GoatRWANFT: not registered");
        require(status <= uint8(PropertyStatus.Closed), "GoatRWANFT: bad status");
        propertyStatus[id] = status;
        emit PropertyStatusUpdated(id, status);
    }

    /// @notice Doc-aligned alias: only DEFAULT_ADMIN may change lifecycle (optional stricter path).
    function updatePropertyStatus(uint256 id, PropertyStatus status) external onlyRole(DEFAULT_ADMIN_ROLE) {
        require(propertyRegistered[id], "GoatRWANFT: not registered");
        propertyStatus[id] = uint8(status);
        emit PropertyStatusUpdated(id, uint8(status));
    }

    function uri(uint256 id) public view override returns (string memory) {
        return _tokenURIs[id];
    }

    /// @notice Register a property id and metadata without minting (primary sale mints via marketplace).
    function registerProperty(uint256 id, string calldata tokenURI_) external onlyRole(ADMIN_ROLE) whenNotPaused {
        require(!propertyRegistered[id], "GoatRWANFT: exists");
        _trackId(id);
        propertyRegistered[id] = true;
        _tokenURIs[id] = tokenURI_;
        propertyStatus[id] = uint8(PropertyStatus.Preparation);
        emit PropertyStatusUpdated(id, uint8(PropertyStatus.Preparation));
    }

    /// @notice Bootstrap or treasury mint; creates id on first use. Further calls mint more supply to `to`.
    function mintPropertyNFT(
        address to,
        uint256 id,
        uint256 amount,
        string memory tokenURI_
    ) external onlyRole(MINTER_ROLE) whenNotPaused {
        require(amount > 0, "GoatRWANFT: zero amount");
        if (!propertyRegistered[id]) {
            _trackId(id);
            propertyRegistered[id] = true;
            propertyStatus[id] = uint8(PropertyStatus.Preparation);
        }
        _tokenURIs[id] = tokenURI_;
        _mint(to, id, amount, "");
        emit PropertyMinted(to, id, amount, tokenURI_);
    }

    /// @notice Called by GoatMarketplace (holder of MINTER_ROLE) to mint sold fractions to buyers.
    function mintFromMarketplace(address to, uint256 id, uint256 amount) external onlyRole(MINTER_ROLE) whenNotPaused {
        require(to != address(0), "GoatRWANFT: zero to");
        require(propertyRegistered[id], "GoatRWANFT: not registered");
        require(amount > 0, "GoatRWANFT: zero amount");
        _mint(to, id, amount, "");
        emit PropertyMinted(to, id, amount, _tokenURIs[id]);
    }

    function totalFractionsHeld(address account) public view returns (uint256 total) {
        uint256 len = _allPropertyIds.length;
        for (uint256 i = 0; i < len; ) {
            total += balanceOf(account, _allPropertyIds[i]);
            unchecked {
                ++i;
            }
        }
    }

    function getAllPropertyIds() external view returns (uint256[] memory) {
        return _allPropertyIds;
    }

    /// @notice Balance of `account` for `id` at the end of `blockNumber` (ERC-6372 style key = block number).
    function balanceOfAt(address account, uint256 id, uint256 blockNumber) external view returns (uint256) {
        return _balanceHistory[id][account].upperLookupRecent(blockNumber);
    }

    /// @notice Total supply of `id` at the end of `blockNumber`.
    function totalSupplyAt(uint256 id, uint256 blockNumber) external view returns (uint256) {
        return _totalSupplyHistory[id].upperLookupRecent(blockNumber);
    }

    function supportsInterface(bytes4 interfaceId) public view override(ERC1155, AccessControl) returns (bool) {
        return super.supportsInterface(interfaceId);
    }

    function _trackId(uint256 id) internal {
        if (!_idSeen[id]) {
            _idSeen[id] = true;
            _allPropertyIds.push(id);
        }
    }

    function _verifyRecipient(address to) internal view {
        if (to == address(0)) return;
        address sb = address(sbt);
        if (sb == address(0)) return;
        if (to == marketplace) return;
        require(ISBT(sb).isVerified(to), "GoatRWANFT: KYC");
    }

    function _checkpointAccount(uint256 id, address account) internal {
        if (account == address(0)) return;
        _balanceHistory[id][account].push(block.number, balanceOf(account, id));
    }

    function _checkpointSupply(uint256 id) internal {
        _totalSupplyHistory[id].push(block.number, totalSupply(id));
    }

    function _writeBalanceCheckpoints(address from, address to, uint256[] memory ids) internal {
        uint256 len = ids.length;
        for (uint256 i = 0; i < len; ) {
            uint256 id = ids[i];
            _checkpointAccount(id, from);
            _checkpointAccount(id, to);
            _checkpointSupply(id);
            unchecked {
                ++i;
            }
        }
    }

    function _update(
        address from,
        address to,
        uint256[] memory ids,
        uint256[] memory values
    ) internal virtual override(ERC1155Supply) {
        _verifyRecipient(to);
        if (from != address(0) && to != address(0)) {
            _requireNotPaused();
        }
        super._update(from, to, ids, values);
        _writeBalanceCheckpoints(from, to, ids);
    }
}
