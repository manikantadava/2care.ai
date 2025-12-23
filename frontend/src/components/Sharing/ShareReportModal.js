import React, { useState } from 'react';
import { sharingAPI } from '../../services/api';
import { toast } from 'react-toastify';

const ShareReportModal = ({ report, onClose }) => {
    const [email, setEmail] = useState('');
    const [accessRole, setAccessRole] = useState('viewer');
    const [loading, setLoading] = useState(false);
    const [accessList, setAccessList] = useState([]);
    const [showAccessList, setShowAccessList] = useState(false);

    const handleShare = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            await sharingAPI.grant({
                reportId: report.id,
                sharedWithEmail: email,
                accessRole
            });
            toast.success(`Report shared with ${email}`);
            setEmail('');
            loadAccessList();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to share report');
        } finally {
            setLoading(false);
        }
    };

    const loadAccessList = async () => {
        try {
            const response = await sharingAPI.getAccessList(report.id);
            setAccessList(response.data.accessList);
            setShowAccessList(true);
        } catch (error) {
            toast.error('Failed to load access list');
        }
    };

    const handleRevoke = async (accessId) => {
        if (!window.confirm('Are you sure you want to revoke access?')) {
            return;
        }

        try {
            await sharingAPI.revoke(accessId);
            toast.success('Access revoked successfully');
            loadAccessList();
        } catch (error) {
            toast.error('Failed to revoke access');
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Share Report</h2>
                    <button className="modal-close" onClick={onClose}>×</button>
                </div>

                <div style={{ marginBottom: '25px' }}>
                    <h4 style={{ marginBottom: '10px' }}>{report.title}</h4>
                    <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
                        Share this report with doctors, family members, or friends
                    </p>
                </div>

                <form onSubmit={handleShare}>
                    <div className="form-group">
                        <label htmlFor="email">Email Address *</label>
                        <input
                            type="email"
                            id="email"
                            className="form-input"
                            placeholder="Enter email address"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="accessRole">Access Role *</label>
                        <select
                            id="accessRole"
                            className="form-select"
                            value={accessRole}
                            onChange={(e) => setAccessRole(e.target.value)}
                        >
                            <option value="viewer">Viewer (Read-only)</option>
                            <option value="owner">Owner (Full access)</option>
                        </select>
                        <small style={{ color: '#64748b', fontSize: '0.85rem' }}>
                            Viewers can only view and download. Owners can also delete and share.
                        </small>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary btn-full"
                        disabled={loading}
                    >
                        {loading ? 'Sharing...' : '👥 Share Report'}
                    </button>
                </form>

                <div style={{ marginTop: '25px' }}>
                    <button
                        className="btn btn-secondary btn-full"
                        onClick={loadAccessList}
                    >
                        View Access List
                    </button>
                </div>

                {showAccessList && (
                    <div style={{ marginTop: '20px' }}>
                        <h4 style={{ marginBottom: '15px' }}>Shared With</h4>
                        {accessList.length === 0 ? (
                            <p style={{ color: '#64748b', textAlign: 'center', padding: '20px' }}>
                                Not shared with anyone yet
                            </p>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {accessList.map((access) => (
                                    <div key={access.id} style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        padding: '12px',
                                        background: '#f8fafc',
                                        borderRadius: '8px'
                                    }}>
                                        <div>
                                            <div style={{ fontWeight: 600 }}>
                                                {access.shared_with_name || access.shared_with_email}
                                            </div>
                                            <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                                                {access.access_role} • {new Date(access.granted_at).toLocaleDateString()}
                                            </div>
                                        </div>
                                        <button
                                            className="btn btn-danger btn-sm"
                                            onClick={() => handleRevoke(access.id)}
                                        >
                                            Revoke
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ShareReportModal;
