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
            <h3>Add New Evidence (Lawyer/Investigator Only)</h3>
            <form onSubmit={handleSubmit}>
                <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} required placeholder="Evidence Description"/>
                <input type="file" onChange={(e) => setFile(e.target.files[0])} required />
                <button type="submit">Submit Evidence</button>
            </form>
        </div>
    );
}
export default AddEvidence;