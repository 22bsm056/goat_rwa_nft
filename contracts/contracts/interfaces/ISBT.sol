// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/// @notice Minimal KYC / soulbound interface used by GoatRWANFT for transfer gating.
interface ISBT {
    function isVerified(address user) external view returns (bool);
}
