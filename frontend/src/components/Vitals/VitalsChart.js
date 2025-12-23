import React, { useState, useEffect } from 'react';
import { vitalsAPI } from '../../services/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { toast } from 'react-toastify';

const VitalsChart = () => {
    const [vitalTypes, setVitalTypes] = useState([]);
    const [selectedVital, setSelectedVital] = useState('');
    const [trends, setTrends] = useState([]);
    const [loading, setLoading] = useState(false);
    const [dateRange, setDateRange] = useState({
        startDate: '',
        endDate: ''
    });

    useEffect(() => {
        fetchVitalTypes();
    }, []);

    const fetchVitalTypes = async () => {
        try {
            const response = await vitalsAPI.getTypes();
            setVitalTypes(response.data.types);
            if (response.data.types.length > 0) {
                setSelectedVital(response.data.types[0]);
                fetchTrends(response.data.types[0]);
            }
        } catch (error) {
            toast.error('Failed to fetch vital types');
        }
    };

    const fetchTrends = async (vitalType = selectedVital) => {
        if (!vitalType) return;

        setLoading(true);
        try {
            const response = await vitalsAPI.getTrends({
                vitalType,
                ...dateRange
            });

            const formattedData = response.data.trends.map(item => ({
                date: new Date(item.recorded_date).toLocaleDateString(),
                value: parseFloat(item.value) || 0,
                unit: item.unit
            }));

            setTrends(formattedData);
        } catch (error) {
            toast.error('Failed to fetch trends');
        } finally {
            setLoading(false);
        }
    };

    const handleVitalChange = (e) => {
        const vital = e.target.value;
        setSelectedVital(vital);
        fetchTrends(vital);
    };

    const handleFilter = () => {
        fetchTrends();
    };

    return (
        <>
            <div className="content-header">
                <h1>Vitals Trends</h1>
                <p>Track your health vitals over time</p>
            </div>

            <div className="filter-bar">
                <div className="form-group">
                    <label>Vital Type</label>
                    <select
                        className="form-select"
                        value={selectedVital}
                        onChange={handleVitalChange}
                    >
                        <option value="">Select vital type</option>
                        {vitalTypes.map(type => (
                            <option key={type} value={type}>{type}</option>
                        ))}
                    </select>
                </div>
                <div className="form-group">
                    <label>Start Date</label>
                    <input
                        type="date"
                        className="form-input"
                        value={dateRange.startDate}
                        onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
                    />
                </div>
                <div className="form-group">
                    <label>End Date</label>
                    <input
                        type="date"
                        className="form-input"
                        value={dateRange.endDate}
                        onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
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
                    <h3>{selectedVital || 'Select a vital type'} Trends</h3>
                </div>
                <div className="card-body">
                    {loading ? (
                        <div className="spinner"></div>
                    ) : trends.length === 0 ? (
                        <p style={{ textAlign: 'center', color: '#64748b', padding: '60px' }}>
                            No data available for the selected vital type. Add some vitals to see trends!
                        </p>
                    ) : (
                        <ResponsiveContainer width="100%" height={400}>
                            <LineChart data={trends}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Line
                                    type="monotone"
                                    dataKey="value"
                                    stroke="#6366f1"
                                    strokeWidth={3}
                                    dot={{ fill: '#6366f1', r: 6 }}
                                    activeDot={{ r: 8 }}
                                    name={`${selectedVital} (${trends[0]?.unit || ''})`}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </div>

            {trends.length > 0 && (
                <div className="card">
                    <div className="card-header">
                        <h3>Recent Readings</h3>
                    </div>
                    <div className="card-body">
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '15px' }}>
                            {trends.slice(-5).reverse().map((trend, index) => (
                                <div key={index} style={{
                                    padding: '15px',
                                    background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                                    color: 'white',
                                    borderRadius: '12px',
                                    textAlign: 'center'
                                }}>
                                    <div style={{ fontSize: '1.8rem', fontWeight: 'bold' }}>
                                        {trend.value}
                                    </div>
                                    <div style={{ fontSize: '0.85rem', opacity: 0.9 }}>
                                        {trend.unit}
                                    </div>
                                    <div style={{ fontSize: '0.75rem', opacity: 0.8, marginTop: '5px' }}>
                                        {trend.date}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default VitalsChart;
