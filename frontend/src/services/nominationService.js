// nominationService.js
import api from './api';

export const nominateEmployees = (data) => api.post('/nominator/nominate', data).then(res => res.data);
export const getMyNominations = () => api.get('/nominator/my-nominations').then(res => res.data);
export const getNominationStatus = (id) => api.get(`/nominator/my-nominations/${id}`).then(res => res.data);

// New bulk upload function
export const bulkNominate = (scheduleId, file) => {
    const formData = new FormData();
    formData.append('scheduleId', scheduleId);
    formData.append('file', file);
    return api.post('/nominator/bulk-nominate', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    }).then(res => res.data);
};