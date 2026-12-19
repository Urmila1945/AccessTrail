import api from "./axios.js";

export const login = (data) => api.post("/auth/login", data);
export const logout = () => api.post("/auth/logout");
export const getMe = () => api.get("/auth/me");

export const getUsers = () => api.get("/users");
export const createUser = (data) => api.post("/users", data);
export const deactivateUser = (id) => api.patch(`/users/${id}/deactivate`);

export const getTools = () => api.get("/tools");
export const createTool = (data) => api.post("/tools", data);
export const updateTool = (id, data) => api.put(`/tools/${id}`, data);

export const createRequest = (data) => api.post("/requests", data);
export const getMyRequests = () => api.get("/requests/mine");
export const getPendingApprovals = () => api.get("/requests/pending-approval");
export const approveRequest = (id) => api.patch(`/requests/${id}/approve`);
export const rejectRequest = (id, data) => api.patch(`/requests/${id}/reject`, data);
export const grantRequest = (id) => api.patch(`/requests/${id}/grant`);
export const revokeRequest = (id) => api.patch(`/requests/${id}/revoke`);
export const renewRequest = (id, data) => api.patch(`/requests/${id}/renew`, data);

export const getExpiring = (days = 7) => api.get(`/access/expiring?days=${days}`);
export const getOverdue = () => api.get("/access/overdue");

export const getDashboardSummary = () => api.get("/dashboard/summary");

export const startOffboarding = (data) => api.post("/offboardings", data);
export const getOffboardings = () => api.get("/offboardings");
export const getOffboardingById = (id) => api.get(`/offboardings/${id}`);
export const revokeOffboardingItem = (id, accessId) =>
  api.patch(`/offboardings/${id}/items/${accessId}/revoke`);
export const completeOffboarding = (id, data) => api.post(`/offboardings/${id}/complete`, data);

export const getAuditLogs = (params) => api.get("/audit-logs", { params });
