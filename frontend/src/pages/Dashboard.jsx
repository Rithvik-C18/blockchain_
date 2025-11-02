import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ethers } from 'ethers';
import { caseFactoryAddress, caseFactoryABI, caseABI } from '../utils/config';
import LoadingModal from '../components/LoadingModal';

function Dashboard({ provider, account }) {
  const [factoryContract, setFactoryContract] = useState(null);
  const [cases, setCases] = useState([]);
  const [newCaseName, setNewCaseName] = useState('');
  const [newJudgeAddress, setNewJudgeAddress] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Function to fetch all cases
  const loadCases = async (currentProvider) => {
    if (currentProvider) {
      console.log("Dashboard: Provider found, loading cases...");
      const signer = await currentProvider.getSigner();
      const contract = new ethers.Contract(caseFactoryAddress, caseFactoryABI, signer);
      setFactoryContract(contract);

      const caseAddresses = await contract.getDeployedCases();
      console.log("Dashboard: Found deployed case addresses:", caseAddresses);

      const caseDetails = await Promise.all(
        caseAddresses.map(async (address) => {
          const caseContract = new ethers.Contract(address, caseABI, currentProvider);
          const name = await caseContract.caseName();
          return { address, name };
        })
      );
      setCases(caseDetails.reverse());
      console.log("Dashboard: Fetched case details:", caseDetails);
    } else {
      console.log("Dashboard: No provider found yet.");
    }
  };

  useEffect(() => {
    loadCases(provider);
  }, [provider]);

  const handleCreateCase = async (e) => {
    e.preventDefault(); // Prevent page from reloading
    console.log("1. 'Create Case' button clicked. Form submitted.");

    if (!factoryContract) {
      console.error("Error: Factory contract not initialized.");
      setMessage("Error: Contract not ready. Please reconnect wallet.");
      return;
    }
    
    console.log("2. Factory contract is ready. Proceeding to create case.");
    console.log("   - Case Name:", newCaseName);
    console.log("   - Judge Address:", newJudgeAddress);

    setIsLoading(true);
    setMessage('Creating new case... Please confirm in your wallet.');

    try {
      console.log("3. Calling factoryContract.createCase()...");
      const tx = await factoryContract.createCase(newCaseName, newJudgeAddress);
      console.log("4. Transaction sent. Waiting for confirmation...", tx);
      
      await tx.wait(); // Wait for the transaction to be mined
      console.log("5. Transaction confirmed!");

      setIsLoading(false);
      setMessage('Case created successfully! Reloading...');

      // Reload to show the new case
      console.log("6. Reloading the page.");
      window.location.reload(); 
    } catch (error) {
      console.error("ERROR DURING CASE CREATION:", error);
      setMessage(`Error: ${error.message}`);
      setIsLoading(false);
    }
  };

  return (
    <div>
      {isLoading && <LoadingModal message={message} />}
      
      <div className="component">
        <h3>📝 Create a New Case</h3>
        <form onSubmit={handleCreateCase} className="grid">
          <div className="form-group">
            <label htmlFor="caseName">Case Name</label>
            <input 
              id="caseName"
              type="text" 
              placeholder="e.g., State v. Smith" 
              value={newCaseName} 
              onChange={(e) => setNewCaseName(e.target.value)} 
              required 
            />
          </div>
          <div className="form-group">
            <label htmlFor="judgeAddress">Initial Judge Address</label>
            <input 
              id="judgeAddress"
              type="text" 
              placeholder="0x..." 
              value={newJudgeAddress} 
              onChange={(e) => setNewJudgeAddress(e.target.value)} 
              required 
            />
          </div>
          <button type="submit" className="btn-primary">
            ⚖️ Create Case
          </button>
        </form>
        {/* Display message if it's not a loading message */}
        {!isLoading && message && (
          <div className={`message ${message.includes('Error') ? 'error' : 'success'}`}>
            {message}
          </div>
        )}
      </div>

      <div className="component">
        <h3>📋 Existing Cases</h3>
        {cases.length === 0 ? (
          <div className="message info">
            <p>No cases found. Create your first case to get started with the LexisChain evidence management system.</p>
          </div>
        ) : (
          <ul className="case-list">
            {cases.map((c) => (
              <li key={c.address} className="case-item">
                <Link to={`/case/${c.address}`}>
                  <div>
                    <strong>{c.name}</strong>
                    <span>{c.address}</span>
                  </div>
                  <div>→</div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
export default Dashboard;