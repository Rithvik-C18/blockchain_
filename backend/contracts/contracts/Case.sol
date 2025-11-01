// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";

// Forward declaration of the Verifier contract for ZKP
interface IVerifier {
    function verifyProof(
        uint[2] memory a,
        uint[2][2] memory b,
        uint[2] memory c,
        uint[1] memory input
    ) external view returns (bool);
}

contract Case is AccessControl {
    // --- Roles ---
    bytes32 public constant JUDGE_ROLE = keccak256("JUDGE_ROLE");
    bytes32 public constant PROSECUTION_ROLE = keccak256("PROSECUTION_ROLE");
    bytes32 public constant DEFENSE_ROLE = keccak256("DEFENSE_ROLE");
    bytes32 public constant INVESTIGATOR_ROLE = keccak256("INVESTIGATOR_ROLE");

    // --- NEW: Granular Case Statuses ---
    enum CaseStatus { InitialFiling, Discovery, Trial, VerdictDelivered, Closed }
    CaseStatus public currentStatus;

    // --- NEW: Court Orders ---
    struct CourtOrder {
        uint id;
        string orderText;
        address issuingJudge;
        uint timestamp;
    }
    CourtOrder[] public courtOrders;
    uint public courtOrderCount;

    // --- Other State Variables ---
    string public caseName;
    uint public evidenceCount;
    IVerifier public zkpVerifier; // Address of the ZKP Verifier contract

    // --- Data Structures ---
    struct Evidence {
        uint id;
        string description;
        string filetype;
        string ipfsCid;
        address submittedBy;
        uint timestamp;
        bool isAdmissible;
        bool isAnonymous; // To flag ZKP-based evidence
    }
    mapping(uint => Evidence) public evidenceCollection;

    // --- Events ---
    event ParticipantAdded(bytes32 indexed role, address indexed participant);
    event EvidenceAdded(uint indexed evidenceId, string ipfsCid, address indexed submittedBy);
    event CaseStatusChanged(CaseStatus newStatus);
    event CourtOrderIssued(uint indexed orderId, string orderText);

    constructor(string memory _caseName, address initialJudge, address _zkpVerifierAddress) {
        caseName = _caseName;
        currentStatus = CaseStatus.InitialFiling;
        zkpVerifier = IVerifier(_zkpVerifierAddress);

        // The deployer (CaseFactory) gets the admin role to set up the judge
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(JUDGE_ROLE, initialJudge);

        _setRoleAdmin(PROSECUTION_ROLE, JUDGE_ROLE);
        _setRoleAdmin(DEFENSE_ROLE, JUDGE_ROLE);
        _setRoleAdmin(INVESTIGATOR_ROLE, JUDGE_ROLE);
    }

    // --- NEW: Issue a Court Order (Judge Only) ---
    function issueOrder(string memory _orderText) public onlyRole(JUDGE_ROLE) {
        courtOrderCount++;
        courtOrders.push(CourtOrder({
            id: courtOrderCount,
            orderText: _orderText,
            issuingJudge: msg.sender,
            timestamp: block.timestamp
        }));
        emit CourtOrderIssued(courtOrderCount, _orderText);
    }
    
    // --- UPDATED: Enforce case status for adding evidence ---
    function addEvidence(string memory _description, string memory _filetype, string memory _ipfsCid) public {
        require(currentStatus == CaseStatus.Discovery, "Evidence can only be added during the Discovery phase");
        require(
            hasRole(PROSECUTION_ROLE, msg.sender) || 
            hasRole(DEFENSE_ROLE, msg.sender) || 
            hasRole(INVESTIGATOR_ROLE, msg.sender),
            "Caller is not authorized to add evidence"
        );
        
        evidenceCount++;
        evidenceCollection[evidenceCount] = Evidence({
            id: evidenceCount,
            description: _description,
            filetype: _filetype,
            ipfsCid: _ipfsCid,
            submittedBy: msg.sender,
            timestamp: block.timestamp,
            isAdmissible: true,
            isAnonymous: false
        });
        emit EvidenceAdded(evidenceCount, _ipfsCid, msg.sender);
    }
    
    // --- Other functions (addParticipant, setEvidenceAdmissibility, etc.) remain the same ---
    // But we update setCaseStatus to use the new enum
    function setCaseStatus(CaseStatus _newStatus) public onlyRole(JUDGE_ROLE) {
        currentStatus = _newStatus;
        emit CaseStatusChanged(_newStatus);
    }

    // --- Placeholders for other functions not shown for brevity ---
    function addParticipant(bytes32 role, address participant) public onlyRole(JUDGE_ROLE) {
        grantRole(role, participant);
        emit ParticipantAdded(role, participant);
    }
    function setEvidenceAdmissibility(uint _evidenceId, bool _isAdmissible) public onlyRole(JUDGE_ROLE) {
        evidenceCollection[_evidenceId].isAdmissible = _isAdmissible;
    }
}