// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * Demo NFT attendance and lab-access system.
 * - Owner registers student wallets and grants instructor permission.
 * - Instructors mint one attendance NFT per student/session.
 * - Owner grants time-limited lab access NFTs.
 */
contract AttendanceAccess is ERC721, Ownable {
    uint256 private nextTokenId = 1;

    mapping(address => bool) public registeredStudents;
    mapping(address => bool) public instructors;
    mapping(address => uint256) public activeLabPass;
    mapping(uint256 => uint256) public labPassExpiry;
    mapping(uint256 => string) private tokenMetadataURI;
    mapping(bytes32 => bool) public attendanceIssued;

    event StudentRegistered(address indexed student);
    event InstructorUpdated(address indexed instructor, bool enabled);
    event LabPassIssued(address indexed student, uint256 indexed tokenId, uint256 expiresAt);
    event AttendanceRecorded(address indexed student, bytes32 indexed sessionId, uint256 indexed tokenId, string course);

    modifier onlyInstructor() {
        require(owner() == msg.sender || instructors[msg.sender], "Not an instructor");
        _;
    }

    constructor() ERC721("Campus Attendance NFT", "CAMPUS") Ownable(msg.sender) {}

    function registerStudent(address student) external onlyOwner {
        require(student != address(0), "Invalid address");
        registeredStudents[student] = true;
        emit StudentRegistered(student);
    }

    function setInstructor(address instructor, bool enabled) external onlyOwner {
        require(instructor != address(0), "Invalid address");
        instructors[instructor] = enabled;
        emit InstructorUpdated(instructor, enabled);
    }

    function issueLabPass(address student, uint256 durationDays, string calldata uri) external onlyOwner returns (uint256) {
        require(registeredStudents[student], "Student not registered");
        require(durationDays > 0 && durationDays <= 365, "Duration must be 1-365 days");
        uint256 tokenId = nextTokenId++;
        _safeMint(student, tokenId);
        tokenMetadataURI[tokenId] = uri;
        uint256 expiry = block.timestamp + (durationDays * 1 days);
        labPassExpiry[tokenId] = expiry;
        activeLabPass[student] = tokenId;
        emit LabPassIssued(student, tokenId, expiry);
        return tokenId;
    }

    function markAttendance(
        address student,
        string calldata course,
        string calldata session,
        string calldata uri
    ) external onlyInstructor returns (uint256) {
        require(registeredStudents[student], "Student not registered");
        require(bytes(course).length > 0 && bytes(session).length > 0, "Course/session required");
        bytes32 sessionId = keccak256(abi.encodePacked(course, ":", session));
        bytes32 attendanceKey = keccak256(abi.encodePacked(student, sessionId));
        require(!attendanceIssued[attendanceKey], "Attendance already recorded");

        uint256 tokenId = nextTokenId++;
        _safeMint(student, tokenId);
        tokenMetadataURI[tokenId] = uri;
        attendanceIssued[attendanceKey] = true;
        emit AttendanceRecorded(student, sessionId, tokenId, course);
        return tokenId;
    }

    function hasValidLabAccess(address student) public view returns (bool) {
        uint256 tokenId = activeLabPass[student];
        return tokenId != 0 && ownerOf(tokenId) == student && labPassExpiry[tokenId] >= block.timestamp;
    }

    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        _requireOwned(tokenId);
        return tokenMetadataURI[tokenId];
    }
}
