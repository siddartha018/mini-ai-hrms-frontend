import api from './api.js';

export const taskService = {
  list: (params) => api.get('/tasks', { params }),
  get: (id) => api.get(`/tasks/${id}`),
  listByEmployee: (employeeId, params) =>
    api.get(`/tasks/employee/${employeeId}`, { params }),
  create: (data) => api.post('/tasks', data),
  update: (id, data) => api.patch(`/tasks/${id}`, data),
};
