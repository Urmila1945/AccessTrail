import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import AccessRequest from "../models/AccessRequest.js";
import Tool from "../models/Tool.js";
import * as svc from "../services/accessService.js";

export const createRequest = asyncHandler(async (req, res) => {
  const request = await svc.createRequest(req.user._id, req.body);
  res.status(201).json({ success: true, data: request, message: "Request submitted" });
});

export const getMyRequests = asyncHandler(async (req, res) => {
  const requests = await AccessRequest.find({ requester: req.user._id })
    .populate("tool", "name category")
    .sort({ createdAt: -1 });
  res.json({ success: true, data: requests });
});

export const getPendingApprovals = asyncHandler(async (req, res) => {
  // Find all tools owned by this user, then find requested/approved requests for those tools
  const tools = await Tool.find({ ownerUser: req.user._id, isActive: true }).select("_id");
  const toolIds = tools.map((t) => t._id);
  const requests = await AccessRequest.find({
    tool: { $in: toolIds },
    status: { $in: ["requested", "approved"] },
  })
    .populate("requester", "name email department")
    .populate("tool", "name category")
    .sort({ createdAt: -1 });
  res.json({ success: true, data: requests });
});

export const getRequestById = asyncHandler(async (req, res) => {
  const request = await AccessRequest.findById(req.params.id)
    .populate("requester", "name email department")
    .populate("tool", "name category ownerUser")
    .populate("approver", "name email");
  if (!request) throw new ApiError(404, "Request not found");
  res.json({ success: true, data: request });
});

export const approveRequest = asyncHandler(async (req, res) => {
  const request = await svc.approveRequest(req.params.id, req.user._id);
  res.json({ success: true, data: request, message: "Request approved" });
});

export const rejectRequest = asyncHandler(async (req, res) => {
  const { rejectionReason } = req.body;
  if (!rejectionReason) throw new ApiError(400, "Rejection reason is required");
  const request = await svc.rejectRequest(req.params.id, req.user._id, rejectionReason);
  res.json({ success: true, data: request, message: "Request rejected" });
});

export const grantRequest = asyncHandler(async (req, res) => {
  const request = await svc.grantRequest(req.params.id, req.user._id);
  res.json({ success: true, data: request, message: "Access granted" });
});

export const revokeRequest = asyncHandler(async (req, res) => {
  const request = await svc.revokeRequest(req.params.id, req.user._id, req.user.role);
  res.json({ success: true, data: request, message: "Access revoked" });
});

export const renewRequest = asyncHandler(async (req, res) => {
  const { newEndDate } = req.body;
  if (!newEndDate) throw new ApiError(400, "newEndDate is required");
  const request = await svc.renewRequest(req.params.id, req.user._id, newEndDate);
  res.json({ success: true, data: request, message: "Access renewed" });
});
