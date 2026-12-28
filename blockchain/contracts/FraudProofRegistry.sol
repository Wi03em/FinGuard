// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract FraudProofRegistry {
    address public owner;

    struct Proof {
        string alertId;
        uint256 timestamp;
        address submitter;
        bool exists;
    }

    mapping(bytes32 => Proof) private proofs;

    event ProofRegistered(
        bytes32 indexed proofHash,
        string alertId,
        uint256 timestamp,
        address submitter
    );

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can register proofs");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function registerProof(
        string calldata alertId,
        bytes32 proofHash
    ) external onlyOwner {
        require(bytes(alertId).length > 0, "Alert ID cannot be empty");
        require(proofHash != bytes32(0), "Invalid proof hash");
        require(!proofs[proofHash].exists, "Proof already registered");

        proofs[proofHash] = Proof({
            alertId: alertId,
            timestamp: block.timestamp,
            submitter: msg.sender,
            exists: true
        });

        emit ProofRegistered(
            proofHash,
            alertId,
            block.timestamp,
            msg.sender
        );
    }

    function verifyProof(bytes32 proofHash) external view returns (bool) {
        return proofs[proofHash].exists;
    }

    function getProof(
        bytes32 proofHash
    )
        external
        view
        returns (
            string memory alertId,
            uint256 timestamp,
            address submitter,
            bool exists
        )
    {
        Proof memory proof = proofs[proofHash];

        return (
            proof.alertId,
            proof.timestamp,
            proof.submitter,
            proof.exists
        );
    }
}
