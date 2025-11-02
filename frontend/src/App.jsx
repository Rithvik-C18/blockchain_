import { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { ethers } from 'ethers';
import './App.css';

// Import Pages
import Dashboard from './pages/Dashboard';
import CasePage from './pages/CasePage';

// Import ABIs (we need both now)
import CaseFactoryABI from './utils/CaseFactory.json';
import CaseABI from './utils/Case.json';

// --- UPDATE YOUR CONFIG FILE ---
// Create a src/utils/config.js file like this:
//
// import caseFactoryAbi from './CaseFactory.json';
// import caseAbi from './Case.json';
//
// export const caseFactoryAddress = 'YOUR_NEW_CASE_FACTORY_ADDRESS';
// export const caseFactoryABI = caseFactoryAbi.abi;
// export const caseABI = caseAbi.abi;

function App() {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);

  const connectWallet = async () => {
    try {
      if (!window.ethereum) return alert("Please install MetaMask.");
      const providerInstance = new ethers.BrowserProvider(window.ethereum);
      const accounts = await providerInstance.send("eth_requestAccounts", []);
      setAccount(accounts[0]);
      setProvider(providerInstance);
    } catch (error) {
      console.error("Error connecting wallet:", error);
    }
  };

  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', () => window.location.reload());
    }
    return () => {
      if (window.ethereum) {
        window.ethereum.removeAllListeners('accountsChanged');
      }
    };
  }, []);

  return (
    <div className="App">
      <header className="App-header">
        <h1>LexisChain</h1>
        <div className="wallet-info">
          {account ? (
            <div className="wallet-address">
              Connected: {account.slice(0, 6)}...{account.slice(-4)}
            </div>
          ) : (
            <button onClick={connectWallet} className="btn-primary">
              Connect Wallet
            </button>
          )}
        </div>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Dashboard provider={provider} account={account} />} />
          <Route path="/case/:caseAddress" element={<CasePage provider={provider} account={account} />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;