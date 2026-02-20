import api from './api.js';

export const meService = {
  getProfile: () => api.get('/me/profile'),
  getTasks: (params) => api.get('/me/tasks', { params }),
  updateTaskStatus: (taskId, status) => api.patch(`/me/tasks/${taskId}`, { status }),
  updateWallet: (walletAddress) => api.patch('/me/wallet', { walletAddress }),
};
