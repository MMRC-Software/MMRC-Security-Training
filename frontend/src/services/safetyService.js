import api from './api';

export const getAllNominations = () => api.get('/safety/nominations').then(res => res.data);
// Updated to accept payloads containing array sets
export const markAttendance = (nomId, data) => api.put(`/safety/attendance/${nomId || 'bulk'}`, data).then(res => res.data);
export const enterPICMarks = (nomId, data) => api.put(`/safety/marks/${nomId || 'batch'}`, data).then(res => res.data);
export const uploadEmployeePhoto = (empId, formData) =>
    api.post(`/safety/employees/${empId}/photo`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    }).then(res => res.data);