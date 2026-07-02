import api from './api';

// Internal Trainer
export const requestRenewal = (data) => api.post('/internal-trainer/renewal-request', data).then(res => res.data);
export const getMyRenewalRequests = () => api.get('/internal-trainer/my-requests').then(res => res.data);
export const getEmployeesWithCOACards = () => api.get('/internal-trainer/employees-with-cards').then(res => res.data);

// Department Head
export const getPendingRenewalsForHead = () => api.get('/internal-trainer/pending-head').then(res => res.data);
export const approveRenewal = (id, data) => api.put(`/internal-trainer/approve/${id}`, data).then(res => res.data);

// Security
export const getApprovedRenewals = () => api.get('/internal-trainer/approved').then(res => res.data);
export const issueRenewedCard = (id) => api.put(`/internal-trainer/issue-renewed-card/${id}`).then(res => res.data);