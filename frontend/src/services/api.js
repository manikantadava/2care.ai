import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Add token to requests
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Auth API
export const authAPI = {
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
    getMe: () => api.get('/auth/me')
};

// Reports API
export const reportsAPI = {
    upload: (formData) => {
        return api.post('/reports/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    },
    getAll: (params) => api.get('/reports', { params }),
    getOne: (id) => api.get(`/reports/${id}`),
    download: (id) => {
        return api.get(`/reports/${id}/download`, { responseType: 'blob' });
    },
    delete: (id) => api.delete(`/reports/${id}`)
};

// Vitals API
export const vitalsAPI = {
    add: (data) => api.post('/vitals', data),
    getAll: (params) => api.get('/vitals', { params }),
    getTrends: (params) => api.get('/vitals/trends', { params }),
    getTypes: () => api.get('/vitals/types')
};

// Sharing API
export const sharingAPI = {
    grant: (data) => api.post('/sharing/grant', data),
    getSharedWithMe: () => api.get('/sharing/shared-with-me'),
    getAccessList: (reportId) => api.get(`/sharing/report/${reportId}`),
    revoke: (accessId) => api.delete(`/sharing/${accessId}`)
};

export default api;
