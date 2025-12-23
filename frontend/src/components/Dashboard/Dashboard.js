import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import UploadReport from '../Reports/UploadReport';
import ReportsList from '../Reports/ReportsList';
import VitalsChart from '../Vitals/VitalsChart';
import AddVital from '../Vitals/AddVital';
import SharedReports from '../Sharing/SharedReports';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const [activeTab, setActiveTab] = useState('overview');

    const renderContent = () => {
        switch (activeTab) {
            case 'overview':
                return <Overview />;
            case 'upload':
                return <UploadReport />;
            case 'reports':
                return <ReportsList />;
            case 'vitals':
                return <VitalsChart />;
            case 'add-vital':
                return <AddVital />;
            case 'shared':
                return <SharedReports />;
            default:
                return <Overview />;
        }
    };

    return (
        <div className="dashboard">
            <div className="sidebar">
                <div className="sidebar-header">
                    <h2>🏥 Health Wallet</h2>
                </div>

                <nav className="sidebar-nav">
                    <div
                        className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`}
                        onClick={() => setActiveTab('overview')}
                    >
                        📊 Overview
                    </div>
                    <div
                        className={`nav-item ${activeTab === 'upload' ? 'active' : ''}`}
                        onClick={() => setActiveTab('upload')}
                    >
                        📤 Upload Report
                    </div>
                    <div
                        className={`nav-item ${activeTab === 'reports' ? 'active' : ''}`}
                        onClick={() => setActiveTab('reports')}
                    >
                        📋 My Reports
                    </div>
                    <div
                        className={`nav-item ${activeTab === 'vitals' ? 'active' : ''}`}
                        onClick={() => setActiveTab('vitals')}
                    >
                        💓 Vitals Trends
                    </div>
                    <div
                        className={`nav-item ${activeTab === 'add-vital' ? 'active' : ''}`}
                        onClick={() => setActiveTab('add-vital')}
                    >
                        ➕ Add Vital
                    </div>
                    <div
                        className={`nav-item ${activeTab === 'shared' ? 'active' : ''}`}
                        onClick={() => setActiveTab('shared')}
                    >
                        👥 Shared With Me
                    </div>
                </nav>

                <div className="sidebar-footer">
                    <div className="user-info">
                        <div className="user-avatar">
                            {user?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="user-details">
                            <h4>{user?.name}</h4>
                            <p>{user?.email}</p>
                        </div>
                    </div>
                    <button className="btn btn-danger btn-full btn-sm" onClick={logout}>
                        Logout
                    </button>
                </div>
            </div>

            <div className="main-content">
                {renderContent()}
            </div>
        </div>
    );
};

const Overview = () => {
    const [stats, setStats] = useState({
        totalReports: 0,
        recentVitals: 0,
        sharedReports: 0
    });

    return (
        <>
            <div className="content-header">
                <h1>Dashboard Overview</h1>
                <p>Welcome to your Digital Health Wallet</p>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <h4>Total Reports</h4>
                    <div className="stat-value">{stats.totalReports}</div>
                    <p>Medical reports uploaded</p>
                </div>
                <div className="stat-card" style={{ background: 'linear-gradient(135deg, #ec4899, #db2777)' }}>
                    <h4>Recent Vitals</h4>
                    <div className="stat-value">{stats.recentVitals}</div>
                    <p>Vitals recorded this month</p>
                </div>
                <div className="stat-card" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                    <h4>Shared Reports</h4>
                    <div className="stat-value">{stats.sharedReports}</div>
                    <p>Reports shared with you</p>
                </div>
            </div>

            <div className="card">
                <div className="card-header">
                    <h3>Quick Actions</h3>
                </div>
                <div className="card-body">
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
                        <button className="btn btn-primary">📤 Upload Report</button>
                        <button className="btn btn-secondary">➕ Add Vital</button>
                        <button className="btn btn-primary">📊 View Trends</button>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Dashboard;
