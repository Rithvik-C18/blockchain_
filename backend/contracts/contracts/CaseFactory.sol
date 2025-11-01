// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./Case.sol";

contract CaseFactory {
    address[] public deployedCases;
    address public zkpVerifierAddress;

    event CaseCreated(address caseAddress, string caseName, address judge, uint timestamp);

    constructor(address _zkpVerifierAddress) {
        zkpVerifierAddress = _zkpVerifierAddress;
    }

    function createCase(string memory _caseName, address _initialJudge) public {
        // Create a new Case contract, passing constructor arguments
        Case newCase = new Case(_caseName, _initialJudge, zkpVerifierAddress);
        
        // Store the address of the newly created contract
        deployedCases.push(address(newCase));

        emit CaseCreated(address(newCase), _caseName, _initialJudge, block.timestamp);
    }

    function getDeployedCases() public view returns (address[] memory) {
        return deployedCases;
    }
}