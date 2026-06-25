import api from './api';

export const getAllNominations = () => api.get('/safety/nominations').then(res => res.data);
export const markAttendance = (nomId, data) => api.put(`/safety/attendance/${nomId}`, data).then(res => res.data);
export const uploadEmployeePhoto = (empId, formData) =>
    api.post(`/safety/employees/${empId}/photo`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    }).then(res => res.data);