import api from './api.js';

export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  employeeLogin: (data) =>
    api.post('/auth/employee-login', {
      organizationEmail: data.organizationEmail,
      email: data.email,
      ...(data.password ? { password: data.password } : {}),
    }),
  setEmployeePassword: (setupToken, password) =>
    api.post('/auth/set-employee-password', { setupToken, password }),
};
