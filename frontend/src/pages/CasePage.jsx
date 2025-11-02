import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ethers } from 'ethers';
import { caseABI } from '../utils/config';

// Import all the child components
import Participants from '../components/Participants';
import AddEvidence from '../components/AddEvidence';
import EvidenceList from '../components/EvidenceList';
import LoadingModal from '../components/LoadingModal';

// Helper to map status numbers to names
const STATUS_MAP = ["Initial Filing", "Discovery", "Trial", "Verdict Delivered", "Closed"];

function CasePage({ provider, account }) {
    const { caseAddress } = useParams();
    
    // State for this page
    const [contract, setContract] = useState(null);
    const [isJudge, setIsJudge] = useState(false);
    const [caseName, setCaseName] = useState('');
    const [currentStatus, setCurrentStatus] = useState(0);
    const [evidenceList, setEvidenceList] = useState([]);
    const [custodyLogs, setCustodyLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isTxLoading, setIsTxLoading] = useState(false);
    const [txMessage, setTxMessage] = useState('');

    // Master "refresh" function for this page
    const fetchAllCaseData = async (contractInstance) => {
        if (!contractInstance) return;
        try {
            setLoading(true);
            const name = await contractInstance.caseName();
            const status = await contractInstance.currentStatus();
            setCaseName(name);
            setCurrentStatus(Number(status));

            const count = await contractInstance.evidenceCount();
            const evidenceItems = [];
            for (let i = 1; i <= count; i++) {
                const evidence = await contractInstance.evidenceCollection(i);
                evidenceItems.push(evidence);
            }
            setEvidenceList(evidenceItems);

            // This is the line that was failing due to the bad ABI
            const logFilter = contractInstance.filters.CustodyEvent();
            const allLogs = await contractInstance.queryFilter(logFilter);
            setCustodyLogs(allLogs);

        } catch (error) {
            console.error("Failed to fetch case data:", error);
        } finally {
            setLoading(false);
        }
    };

    // Effect to load the case contract and data on page load
    useEffect(() => {
        const loadCase = async () => {
            if (provider && account) {
                const signer = await provider.getSigner();
                const caseContract = new ethers.Contract(caseAddress, caseABI, signer);
                setContract(caseContract);

                const judgeRole = ethers.id("JUDGE_ROLE");
                const hasJudgeRole = await caseContract.hasRole(judgeRole, account);
                setIsJudge(hasJudgeRole);

                await fetchAllCaseData(caseContract);
            }
        };
        loadCase();
    }, [provider, account, caseAddress]);

    // Transaction handler to show the loading modal
    const handleTransaction = async (txFunction, loadingMessage) => {
        setIsTxLoading(true);
        setTxMessage(loadingMessage || 'Processing transaction...');
        try {
            const tx = await txFunction();
            await tx.wait();
            setTxMessage('Transaction successful! Refreshing data...');
            await fetchAllCaseData(contract);
        } catch (error) {
            console.error("Transaction failed:", error);
            const reason = error.reason || "An unknown error occurred.";
            setTxMessage(`Error: ${reason}`);
        }
        setTimeout(() => setIsTxLoading(false), 4000); // Hide modal after 4 seconds
    };
    
    // Function for the Judge to change the case status
    const handleSetStatus = async (newStatus) => {
        const txFunction = () => contract.setCaseStatus(newStatus);
        await handleTransaction(txFunction, `Changing status to ${STATUS_MAP[newStatus]}...`);
    };

    return (
        <div>
            {isTxLoading && <LoadingModal message={txMessage} />}
            <Link to="/" className="back-link">← Back to Dashboard</Link>
            
            <div className="case-header component">
                <h2>⚖️ {caseName}</h2>
                <p><strong>Status:</strong> <span className="status-tag">{STATUS_MAP[currentStatus]}</span></p>
                <p><strong>Contract Address:</strong> <code>{caseAddress}</code></p>
            </div>

            {contract && (
                <>
                    {isJudge && (
                        <div className="component">
                            <h3>👨‍⚖️ Judge Controls: Change Case Status</h3>
                            <div className="form-group">
                                <label htmlFor="statusSelect">Case Status</label>
                                <select 
                                    id="statusSelect"
                                    value={currentStatus} 
                                    onChange={(e) => handleSetStatus(parseInt(e.target.value))}
                                >
                                    {STATUS_MAP.map((status, index) => (
                                        <option key={index} value={index}>{status}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    )}

                    {isJudge && <Participants contract={contract} onTransaction={handleTransaction} />}
                    
                    <AddEvidence contract={contract} onTransaction={handleTransaction} />
                    
                    <EvidenceList 
                        contract={contract} 
                        isJudge={isJudge} 
                        evidenceList={evidenceList} 
                        custodyLogs={custodyLogs}
                        loading={loading}
                        onTransaction={handleTransaction} 
                    />
                </>
            )}
        </div>
    );
}

export default CasePage;