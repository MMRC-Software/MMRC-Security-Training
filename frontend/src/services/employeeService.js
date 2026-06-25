import api from './api';

export const getEmployees = () => api.get('/employees').then(res => res.data);
export const getEmployee = (id) => api.get(`/employees/${id}`).then(res => res.data);
export const getEmployeesByDepartment = (deptId) => api.get(`/department/${deptId}/employees`).then(res => res.data);
export const createEmployee = (deptId, data) => api.post(`/department/${deptId}/employees`, data).then(res => res.data);
export const updateEmployee = (id, data) => api.put(`/department/employees/${id}`, data).then(res => res.data);
export const deleteEmployee = (id) => api.delete(`/employees/${id}`).then(res => res.data);