import React, { useState } from 'react';
import { vitalsAPI } from '../../services/api';
import { toast } from 'react-toastify';

const AddVital = () => {
    const [formData, setFormData] = useState({
        vitalType: '',
        value: '',
        unit: '',
        recordedDate: new Date().toISOString().split('T')[0],
        notes: ''
    });
    const [loading, setLoading] = useState(false);

    const vitalTypes = [
        { type: 'Blood Pressure', unit: 'mmHg', placeholder: '120/80' },
        { type: 'Blood Sugar', unit: 'mg/dL', placeholder: '95' },
        { type: 'Heart Rate', unit: 'bpm', placeholder: '72' },
        { type: 'Temperature', unit: '°F', placeholder: '98.6' },
        { type: 'Weight', unit: 'kg', placeholder: '70' },
        { type: 'Height', unit: 'cm', placeholder: '170' },
        { type: 'Oxygen Saturation', unit: '%', placeholder: '98' },
        { type: 'Cholesterol', unit: 'mg/dL', placeholder: '180' }
    ];

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === 'vitalType') {
            const selected = vitalTypes.find(v => v.type === value);
            setFormData({
                ...formData,
                vitalType: value,
                unit: selected?.unit || ''
            });
        } else {
            setFormData({
                ...formData,
                [name]: value
            });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            await vitalsAPI.add(formData);
            toast.success('Vital added successfully!');

            // Reset form
            setFormData({
                vitalType: '',
                value: '',
                unit: '',
                recordedDate: new Date().toISOString().split('T')[0],
                notes: ''
            });
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to add vital');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <div className="content-header">
                <h1>Add Vital Reading</h1>
                <p>Record your health vitals for tracking</p>
            </div>

            <div className="card">
                <div className="card-header">
                    <h3>Vital Information</h3>
                </div>
                <div className="card-body">
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label htmlFor="vitalType">Vital Type *</label>
                            <select
                                id="vitalType"
                                name="vitalType"
                                className="form-select"
                                value={formData.vitalType}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select vital type</option>
                                {vitalTypes.map(vital => (
                                    <option key={vital.type} value={vital.type}>{vital.type}</option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="value">Value *</label>
                            <input
                                type="text"
                                id="value"
                                name="value"
                                className="form-input"
                                placeholder={vitalTypes.find(v => v.type === formData.vitalType)?.placeholder || 'Enter value'}
                                value={formData.value}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="unit">Unit *</label>
                            <input
                                type="text"
                                id="unit"
                                name="unit"
                                className="form-input"
                                value={formData.unit}
                                onChange={handleChange}
                                required
                                readOnly
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="recordedDate">Recorded Date *</label>
                            <input
                                type="date"
                                id="recordedDate"
                                name="recordedDate"
                                className="form-input"
                                value={formData.recordedDate}
                                onChange={handleChange}
                                required
                            />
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

                        <button
                            type="submit"
                            className="btn btn-primary btn-full"
                            disabled={loading}
                        >
                            {loading ? 'Adding...' : '➕ Add Vital'}
                        </button>
                    </form>
                </div>
            </div>
        </>
    );
};

export default AddVital;
