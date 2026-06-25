import api from './api';

export const getSchedules = () => api.get('/trainer/schedules').then(res => res.data);
export const getSchedule = (id) => api.get(`/trainer/schedules/${id}`).then(res => res.data);
export const createSchedule = (data) => api.post('/trainer/schedules', data).then(res => res.data);
export const updateSchedule = (id, data) => api.put(`/trainer/schedules/${id}`, data).then(res => res.data);
export const deleteSchedule = (id) => api.delete(`/trainer/schedules/${id}`).then(res => res.data);