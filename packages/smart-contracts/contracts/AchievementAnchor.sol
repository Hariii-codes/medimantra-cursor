// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

/**
 * @title AchievementAnchor
 * @dev Smart contract for anchoring HealthQuest achievements to the blockchain
 * @notice This contract stores achievement hashes and metadata for gamification
 */
contract AchievementAnchor is Ownable {
    using Counters for Counters.Counter;
    
    Counters.Counter private _achievementIdCounter;
    
    struct AchievementRecord {
        string patientId;
        string questType;
        string title;
        string description;
        uint256 points;
        uint256 timestamp;
        string ipfsHash;
        bool verified;
    }
    
    struct PatientStats {
        uint256 totalPoints;
        uint256 totalAchievements;
        uint256 level;
    }
    
    mapping(uint256 => AchievementRecord) public achievements;
    mapping(string => uint256[]) public patientAchievements;
    mapping(string => PatientStats) public patientStats;
    mapping(string => bool) public validQuestTypes;
    
    event AchievementAnchored(
        uint256 indexed achievementId,
        string indexed patientId,
        string questType,
        string title,
        uint256 points,
        uint256 timestamp
    );
    
    event AchievementVerified(
        uint256 indexed achievementId,
        string indexed patientId,
        bool verified
    );
    
    event QuestTypeAdded(string questType);
    event QuestTypeRemoved(string questType);
    
    constructor() Ownable(msg.sender) {
        // Initialize with common quest types
        validQuestTypes["daily"] = true;
        validQuestTypes["weekly"] = true;
        validQuestTypes["monthly"] = true;
        validQuestTypes["special"] = true;
    }
    
    /**
     * @dev Anchor an achievement record to the blockchain
     * @param patientId The patient's unique identifier
     * @param questType The type of quest (daily, weekly, monthly, special)
     * @param title The achievement title
     * @param description The achievement description
     * @param points The points awarded
     * @param ipfsHash IPFS hash of the achievement proof
     */
    function anchorAchievement(
        string memory patientId,
        string memory questType,
        string memory title,
        string memory description,
        uint256 points,
        string memory ipfsHash
    ) external onlyOwner returns (uint256) {
        require(bytes(patientId).length > 0, "Patient ID cannot be empty");
        require(validQuestTypes[questType], "Invalid quest type");
        require(bytes(title).length > 0, "Title cannot be empty");
        require(points > 0, "Points must be greater than 0");
        require(bytes(ipfsHash).length > 0, "IPFS hash cannot be empty");
        
        _achievementIdCounter.increment();
        uint256 achievementId = _achievementIdCounter.current();
        
        achievements[achievementId] = AchievementRecord({
            patientId: patientId,
            questType: questType,
            title: title,
            description: description,
            points: points,
            timestamp: block.timestamp,
            ipfsHash: ipfsHash,
            verified: false
        });
        
        patientAchievements[patientId].push(achievementId);
        
        // Update patient stats
        patientStats[patientId].totalPoints += points;
        patientStats[patientId].totalAchievements += 1;
        patientStats[patientId].level = calculateLevel(patientStats[patientId].totalPoints);
        
        emit AchievementAnchored(achievementId, patientId, questType, title, points, block.timestamp);
        
        return achievementId;
    }
    
    /**
     * @dev Verify an achievement
     * @param achievementId The ID of the achievement to verify
     * @param verified Whether the achievement is verified
     */
    function verifyAchievement(uint256 achievementId, bool verified) external onlyOwner {
        require(achievementId > 0 && achievementId <= _achievementIdCounter.current(), "Invalid achievement ID");
        
        achievements[achievementId].verified = verified;
        
        emit AchievementVerified(achievementId, achievements[achievementId].patientId, verified);
    }
    
    /**
     * @dev Get achievement record by ID
     * @param achievementId The ID of the achievement
     * @return The achievement record
     */
    function getAchievement(uint256 achievementId) external view returns (AchievementRecord memory) {
        require(achievementId > 0 && achievementId <= _achievementIdCounter.current(), "Invalid achievement ID");
        return achievements[achievementId];
    }
    
    /**
     * @dev Get all achievements for a patient
     * @param patientId The patient's unique identifier
     * @return Array of achievement IDs
     */
    function getPatientAchievements(string memory patientId) external view returns (uint256[] memory) {
        return patientAchievements[patientId];
    }
    
    /**
     * @dev Get patient statistics
     * @param patientId The patient's unique identifier
     * @return The patient's stats
     */
    function getPatientStats(string memory patientId) external view returns (PatientStats memory) {
        return patientStats[patientId];
    }
    
    /**
     * @dev Calculate player level based on total points
     * @param totalPoints The total points earned
     * @return The calculated level
     */
    function calculateLevel(uint256 totalPoints) public pure returns (uint256) {
        if (totalPoints < 100) return 1;
        if (totalPoints < 500) return 2;
        if (totalPoints < 1000) return 3;
        if (totalPoints < 2500) return 4;
        if (totalPoints < 5000) return 5;
        if (totalPoints < 10000) return 6;
        if (totalPoints < 25000) return 7;
        if (totalPoints < 50000) return 8;
        if (totalPoints < 100000) return 9;
        return 10;
    }
    
    /**
     * @dev Get leaderboard data
     * @param limit The maximum number of entries to return
     * @return Array of patient IDs and their stats
     */
    function getLeaderboard(uint256 limit) external view returns (string[] memory, uint256[] memory, uint256[] memory) {
        // This is a simplified implementation
        // In a real implementation, you would need to maintain a sorted list
        // or use events to build the leaderboard off-chain
        require(limit > 0, "Limit must be greater than 0");
        
        // For now, return empty arrays
        // In production, implement proper leaderboard logic
        string[] memory patientIds = new string[](0);
        uint256[] memory points = new uint256[](0);
        uint256[] memory levels = new uint256[](0);
        
        return (patientIds, points, levels);
    }
    
    /**
     * @dev Add a new valid quest type
     * @param questType The quest type to add
     */
    function addQuestType(string memory questType) external onlyOwner {
        require(bytes(questType).length > 0, "Quest type cannot be empty");
        require(!validQuestTypes[questType], "Quest type already exists");
        
        validQuestTypes[questType] = true;
        emit QuestTypeAdded(questType);
    }
    
    /**
     * @dev Remove a quest type
     * @param questType The quest type to remove
     */
    function removeQuestType(string memory questType) external onlyOwner {
        require(validQuestTypes[questType], "Quest type does not exist");
        
        validQuestTypes[questType] = false;
        emit QuestTypeRemoved(questType);
    }
    
    /**
     * @dev Get the total number of achievements
     * @return The total count
     */
    function getTotalAchievements() external view returns (uint256) {
        return _achievementIdCounter.current();
    }
}
