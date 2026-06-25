import api from './api';

export const nominateEmployees = (data) => api.post('/nominator/nominate', data).then(res => res.data);
export const getMyNominations = () => api.get('/nominator/my-nominations').then(res => res.data);
export const getNominationStatus = (id) => api.get(`/nominator/my-nominations/${id}`).then(res => res.data);