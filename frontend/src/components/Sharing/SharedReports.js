import React, { useState, useEffect } from 'react';
import { sharingAPI, reportsAPI } from '../../services/api';
import { toast } from 'react-toastify';

const SharedReports = () => {
    const [sharedReports, setSharedReports] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSharedReports();
    }, []);

    const fetchSharedReports = async () => {
        try {
            const response = await sharingAPI.getSharedWithMe();
            setSharedReports(response.data.sharedReports);
        } catch (error) {
            toast.error('Failed to fetch shared reports');
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = async (reportId, fileName) => {
        try {
            const response = await reportsAPI.download(reportId);
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', fileName);
            document.body.appendChild(link);
            link.click();
            link.remove();
            toast.success('Download started');
        } catch (error) {
            toast.error('Download failed');
        }
    };

    if (loading) {
        return <div className="spinner"></div>;
    }

    return (
        <>
            <div className="content-header">
                <h1>Shared With Me</h1>
                <p>Reports that others have shared with you</p>
            </div>

            <div className="card">
                <div className="card-header">
                    <h3>Shared Reports ({sharedReports.length})</h3>
                </div>
                <div className="card-body">
                    {sharedReports.length === 0 ? (
                        <p style={{ textAlign: 'center', color: '#64748b', padding: '40px' }}>
                            No reports have been shared with you yet.
                        </p>
                    ) : (
                        <div className="report-list">
                            {sharedReports.map((report) => (
                                <div key={report.id} className="report-item">
                                    <div className="report-info">
                                        <h4>{report.title}</h4>
                                        <div className="report-meta">
                                            <span className="badge badge-primary">{report.report_type}</span>
                                            <span>📅 {new Date(report.report_date).toLocaleDateString()}</span>
                                            <span>👤 Shared by: {report.owner_name}</span>
                                            <span className="badge badge-success">{report.access_role}</span>
                                        </div>
                                        {report.notes && (
                                            <p style={{ marginTop: '8px', fontSize: '0.9rem', color: '#64748b' }}>
                                                {report.notes}
                                            </p>
                                        )}
                                    </div>
                                    <div className="report-actions">
                                        <button
                                            className="btn btn-primary btn-sm"
                                            onClick={() => handleDownload(report.id, report.file_name)}
                                        >
                                            📥 Download
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default SharedReports;
