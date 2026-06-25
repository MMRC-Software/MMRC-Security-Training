import api from './api';

export const downloadAttendanceExcel = () =>
    api.get('/reports/attendance-excel', { responseType: 'blob' }).then(res => res.data);

export const downloadCardsZip = () =>
    api.get('/reports/cards-zip', { responseType: 'blob' }).then(res => res.data);