import api from './api';

export const getDepartments = () => api.get('/department').then(res => res.data);
export const createDepartment = (data) => api.post('/department', data).then(res => res.data);
export const updateDepartment = (id, data) => api.put(`/department/${id}`, data).then(res => res.data);
export const deleteDepartment = (id) => api.delete(`/department/${id}`).then(res => res.data);
export const createNominator = (data) => api.post('/department/nominators', data).then(res => res.data);
export const getNominators = () => api.get('/department/nominators').then(res => res.data);
export const approveNominations = (data) => api.put('/department/approve-nominations', data).then(res => res.data);
export const getDepartmentNominations = () => api.get('/department/nominations').then(res => res.data);
export const sendToSecurity = (data) => api.put('/department/send-to-security', data).then(res => res.data);

export const createInternalTrainer = (data) => api.post('/department/internal-trainers', data).then(res => res.data);
export const getInternalTrainers = () => api.get('/department/internal-trainers').then(res => res.data);