// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";

/// @title GoatSBT
/// @notice Non-transferable ERC-721 used as KYC verification (one per address).
contract GoatSBT is ERC721, AccessControl {
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");

    error GoatSBTNotTransferable();
    error GoatSBTAlreadyMinted();
    error GoatSBTNoToken();

    uint256 private _nextTokenId = 1;
    mapping(address => uint256) private _tokenOf;
    mapping(uint256 => string) private _tokenURIs;

    event SBMinted(address indexed to, uint256 indexed tokenId, string kycMetadataURI);
    event SBRevoked(address indexed from, uint256 indexed tokenId);

    constructor(address admin) ERC721("Goat KYC SBT", "GOAT-KYC") {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(MINTER_ROLE, admin);
    }

    function isVerified(address user) external view returns (bool) {
        return _tokenOf[user] != 0;
    }

    function tokenOf(address user) external view returns (uint256) {
        return _tokenOf[user];
    }

    function mintSBT(address to, string calldata kycMetadataURI) external onlyRole(MINTER_ROLE) {
        if (to == address(0)) revert GoatSBTNotTransferable();
        if (_tokenOf[to] != 0) revert GoatSBTAlreadyMinted();
        uint256 id = _nextTokenId++;
        _tokenOf[to] = id;
        _tokenURIs[id] = kycMetadataURI;
        _safeMint(to, id);
        emit SBMinted(to, id, kycMetadataURI);
    }

    function revokeSBT(address from) external onlyRole(DEFAULT_ADMIN_ROLE) {
        uint256 id = _tokenOf[from];
        if (id == 0) revert GoatSBTNoToken();
        delete _tokenOf[from];
        delete _tokenURIs[id];
        _burn(id);
        emit SBRevoked(from, id);
    }

    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        _requireOwned(tokenId);
        return _tokenURIs[tokenId];
    }

    function _update(address to, uint256 tokenId, address auth) internal override returns (address) {
        address from = _ownerOf(tokenId);
        if (from != address(0) && to != address(0)) {
            revert GoatSBTNotTransferable();
        }
        return super._update(to, tokenId, auth);
    }

    function supportsInterface(bytes4 interfaceId) public view override(ERC721, AccessControl) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}
