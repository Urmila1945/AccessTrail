import AccessRequest from "../models/AccessRequest.js";
import Tool from "../models/Tool.js";
import ApiError from "../utils/ApiError.js";
import writeAudit from "../utils/auditHelper.js";

// Allowed transitions map
const TRANSITIONS = {
  requested: ["approved", "rejected"],
  approved: ["granted"],
  granted: ["revoked"],
};

const canTransition = (from, to) => TRANSITIONS[from]?.includes(to);

const appendHistory = (doc, status, by, note) =>
  doc.statusHistory.push({ status, at: new Date(), by, note });

// ── Create ────────────────────────────────────────────────────────────────────
export const createRequest = async (requesterId, body) => {
  const { toolId, reason, startDate, endDate } = body;
  const tool = await Tool.findById(toolId);
  if (!tool || !tool.isActive) throw new ApiError(404, "Tool not found");

  const req = await AccessRequest.create({
    requester: requesterId,
    tool: toolId,
    reason,
    startDate,
    endDate,
    statusHistory: [{ status: "requested", at: new Date(), by: requesterId }],
  });

  await writeAudit(requesterId, "request_created", "AccessRequest", req._id, {
    tool: tool.name,
  });
  return req;
};

// ── Approve ───────────────────────────────────────────────────────────────────
export const approveRequest = async (requestId, approverId) => {
  const req = await AccessRequest.findById(requestId).populate("tool");
  if (!req) throw new ApiError(404, "Request not found");
  if (!canTransition(req.status, "approved"))
    throw new ApiError(409, `Cannot approve a request with status '${req.status}'`);

  // Only the tool's owner may approve
  if (req.tool.ownerUser.toString() !== approverId.toString())
    throw new ApiError(403, "Only the tool owner can approve this request");

  req.status = "approved";
  req.approver = approverId;
  appendHistory(req, "approved", approverId);
  await req.save();
  await writeAudit(approverId, "approved", "AccessRequest", req._id);
  return req;
};

// ── Reject ────────────────────────────────────────────────────────────────────
export const rejectRequest = async (requestId, approverId, rejectionReason) => {
  const req = await AccessRequest.findById(requestId).populate("tool");
  if (!req) throw new ApiError(404, "Request not found");
  if (!canTransition(req.status, "rejected"))
    throw new ApiError(409, `Cannot reject a request with status '${req.status}'`);

  if (req.tool.ownerUser.toString() !== approverId.toString())
    throw new ApiError(403, "Only the tool owner can reject this request");

  req.status = "rejected";
  req.approver = approverId;
  req.rejectionReason = rejectionReason;
  appendHistory(req, "rejected", approverId, rejectionReason);
  await req.save();
  await writeAudit(approverId, "rejected", "AccessRequest", req._id, { rejectionReason });
  return req;
};

// ── Grant ─────────────────────────────────────────────────────────────────────
export const grantRequest = async (requestId, actorId) => {
  const req = await AccessRequest.findById(requestId).populate("tool");
  if (!req) throw new ApiError(404, "Request not found");
  if (!canTransition(req.status, "granted"))
    throw new ApiError(409, `Cannot grant a request with status '${req.status}'`);

  if (req.tool.ownerUser.toString() !== actorId.toString())
    throw new ApiError(403, "Only the tool owner can grant access");

  req.status = "granted";
  req.grantedAt = new Date();
  appendHistory(req, "granted", actorId);
  await req.save();
  await writeAudit(actorId, "granted", "AccessRequest", req._id);
  return req;
};

// ── Revoke ────────────────────────────────────────────────────────────────────
export const revokeRequest = async (requestId, actorId, actorRole) => {
  const req = await AccessRequest.findById(requestId).populate("tool");
  if (!req) throw new ApiError(404, "Request not found");
  if (!canTransition(req.status, "revoked"))
    throw new ApiError(409, `Cannot revoke a request with status '${req.status}'`);

  const isOwner = req.tool.ownerUser.toString() === actorId.toString();
  if (actorRole !== "admin" && !isOwner)
    throw new ApiError(403, "Only the tool owner or admin can revoke access");

  req.status = "revoked";
  req.revokedAt = new Date();
  appendHistory(req, "revoked", actorId);
  await req.save();
  await writeAudit(actorId, "revoked", "AccessRequest", req._id);
  return req;
};

// ── Renew ─────────────────────────────────────────────────────────────────────
export const renewRequest = async (requestId, actorId, newEndDate) => {
  const req = await AccessRequest.findById(requestId);
  if (!req) throw new ApiError(404, "Request not found");
  if (req.status !== "granted")
    throw new ApiError(409, "Only granted access can be renewed");
  if (new Date(newEndDate) <= new Date())
    throw new ApiError(400, "New end date must be in the future");

  req.endDate = new Date(newEndDate);
  appendHistory(req, "granted", actorId, `Renewed until ${newEndDate}`);
  await req.save();
  await writeAudit(actorId, "renewed", "AccessRequest", req._id, { newEndDate });
  return req;
};
