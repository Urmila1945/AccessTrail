import asyncHandler  from "../utils/asyncHandler.js";
import ApiError       from "../utils/ApiError.js";
import AccessRequest  from "../models/AccessRequest.js";
import validate       from "../middleware/validate.js";
import {
  createRequestSchema,
  rejectSchema,
  renewSchema,
} from "../validation/schemas.js";
import * as svc from "../services/accessService.js";

// POST /api/requests
export const createRequest = asyncHandler(async (req, res) => {
  const request = await svc.createRequest(req.user, req.body);
  res.status(201).json({ success: true, data: request });
});

// GET /api/requests/mine
export const getMyRequests = asyncHandler(async (req, res) => {
  const requests = await AccessRequest.find({ user: req.user._id })
    .populate({ path: "tool", select: "name owner", populate: { path: "owner", select: "name" } })
    .sort({ createdAt: -1 });
  res.json({ success: true, data: requests });
});

// GET /api/requests/pending-approval  (owner sees their tools; admin sees all)
export const getPendingApprovals = asyncHandler(async (req, res) => {
  let filter = { status: { $in: ["requested", "approved"] } };

  if (req.user.role === "owner") {
    // Only requests for tools this owner owns
    const Tool = (await import("../models/Tool.js")).default;
    const tools = await Tool.find({ owner: req.user._id, isActive: true }).select("_id");
    filter.tool = { $in: tools.map((t) => t._id) };
  }

  const requests = await AccessRequest.find(filter)
    .populate("user", "name email department status")
    .populate({ path: "tool", populate: { path: "owner", select: "name" } })
    .sort({ createdAt: -1 });

  res.json({ success: true, data: requests });
});

// GET /api/requests/:id
export const getRequestById = asyncHandler(async (req, res) => {
  const request = await AccessRequest.findById(req.params.id)
    .populate("user",      "name email department")
    .populate({ path: "tool", populate: { path: "owner", select: "name email" } })
    .populate("decidedBy", "name");
  if (!request) throw new ApiError(404, "Request not found");
  res.json({ success: true, data: request });
});

// PATCH /api/requests/:id/approve
export const approveRequest = asyncHandler(async (req, res) => {
  const request = await svc.approveRequest(req.params.id, req.user);
  res.json({ success: true, data: request });
});

// PATCH /api/requests/:id/reject
export const rejectRequest = asyncHandler(async (req, res) => {
  const { rejectionReason } = req.body;
  const request = await svc.rejectRequest(req.params.id, req.user, rejectionReason);
  res.json({ success: true, data: request });
});

// PATCH /api/requests/:id/grant
export const grantRequest = asyncHandler(async (req, res) => {
  const request = await svc.grantRequest(req.params.id, req.user);
  res.json({ success: true, data: request });
});

// PATCH /api/requests/:id/revoke
export const revokeRequest = asyncHandler(async (req, res) => {
  const request = await svc.revokeRequest(req.params.id, req.user);
  res.json({ success: true, data: request });
});

// PATCH /api/requests/:id/renew
export const renewRequest = asyncHandler(async (req, res) => {
  const { newEndDate } = req.body;
  const request = await svc.renewRequest(req.params.id, req.user, newEndDate);
  res.json({ success: true, data: request });
});
