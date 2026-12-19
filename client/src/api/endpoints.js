import api from "./axios.js";

// Auth
export const login = (data) => api.post("/auth/login", data);
export const logout = () => api.post("/auth/logout");
export const getMe = () => api.get("/auth/me");
export const changePassword = (data) => api.patch("/auth/password", data);

// Users (admin)
export const getUsers = () => api.get("/users");
export const createUser = (data) => api.post("/users", data);
export const updateUser = (id, data) => api.patch(`/users/${id}`, data);
export const deactivateUser = (id) => api.patch(`/users/${id}/deactivate`);

// Tools
export const getTools = () => api.get("/tools");
export const createTool = (data) => api.post("/tools", data);
export const updateTool = (id, data) => api.put(`/tools/${id}`, data);

// Access requests
export const createRequest = (data) => api.post("/requests", data);
export const getMyRequests = () => api.get("/requests/mine");
export const getPendingApprovals = () => api.get("/requests/pending-approval");
export const approveRequest = (id) => api.patch(`/requests/${id}/approve`);
export const rejectRequest = (id, data) => api.patch(`/requests/${id}/reject`, data);
export const grantRequest = (id) => api.patch(`/requests/${id}/grant`);
export const revokeRequest = (id) => api.patch(`/requests/${id}/revoke`);
export const renewRequest = (id, data) => api.patch(`/requests/${id}/renew`, data);

// Granted / Expiring / Overdue
export const getGrantedAccess = (filter = "all") => api.get(`/access/granted?filter=${filter}`);
export const getExpiring = (days = 7) => api.get(`/access/expiring?days=${days}`);
export const getOverdue = () => api.get("/access/overdue");

// Dashboard
export const getDashboardSummary = () => api.get("/dashboard/summary");

// Offboarding (admin + owner revoke)
export const startOffboarding = (data) => api.post("/offboardings", data);
export const getOffboardings = () => api.get("/offboardings");
export const getOffboardingById = (id) => api.get(`/offboardings/${id}`);
export const revokeOffboardingItem = (id, accessId) =>
  api.patch(`/offboardings/${id}/items/${accessId}/revoke`);
export const closeOffboarding = (id, data) => api.post(`/offboardings/${id}/close`, data);

// Audit logs (admin sees all, owner sees owned tools)
export const getAuditLogs = (params) => api.get("/audit-logs", { params });
export const getAuditFilterOptions = () => api.get("/audit-logs/filters");
