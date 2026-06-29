import api from './api';

export const requestRenewal = (data) => api.post('/internal-trainer/renewal-request', data).then(res => res.data);
export const getPendingRenewals = () => api.get('/internal-trainer/pending-renewals').then(res => res.data);
export const verifyRenewal = (id, data) => api.put(`/internal-trainer/verify-renewal/${id}`, data).then(res => res.data);
export const issueRenewedCard = (id) => api.put(`/internal-trainer/issue-renewed-card/${id}`).then(res => res.data);