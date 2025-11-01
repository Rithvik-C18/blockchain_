import { useState } from 'react';
import { ethers } from 'ethers';

// Receive onTransaction prop
function Participants({ contract, onTransaction }) {
    const [address, setAddress] = useState('');
    const [role, setRole] = useState('PROSECUTION_ROLE');

    const addParticipant = async (e) => {
        e.preventDefault();
        if (!contract || !address) return;

        const txFunction = async () => {
            const roleBytes = ethers.id(role);
            return contract.addParticipant(roleBytes, address);
        };
        
        await onTransaction(txFunction);
        setAddress('');
    };

    return (
        <div className="component">
            <h3>Manage Participants (Judge Only)</h3>
            <form onSubmit={addParticipant}>
                <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="0x..." required />
                <select value={role} onChange={(e) => setRole(e.target.value)}>
                    <option value="PROSECUTION_ROLE">Prosecution</option>
                    <option value="DEFENSE_ROLE">Defense</option>
                    <option value="INVESTIGATOR_ROLE">Investigator</option>
                </select>
                <button type="submit">Add Participant</button>
            </form>
        </div>
    );
}
export default Participants;