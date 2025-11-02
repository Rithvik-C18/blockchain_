import { useState } from 'react';

function AddEvidence({ contract, onTransaction }) {
    const [file, setFile] = useState(null);
    const [description, setDescription] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file || !description || !contract) return;
        
        // Define the function that performs the transaction
        const txFunction = async () => {
            const formData = new FormData();
            formData.append('file', file);
            
            const res = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
                method: 'POST',
                headers: { Authorization: `Bearer ${import.meta.env.VITE_PINATA_JWT}` },
                body: formData
            });
            const resData = await res.json();
            if (!resData.IpfsHash) {
                throw new Error("Failed to upload to IPFS. Check Pinata JWT.");
            }
            const ipfsCid = resData.IpfsHash;
            
            // Return the transaction promise
            return contract.addEvidence(description, file.type, ipfsCid);
        };

        // Call the parent's transaction handler with the function and a custom message
        await onTransaction(txFunction, "Submitting evidence to the blockchain...");

        // Reset form after the parent handler is done
        setDescription('');
        setFile(null);
        e.target.reset();
    };

    return (
        <div className="component">
            <h3>📄 Add New Evidence</h3>
            <p className="text-gray-600">Upload evidence to be stored on the blockchain (Lawyer/Investigator Only)</p>
            <form onSubmit={handleSubmit} className="grid">
                <div className="form-group">
                    <label htmlFor="evidenceDesc">Evidence Description</label>
                    <input 
                        id="evidenceDesc"
                        type="text" 
                        value={description} 
                        onChange={(e) => setDescription(e.target.value)} 
                        required 
                        placeholder="Describe the evidence..."
                    />
                </div>
                <div className="form-group">
                    <label htmlFor="evidenceFile">Select File</label>
                    <input 
                        id="evidenceFile"
                        type="file" 
                        onChange={(e) => setFile(e.target.files[0])} 
                        required 
                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.txt"
                    />
                    <small style={{color: 'var(--gray-500)', fontSize: '0.875rem'}}>
                        Supported formats: PDF, DOC, DOCX, JPG, PNG, TXT
                    </small>
                </div>
                <button type="submit" className="btn-primary">
                    📤 Submit Evidence
                </button>
            </form>
        </div>
    );
}
export default AddEvidence;