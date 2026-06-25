import api from './api';

export const getPendingCards = () => api.get('/security/pending').then(res => res.data);
export const requestCorrection = (nomId, data) => api.put(`/security/correction/${nomId}`, data).then(res => res.data);
export const issueCard = (nomId, data) => api.post(`/security/issue/${nomId}`, data).then(res => res.data);