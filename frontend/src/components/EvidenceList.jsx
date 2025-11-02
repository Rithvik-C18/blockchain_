import { useState } from 'react';

// Receive onTransaction prop
function EvidenceList({ contract, isJudge, evidenceList, custodyLogs, loading, onTransaction }) {
    const [visibleCustodyId, setVisibleCustodyId] = useState(null);

    const handleLogView = async (evidenceId) => {
        const txFunction = () => contract.logEvidenceView(evidenceId);
        await onTransaction(txFunction);
    };

    const handleSetAdmissibility = async (evidenceId, status) => {
        const txFunction = () => contract.setEvidenceAdmissibility(evidenceId, status);
        await onTransaction(txFunction);
    };

    if (loading) {
        return (
            <div className="component">
                <h3>📊 Loading Evidence...</h3>
                <div className="message info">
                    <p>Fetching evidence data from the blockchain...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="component">
            <h3>📊 Submitted Evidence</h3>
            {evidenceList.length === 0 ? (
                <div className="message info">
                    <p>No evidence has been submitted yet. Evidence will appear here once uploaded to the blockchain.</p>
                </div>
            ) : (
                <ul className="evidence-list">
                    {evidenceList.map((evidence) => {
                        const evidenceId = Number(evidence.id);
                        const relevantLogs = custodyLogs.filter(log => Number(log.args.evidenceId) === evidenceId);

                        return (
                            <li key={evidenceId} className="evidence-item">
                                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem'}}>
                                    <div>
                                        <h4 style={{margin: '0 0 0.5rem 0', color: 'var(--gray-900)'}}>Evidence #{evidenceId}</h4>
                                        <p style={{margin: '0.25rem 0'}}><strong>Description:</strong> {evidence.description}</p>
                                        <p style={{margin: '0.25rem 0'}}><strong>File Type:</strong> {evidence.fileType}</p>
                                        <p style={{margin: '0.25rem 0'}}>
                                            <strong>File:</strong> 
                                            <a href={`https://gateway.pinata.cloud/ipfs/${evidence.ipfsCid}`} target="_blank" rel="noopener noreferrer">
                                                📎 View on IPFS
                                            </a>
                                        </p>
                                    </div>
                                    <div className={`status-tag ${evidence.isAdmissible ? 'admissible' : 'inadmissible'}`}>
                                        {evidence.isAdmissible ? '✅ Admissible' : '❌ Inadmissible'}
                                    </div>
                                </div>
                                
                                <div className="evidence-actions">
                                    <button 
                                        className="btn-secondary"
                                        onClick={() => setVisibleCustodyId(visibleCustodyId === evidenceId ? null : evidenceId)}
                                    >
                                        🔍 {visibleCustodyId === evidenceId ? 'Hide' : 'Show'} Custody Trail
                                    </button>
                                    <button className="log-view-btn" onClick={() => handleLogView(evidenceId)}>
                                        👀 Log My View
                                    </button>
                                </div>
                                
                                {isJudge && (
                                     <div className="judge-actions">
                                        <h4 style={{margin: '0 0 1rem 0', color: 'var(--gray-900)'}}>👨‍⚖️ Judge Controls:</h4>
                                        <div style={{display: 'flex', gap: '0.75rem'}}>
                                            <button className="admissible-btn" onClick={() => handleSetAdmissibility(evidenceId, true)}>
                                                ✅ Mark Admissible
                                            </button>
                                            <button className="inadmissible-btn" onClick={() => handleSetAdmissibility(evidenceId, false)}>
                                                ❌ Mark Inadmissible
                                            </button>
                                        </div>
                                    </div>
                                )}
                                
                                {visibleCustodyId === evidenceId && (
                                    <div className="custody-trail">
                                        <h4>🔗 Chain of Custody for Evidence #{evidenceId}</h4>
                                        {relevantLogs.length === 0 ? (
                                            <p style={{color: 'var(--gray-500)', fontStyle: 'italic'}}>No custody events recorded yet.</p>
                                        ) : (
                                            <ul>
                                                {relevantLogs.map((log, index) => (
                                                    <li key={index}>
                                                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                                                            <div>
                                                                <strong>Action:</strong> {log.args.action}<br/>
                                                                <strong>By:</strong> <code>{log.args.accessor}</code>
                                                            </div>
                                                            <div style={{textAlign: 'right', fontSize: '0.875rem', color: 'var(--gray-500)'}}>
                                                                {new Date(Number(log.args.timestamp) * 1000).toLocaleString()}
                                                            </div>
                                                        </div>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}

export default EvidenceList;