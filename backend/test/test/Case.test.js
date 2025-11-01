const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Case Contract", function () {
    let Case;
    let caseContract;
    let owner, judge, prosecutor, defense, investigator, unauthorized;

    const getRole = (roleName) => ethers.id(roleName);

    beforeEach(async function () {
        [owner, judge, prosecutor, defense, investigator, unauthorized] = await ethers.getSigners();
        
        Case = await ethers.getContractFactory("Case");
        caseContract = await Case.deploy("Case #101: State v. Smith", judge.address, owner.address);
        
        await caseContract.waitForDeployment();
    });

    it("Should set the initial judge and admin correctly", async function () {
        const JUDGE_ROLE = getRole("JUDGE_ROLE");
        expect(await caseContract.hasRole(JUDGE_ROLE, judge.address)).to.be.true;
        
        const ADMIN_ROLE = await caseContract.DEFAULT_ADMIN_ROLE();
        expect(await caseContract.hasRole(ADMIN_ROLE, owner.address)).to.be.true;
    });

    it("Should allow the judge to add participants", async function () {
        const PROSECUTION_ROLE = getRole("PROSECUTION_ROLE");
        // This test will now pass because the judge has admin rights over this role
        await caseContract.connect(judge).addParticipant(PROSECUTION_ROLE, prosecutor.address);
        expect(await caseContract.hasRole(PROSECUTION_ROLE, prosecutor.address)).to.be.true;
    });

    it("Should prevent non-judges from adding participants", async function () {
        const DEFENSE_ROLE = getRole("DEFENSE_ROLE");
        const JUDGE_ROLE = getRole("JUDGE_ROLE");
        
        // --- THIS IS THE CRUCIAL TEST UPDATE ---
        // We now check for the specific custom error from AccessControl
        await expect(
            caseContract.connect(unauthorized).addParticipant(DEFENSE_ROLE, defense.address)
        ).to.be.revertedWithCustomError(caseContract, "AccessControlUnauthorizedAccount")
         .withArgs(unauthorized.address, JUDGE_ROLE);
    });

    it("Should allow an authorized investigator to add evidence", async function () {
        const INVESTIGATOR_ROLE = getRole("INVESTIGATOR_ROLE");
        // This will now pass
        await caseContract.connect(judge).addParticipant(INVESTIGATOR_ROLE, investigator.address);

        await expect(caseContract.connect(investigator).addEvidence("Photo of crime scene", "image/jpeg", "Qm...CID1"))
            .to.emit(caseContract, "EvidenceAdded")
            .withArgs(1, "Qm...CID1", investigator.address);
        
        const evidence = await caseContract.evidenceCollection(1);
        expect(evidence.description).to.equal("Photo of crime scene");
    });

    it("Should prevent an unauthorized person from adding evidence", async function () {
        await expect(
            caseContract.connect(unauthorized).addEvidence("Fake evidence", "text/plain", "Qm...CID2")
        ).to.be.revertedWith("Caller is not authorized to add evidence");
    });

    it("Should allow the judge to change the case status", async function () {
        await expect(caseContract.connect(judge).setCaseStatus(1)) 
            .to.emit(caseContract, "CaseStatusChanged")
            .withArgs(1n); 
        
        expect(await caseContract.currentStatus()).to.equal(1n);
    });
});