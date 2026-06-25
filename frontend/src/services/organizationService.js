import api from './api';

export const getOrganizations = () => api.get('/organizations').then(res => res.data);
export const getOrganization = (id) => api.get(`/organizations/${id}`).then(res => res.data);
export const createOrganization = (data) => api.post('/organizations', data).then(res => res.data);
export const updateOrganization = (id, data) => api.put(`/organizations/${id}`, data).then(res => res.data);
export const deleteOrganization = (id) => api.delete(`/organizations/${id}`).then(res => res.data);