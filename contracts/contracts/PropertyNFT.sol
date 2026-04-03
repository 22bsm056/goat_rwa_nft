// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

/**
 * @title PropertyNFT
 * @author Goat RWA Protocol
 * @notice ERC-721 contract representing tokenized real estate assets.
 * @dev Users can mint/purchase NFTs that represent real-estate-style assets.
 *      The contract owner controls sale state, mint price, max supply, and base URI.
 */
contract PropertyNFT is ERC721Enumerable, Ownable, ReentrancyGuard {
    using Strings for uint256;

    // ──────────────────────────────────────────────────────────────────
    //  State Variables
    // ──────────────────────────────────────────────────────────────────

    /// @notice Maximum number of NFTs that can ever be minted
    uint256 public maxSupply;

    /// @notice Price to mint a single NFT (in wei)
    uint256 public mintPrice;

    /// @notice Whether public minting is currently active
    bool public saleActive;

    /// @notice Maximum number of NFTs a single wallet can mint
    uint256 public maxPerWallet;

    /// @notice Base URI for token metadata (e.g., IPFS gateway)
    string private _baseTokenURI;

    /// @notice Counter for the next token ID to mint
    uint256 private _nextTokenId;

    /// @notice Tracks how many NFTs each wallet has minted
    mapping(address => uint256) public mintCount;

    // ──────────────────────────────────────────────────────────────────
    //  Structs
    // ──────────────────────────────────────────────────────────────────

    /// @notice On-chain metadata for each property NFT (for UI convenience)
    struct PropertyInfo {
        string propertyName;
        string location;
        string projectedAPR;
    }

    /// @notice Per-token property information
    mapping(uint256 => PropertyInfo) public propertyInfo;

    // ──────────────────────────────────────────────────────────────────
    //  Events
    // ──────────────────────────────────────────────────────────────────

    event Minted(address indexed to, uint256 indexed tokenId, uint256 quantity);
    event SaleStateChanged(bool active);
    event MintPriceChanged(uint256 newPrice);
    event MaxSupplyChanged(uint256 newMaxSupply);
    event BaseURIChanged(string newBaseURI);
    event PropertyInfoSet(uint256 indexed tokenId, string propertyName, string location, string projectedAPR);
    event Withdrawn(address indexed to, uint256 amount);

    // ──────────────────────────────────────────────────────────────────
    //  Errors
    // ──────────────────────────────────────────────────────────────────

    error SaleNotActive();
    error ExceedsMaxSupply();
    error InsufficientPayment();
    error ExceedsMaxPerWallet();
    error WithdrawFailed();
    error ZeroQuantity();
    error InvalidMaxSupply();

    // ──────────────────────────────────────────────────────────────────
    //  Constructor
    // ──────────────────────────────────────────────────────────────────

    /**
     * @param name_        NFT collection name
     * @param symbol_      NFT collection symbol
     * @param baseURI_     Initial base URI for metadata
     * @param mintPrice_   Initial mint price in wei
     * @param maxSupply_   Maximum number of tokens
     * @param maxPerWallet_ Maximum tokens per wallet
     */
    constructor(
        string memory name_,
        string memory symbol_,
        string memory baseURI_,
        uint256 mintPrice_,
        uint256 maxSupply_,
        uint256 maxPerWallet_
    ) ERC721(name_, symbol_) Ownable(msg.sender) {
        _baseTokenURI = baseURI_;
        mintPrice = mintPrice_;
        maxSupply = maxSupply_;
        maxPerWallet = maxPerWallet_;
        saleActive = false;
        _nextTokenId = 1; // Start token IDs at 1
    }

    // ──────────────────────────────────────────────────────────────────
    //  Public / External — Minting
    // ──────────────────────────────────────────────────────────────────

    /**
     * @notice Mint one or more property NFTs.
     * @param quantity Number of NFTs to mint
     */
    function publicMint(uint256 quantity) external payable nonReentrant {
        if (!saleActive) revert SaleNotActive();
        if (quantity == 0) revert ZeroQuantity();
        if (totalSupply() + quantity > maxSupply) revert ExceedsMaxSupply();
        if (msg.value < mintPrice * quantity) revert InsufficientPayment();
        if (mintCount[msg.sender] + quantity > maxPerWallet) revert ExceedsMaxPerWallet();

        mintCount[msg.sender] += quantity;

        for (uint256 i = 0; i < quantity; i++) {
            uint256 tokenId = _nextTokenId;
            _nextTokenId++;
            _safeMint(msg.sender, tokenId);
        }

        emit Minted(msg.sender, _nextTokenId - quantity, quantity);
    }

    // ──────────────────────────────────────────────────────────────────
    //  Owner — Configuration
    // ──────────────────────────────────────────────────────────────────

    /**
     * @notice Toggle the sale active/inactive state.
     * @param active_ Whether the sale should be active
     */
    function setSaleActive(bool active_) external onlyOwner {
        saleActive = active_;
        emit SaleStateChanged(active_);
    }

    /**
     * @notice Update the mint price.
     * @param newPrice New mint price in wei
     */
    function setMintPrice(uint256 newPrice) external onlyOwner {
        mintPrice = newPrice;
        emit MintPriceChanged(newPrice);
    }

    /**
     * @notice Update the max supply (only increase allowed to protect existing holders).
     * @param newMaxSupply New maximum supply
     */
    function setMaxSupply(uint256 newMaxSupply) external onlyOwner {
        if (newMaxSupply < totalSupply()) revert InvalidMaxSupply();
        maxSupply = newMaxSupply;
        emit MaxSupplyChanged(newMaxSupply);
    }

    /**
     * @notice Update the base URI for token metadata.
     * @param newBaseURI New base URI string
     */
    function setBaseURI(string calldata newBaseURI) external onlyOwner {
        _baseTokenURI = newBaseURI;
        emit BaseURIChanged(newBaseURI);
    }

    /**
     * @notice Set on-chain property info for a given token.
     * @param tokenId      Token ID to set info for
     * @param propertyName Name of the property
     * @param location     Property location
     * @param projectedAPR Projected annual yield label (e.g. "9.4%")
     */
    function setPropertyInfo(
        uint256 tokenId,
        string calldata propertyName,
        string calldata location,
        string calldata projectedAPR
    ) external onlyOwner {
        propertyInfo[tokenId] = PropertyInfo(propertyName, location, projectedAPR);
        emit PropertyInfoSet(tokenId, propertyName, location, projectedAPR);
    }

    /**
     * @notice Batch set property info for a range of tokens.
     * @param startTokenId First token ID
     * @param endTokenId   Last token ID (inclusive)
     * @param propertyName Shared property name
     * @param location     Shared location
     * @param projectedAPR Shared projected APR
     */
    function batchSetPropertyInfo(
        uint256 startTokenId,
        uint256 endTokenId,
        string calldata propertyName,
        string calldata location,
        string calldata projectedAPR
    ) external onlyOwner {
        for (uint256 i = startTokenId; i <= endTokenId; i++) {
            propertyInfo[i] = PropertyInfo(propertyName, location, projectedAPR);
            emit PropertyInfoSet(i, propertyName, location, projectedAPR);
        }
    }

    /**
     * @notice Withdraw all ETH collected from minting.
     */
    function withdraw() external onlyOwner nonReentrant {
        uint256 balance = address(this).balance;
        (bool success, ) = payable(owner()).call{value: balance}("");
        if (!success) revert WithdrawFailed();
        emit Withdrawn(owner(), balance);
    }

    // ──────────────────────────────────────────────────────────────────
    //  View Functions
    // ──────────────────────────────────────────────────────────────────

    /**
     * @notice Returns the token URI for a given token ID.
     */
    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        _requireOwned(tokenId);
        string memory baseURI = _baseURI();
        return bytes(baseURI).length > 0
            ? string(abi.encodePacked(baseURI, tokenId.toString(), ".json"))
            : "";
    }

    /**
     * @notice Returns all token IDs owned by an address.
     * @param owner_ Address to query
     */
    function tokensOfOwner(address owner_) external view returns (uint256[] memory) {
        uint256 tokenCount = balanceOf(owner_);
        uint256[] memory tokens = new uint256[](tokenCount);
        for (uint256 i = 0; i < tokenCount; i++) {
            tokens[i] = tokenOfOwnerByIndex(owner_, i);
        }
        return tokens;
    }

    /**
     * @notice Returns the next token ID that will be minted.
     */
    function nextTokenId() external view returns (uint256) {
        return _nextTokenId;
    }

    // ──────────────────────────────────────────────────────────────────
    //  Internal Overrides
    // ──────────────────────────────────────────────────────────────────

    function _baseURI() internal view override returns (string memory) {
        return _baseTokenURI;
    }
}
