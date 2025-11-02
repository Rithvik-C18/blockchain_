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
            <h3>👥 Manage Participants</h3>
            <p className="text-gray-600">Add lawyers, investigators, and other case participants (Judge Only)</p>
            <form onSubmit={addParticipant} className="grid grid-2">
                <div className="form-group">
                    <label htmlFor="participantAddress">Participant Address</label>
                    <input 
                        id="participantAddress"
                        type="text" 
                        value={address} 
                        onChange={(e) => setAddress(e.target.value)} 
                        placeholder="0x..." 
                        required 
                    />
                </div>
                <div className="form-group">
                    <label htmlFor="participantRole">Role</label>
                    <select id="participantRole" value={role} onChange={(e) => setRole(e.target.value)}>
                        <option value="PROSECUTION_ROLE">👨‍💼 Prosecution</option>
                        <option value="DEFENSE_ROLE">👩‍💼 Defense</option>
                        <option value="INVESTIGATOR_ROLE">🔍 Investigator</option>
                    </select>
                </div>
                <button type="submit" className="btn-primary">
                    ➕ Add Participant
                </button>
            </form>
        </div>
    );
}
export default Participants;