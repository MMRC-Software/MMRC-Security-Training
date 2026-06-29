import api from './api';

// Internal Trainer requests renewal
export const requestRenewal = (data) => api.post('/internal-trainer/renewal-request', data).then(res => res.data);

// Get my renewal requests
export const getMyRenewalRequests = () => api.get('/internal-trainer/my-requests').then(res => res.data);

// Safety: get pending renewals
export const getPendingRenewals = () => api.get('/internal-trainer/pending-renewals').then(res => res.data);

// Safety: verify renewal
export const verifyRenewal = (id, data) => api.put(`/internal-trainer/verify-renewal/${id}`, data).then(res => res.data);

// Security: issue renewed card
export const issueRenewedCard = (id) => api.put(`/internal-trainer/issue-renewed-card/${id}`).then(res => res.data);