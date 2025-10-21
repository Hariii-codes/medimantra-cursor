// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

/**
 * @title ConsentAnchor
 * @dev Smart contract for anchoring consent data to the blockchain
 * @notice This contract stores consent hashes and metadata for auditability
 */
contract ConsentAnchor is Ownable {
    using Counters for Counters.Counter;
    
    Counters.Counter private _consentIdCounter;
    
    struct ConsentRecord {
        string patientId;
        string purpose;
        bool granted;
        uint256 timestamp;
        string ipfsHash;
        bool revoked;
        uint256 revokedTimestamp;
    }
    
    mapping(uint256 => ConsentRecord) public consents;
    mapping(string => uint256[]) public patientConsents;
    mapping(string => bool) public validPurposes;
    
    event ConsentAnchored(
        uint256 indexed consentId,
        string indexed patientId,
        string purpose,
        bool granted,
        uint256 timestamp
    );
    
    event ConsentRevoked(
        uint256 indexed consentId,
        string indexed patientId,
        uint256 timestamp
    );
    
    event PurposeAdded(string purpose);
    event PurposeRemoved(string purpose);
    
    constructor() Ownable(msg.sender) {
        // Initialize with common consent purposes
        validPurposes["treatment"] = true;
        validPurposes["research"] = true;
        validPurposes["marketing"] = true;
        validPurposes["analytics"] = true;
    }
    
    /**
     * @dev Anchor a consent record to the blockchain
     * @param patientId The patient's unique identifier
     * @param purpose The purpose of the consent
     * @param granted Whether consent was granted
     * @param ipfsHash IPFS hash of the full consent document
     */
    function anchorConsent(
        string memory patientId,
        string memory purpose,
        bool granted,
        string memory ipfsHash
    ) external onlyOwner returns (uint256) {
        require(bytes(patientId).length > 0, "Patient ID cannot be empty");
        require(validPurposes[purpose], "Invalid consent purpose");
        require(bytes(ipfsHash).length > 0, "IPFS hash cannot be empty");
        
        _consentIdCounter.increment();
        uint256 consentId = _consentIdCounter.current();
        
        consents[consentId] = ConsentRecord({
            patientId: patientId,
            purpose: purpose,
            granted: granted,
            timestamp: block.timestamp,
            ipfsHash: ipfsHash,
            revoked: false,
            revokedTimestamp: 0
        });
        
        patientConsents[patientId].push(consentId);
        
        emit ConsentAnchored(consentId, patientId, purpose, granted, block.timestamp);
        
        return consentId;
    }
    
    /**
     * @dev Revoke a consent record
     * @param consentId The ID of the consent to revoke
     */
    function revokeConsent(uint256 consentId) external onlyOwner {
        require(consentId > 0 && consentId <= _consentIdCounter.current(), "Invalid consent ID");
        require(!consents[consentId].revoked, "Consent already revoked");
        
        consents[consentId].revoked = true;
        consents[consentId].revokedTimestamp = block.timestamp;
        
        emit ConsentRevoked(consentId, consents[consentId].patientId, block.timestamp);
    }
    
    /**
     * @dev Get consent record by ID
     * @param consentId The ID of the consent
     * @return The consent record
     */
    function getConsent(uint256 consentId) external view returns (ConsentRecord memory) {
        require(consentId > 0 && consentId <= _consentIdCounter.current(), "Invalid consent ID");
        return consents[consentId];
    }
    
    /**
     * @dev Get all consents for a patient
     * @param patientId The patient's unique identifier
     * @return Array of consent IDs
     */
    function getPatientConsents(string memory patientId) external view returns (uint256[] memory) {
        return patientConsents[patientId];
    }
    
    /**
     * @dev Check if a patient has granted consent for a specific purpose
     * @param patientId The patient's unique identifier
     * @param purpose The purpose to check
     * @return Whether consent is granted and not revoked
     */
    function hasConsent(string memory patientId, string memory purpose) external view returns (bool) {
        uint256[] memory patientConsentIds = patientConsents[patientId];
        
        for (uint256 i = 0; i < patientConsentIds.length; i++) {
            ConsentRecord memory consent = consents[patientConsentIds[i]];
            if (
                keccak256(bytes(consent.purpose)) == keccak256(bytes(purpose)) &&
                consent.granted &&
                !consent.revoked
            ) {
                return true;
            }
        }
        
        return false;
    }
    
    /**
     * @dev Add a new valid consent purpose
     * @param purpose The purpose to add
     */
    function addPurpose(string memory purpose) external onlyOwner {
        require(bytes(purpose).length > 0, "Purpose cannot be empty");
        require(!validPurposes[purpose], "Purpose already exists");
        
        validPurposes[purpose] = true;
        emit PurposeAdded(purpose);
    }
    
    /**
     * @dev Remove a consent purpose
     * @param purpose The purpose to remove
     */
    function removePurpose(string memory purpose) external onlyOwner {
        require(validPurposes[purpose], "Purpose does not exist");
        
        validPurposes[purpose] = false;
        emit PurposeRemoved(purpose);
    }
    
    /**
     * @dev Get the total number of consents
     * @return The total count
     */
    function getTotalConsents() external view returns (uint256) {
        return _consentIdCounter.current();
    }
}
