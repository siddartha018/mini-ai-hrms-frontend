import api from './api.js';

export const employeeService = {
  list: (params) => api.get('/employees', { params }),
  get: (id) => api.get(`/employees/${id}`),
  create: (data) => api.post('/employees', data),
  update: (id, data) => api.patch(`/employees/${id}`, data),
  delete: (id) => api.delete(`/employees/${id}`),
  updateWallet: (id, walletAddress) =>
    api.patch(`/employees/${id}/wallet`, { walletAddress }),
};
