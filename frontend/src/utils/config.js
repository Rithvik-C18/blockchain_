// src/utils/config.js

// Import the ABIs for both of our contracts
import caseFactoryAbiJson from './CaseFactory.json';
import caseAbiJson from './Case.json';

// --- PASTE YOUR NEW DEPLOYED CASEFACTORY ADDRESS HERE ---
export const caseFactoryAddress = '0x5FbDB2315678afecb367f032d93F642f64180aa3';

// Export the ABIs in the format Ethers.js needs
export const caseFactoryABI = caseFactoryAbiJson.abi;
export const caseABI = caseAbiJson.abi;