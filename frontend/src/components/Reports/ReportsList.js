import React, { useState, useEffect } from 'react';
import { reportsAPI, sharingAPI } from '../../services/api';
import { toast } from 'react-toastify';
import ShareReportModal from '../Sharing/ShareReportModal';

const ReportsList = () => {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        startDate: '',
        endDate: '',
        reportType: '',
        vitalType: ''
    });
    const [selectedReport, setSelectedReport] = useState(null);
    const [showShareModal, setShowShareModal] = useState(false);

    useEffect(() => {
        fetchReports();
    }, []);

    const fetchReports = async () => {
        try {
            const response = await reportsAPI.getAll(filters);
            setReports(response.data.reports);
        } catch (error) {
            toast.error('Failed to fetch reports');
        } finally {
            setLoading(false);
        }
    };

    const handleFilter = () => {
        setLoading(true);
        fetchReports();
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

    const handleDelete = async (reportId) => {
        if (!window.confirm('Are you sure you want to delete this report?')) {
            return;
        }

        try {
            await reportsAPI.delete(reportId);
            toast.success('Report deleted successfully');
            fetchReports();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Delete failed');
        }
    };

    const handleShare = (report) => {
        setSelectedReport(report);
        setShowShareModal(true);
    };

    if (loading) {
        return <div className="spinner"></div>;
    }

    return (
        <>
            <div className="content-header">
                <h1>My Medical Reports</h1>
                <p>View, filter, and manage your health records</p>
            </div>

            <div className="filter-bar">
                <div className="form-group">
                    <label>Start Date</label>
                    <input
                        type="date"
                        className="form-input"
                        value={filters.startDate}
                        onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                    />
                </div>
                <div className="form-group">
                    <label>End Date</label>
                    <input
                        type="date"
                        className="form-input"
                        value={filters.endDate}
                        onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                    />
                </div>
                <div className="form-group">
                    <label>Report Type</label>
                    <input
                        type="text"
                        className="form-input"
                        placeholder="e.g., Blood Test"
                        value={filters.reportType}
                        onChange={(e) => setFilters({ ...filters, reportType: e.target.value })}
                    />
                </div>
                <div className="form-group">
                    <label>Vital Type</label>
                    <input
                        type="text"
                        className="form-input"
                        placeholder="e.g., BP, Sugar"
                        value={filters.vitalType}
                        onChange={(e) => setFilters({ ...filters, vitalType: e.target.value })}
                    />
                </div>
                <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end' }}>
                    <button className="btn btn-primary" onClick={handleFilter}>
                        🔍 Filter
                    </button>
                </div>
            </div>

            <div className="card">
                <div className="card-header">
                    <h3>Reports ({reports.length})</h3>
                </div>
                <div className="card-body">
                    {reports.length === 0 ? (
                        <p style={{ textAlign: 'center', color: '#64748b', padding: '40px' }}>
                            No reports found. Upload your first report to get started!
                        </p>
                    ) : (
                        <div className="report-list">
                            {reports.map((report) => (
                                <div key={report.id} className="report-item">
                                    <div className="report-info">
                                        <h4>{report.title}</h4>
                                        <div className="report-meta">
                                            <span className="badge badge-primary">{report.report_type}</span>
                                            <span>📅 {new Date(report.report_date).toLocaleDateString()}</span>
                                            <span>📎 {report.file_name}</span>
                                            {report.access_role && (
                                                <span className="badge badge-success">{report.access_role}</span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="report-actions">
                                        <button
                                            className="btn btn-primary btn-sm"
                                            onClick={() => handleDownload(report.id, report.file_name)}
                                        >
                                            📥 Download
                                        </button>
                                        {report.access_role === 'owner' && (
                                            <>
                                                <button
                                                    className="btn btn-secondary btn-sm"
                                                    onClick={() => handleShare(report)}
                                                >
                                                    👥 Share
                                                </button>
                                                <button
                                                    className="btn btn-danger btn-sm"
                                                    onClick={() => handleDelete(report.id)}
                                                >
                                                    🗑️ Delete
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {showShareModal && (
                <ShareReportModal
                    report={selectedReport}
                    onClose={() => {
                        setShowShareModal(false);
                        setSelectedReport(null);
                    }}
                />
            )}
        </>
    );
};

export default ReportsList;
