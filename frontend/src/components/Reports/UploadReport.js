import React, { useState } from 'react';
import { reportsAPI } from '../../services/api';
import { toast } from 'react-toastify';

const UploadReport = () => {
    const [formData, setFormData] = useState({
        title: '',
        reportType: '',
        reportDate: '',
        notes: '',
        vitals: ''
    });
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);

    const reportTypes = [
        'Blood Test',
        'X-Ray',
        'MRI Scan',
        'CT Scan',
        'Ultrasound',
        'ECG',
        'Prescription',
        'Vaccination Record',
        'Other'
    ];

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
            if (!allowedTypes.includes(selectedFile.type)) {
                toast.error('Only PDF and image files are allowed');
                return;
            }
            if (selectedFile.size > 10 * 1024 * 1024) {
                toast.error('File size must be less than 10MB');
                return;
            }
            setFile(selectedFile);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!file) {
            toast.error('Please select a file to upload');
            return;
        }

        setLoading(true);

        const uploadData = new FormData();
        uploadData.append('file', file);
        uploadData.append('title', formData.title);
        uploadData.append('reportType', formData.reportType);
        uploadData.append('reportDate', formData.reportDate);
        uploadData.append('notes', formData.notes);
        uploadData.append('vitals', formData.vitals);

        try {
            await reportsAPI.upload(uploadData);
            toast.success('Report uploaded successfully!');

            // Reset form
            setFormData({
                title: '',
                reportType: '',
                reportDate: '',
                notes: '',
                vitals: ''
            });
            setFile(null);
        } catch (error) {
            toast.error(error.response?.data?.error || 'Upload failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <div className="content-header">
                <h1>Upload Medical Report</h1>
                <p>Upload your medical reports and test results</p>
            </div>

            <div className="card">
                <div className="card-header">
                    <h3>Report Details</h3>
                </div>
                <div className="card-body">
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label htmlFor="title">Report Title *</label>
                            <input
                                type="text"
                                id="title"
                                name="title"
                                className="form-input"
                                placeholder="e.g., Annual Blood Test Results"
                                value={formData.title}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="reportType">Report Type *</label>
                            <select
                                id="reportType"
                                name="reportType"
                                className="form-select"
                                value={formData.reportType}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select report type</option>
                                {reportTypes.map(type => (
                                    <option key={type} value={type}>{type}</option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="reportDate">Report Date *</label>
                            <input
                                type="date"
                                id="reportDate"
                                name="reportDate"
                                className="form-input"
                                value={formData.reportDate}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="vitals">Associated Vitals (JSON format)</label>
                            <input
                                type="text"
                                id="vitals"
                                name="vitals"
                                className="form-input"
                                placeholder='e.g., {"BP": "120/80", "Sugar": "95"}'
                                value={formData.vitals}
                                onChange={handleChange}
                            />
                            <small style={{ color: '#64748b', fontSize: '0.85rem' }}>
                                Optional: Enter vitals in JSON format
                            </small>
                        </div>

                        <div className="form-group">
                            <label htmlFor="notes">Notes</label>
                            <textarea
                                id="notes"
                                name="notes"
                                className="form-input"
                                placeholder="Add any additional notes..."
                                value={formData.notes}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Upload File (PDF or Image) *</label>
                            <div className="file-upload" onClick={() => document.getElementById('fileInput').click()}>
                                <input
                                    type="file"
                                    id="fileInput"
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    onChange={handleFileChange}
                                />
                                <div className="file-upload-icon">📁</div>
                                <p style={{ color: '#6366f1', fontWeight: 600, marginBottom: '5px' }}>
                                    {file ? file.name : 'Click to select file'}
                                </p>
                                <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
                                    PDF, JPG, PNG (Max 10MB)
                                </p>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary btn-full"
                            disabled={loading}
                        >
                            {loading ? 'Uploading...' : '📤 Upload Report'}
                        </button>
                    </form>
                </div>
            </div>
        </>
    );
};

export default UploadReport;
