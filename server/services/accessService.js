import AccessRequest from "../models/AccessRequest.js";
import Tool          from "../models/Tool.js";
import ApiError      from "../utils/ApiError.js";
import writeAudit    from "../utils/auditHelper.js";

// ── helpers ───────────────────────────────────────────────────────────────────

const todayUTC = () =>
  new Date(new Date().toISOString().split("T")[0] + "T00:00:00.000Z");

const idOf = (docOrId) => {
  if (!docOrId) return "";
  if (typeof docOrId === "string") return docOrId;
  if (docOrId._id) return String(docOrId._id);
  return String(docOrId);
};

/** Load a request and populate user + tool (with tool.owner populated too). */
const loadRequest = (id) =>
  AccessRequest.findById(id)
    .populate("user",      "name email status")
    .populate({ path: "tool", populate: { path: "owner", select: "name email" } });

// ── createRequest ─────────────────────────────────────────────────────────────

export const createRequest = async (actorUser, body) => {
  const { tool: toolId, reason, endDate } = body;

  // Rule 10: offboarding employees cannot request access
  if (actorUser?.status === "offboarding")
    throw new ApiError(403, "You cannot request access while your offboarding is in progress");

  const tool = await Tool.findById(toolId).populate("owner", "name");
  if (!tool || !tool.isActive) throw new ApiError(404, "Tool not found");

  const ownerId = idOf(tool.owner);
  const actorId = idOf(actorUser);
  if (!ownerId)
    throw new ApiError(409, "This tool does not have an assigned owner yet. Ask an admin to assign one.");

  // Rule 3: owner cannot request access to their own tool
  if (ownerId === actorId)
    throw new ApiError(403, "You cannot request access to a tool you own");

  // Rule 4 (code-level check — DB index is the final guard)
  const duplicate = await AccessRequest.findOne({ user: actorId, tool: toolId, isActive: true });
  if (duplicate) throw new ApiError(409, "You already have active access to this tool");

  const req = await AccessRequest.create({
    user: actorId,
    tool: toolId,
    reason,
    endDate,
  });

  await writeAudit({
    action:  "access_requested",
    actor:   actorUser,
    subject: actorUser,
    tool,
    message: `${actorUser.name} requested access to "${tool.name}"`,
    meta:    { requestId: req._id },
  });

  return req;
};

// ── approveRequest ────────────────────────────────────────────────────────────

export const approveRequest = async (requestId, actorUser) => {
  const req = await loadRequest(requestId);
  if (!req) throw new ApiError(404, "Request not found");
  if (!req.tool) throw new ApiError(404, "The tool for this request no longer exists");
  if (!req.user) throw new ApiError(404, "The requester account no longer exists");
  if (req.status !== "requested")
    throw new ApiError(409, `Cannot approve a request with status "${req.status}"`);

  const actorId = idOf(actorUser);
  const ownerId = idOf(req.tool.owner);

  // Rule 2: cannot decide on your own request
  if (idOf(req.user) === actorId)
    throw new ApiError(403, "You cannot approve your own request");

  // Rule 5: only the tool's owner can approve
  if (!ownerId || ownerId !== actorId)
    throw new ApiError(403, "Only the tool owner can approve this request");

  req.status    = "approved";
  req.decidedBy = actorUser._id;
  await req.save();

  await writeAudit({
    action:  "access_approved",
    actor:   actorUser,
    subject: req.user,
    tool:    req.tool,
    message: `${actorUser.name} approved ${req.user.name}'s request for "${req.tool.name}"`,
    meta:    { requestId: req._id },
  });

  return req;
};

// ── rejectRequest ─────────────────────────────────────────────────────────────

export const rejectRequest = async (requestId, actorUser, rejectionReason) => {
  const req = await loadRequest(requestId);
  if (!req) throw new ApiError(404, "Request not found");
  if (!req.tool) throw new ApiError(404, "The tool for this request no longer exists");
  if (!req.user) throw new ApiError(404, "The requester account no longer exists");
  if (req.status !== "requested" && req.status !== "approved")
    throw new ApiError(409, `Cannot reject a request with status "${req.status}"`);

  const actorId = idOf(actorUser);
  const ownerId = idOf(req.tool.owner);

  // Rule 2
  if (idOf(req.user) === actorId)
    throw new ApiError(403, "You cannot reject your own request");

  // Rule 5
  if (!ownerId || ownerId !== actorId)
    throw new ApiError(403, "Only the tool owner can reject this request");

  // Rule 6: rejection reason is required (also validated by Zod schema)
  if (!rejectionReason?.trim())
    throw new ApiError(400, "A rejection reason is required");

  req.status          = "rejected";
  req.decidedBy       = actorUser._id;
  req.rejectionReason = rejectionReason.trim();
  await req.save();

  await writeAudit({
    action:  "access_rejected",
    actor:   actorUser,
    subject: req.user,
    tool:    req.tool,
    message: `${actorUser.name} rejected ${req.user.name}'s request for "${req.tool.name}"`,
    meta:    { requestId: req._id, rejectionReason: req.rejectionReason },
  });

  return req;
};

// ── grantRequest ──────────────────────────────────────────────────────────────

export const grantRequest = async (requestId, actorUser) => {
  const req = await loadRequest(requestId);
  if (!req) throw new ApiError(404, "Request not found");
  if (!req.tool) throw new ApiError(404, "The tool for this request no longer exists");
  if (!req.user) throw new ApiError(404, "The requester account no longer exists");
  if (req.status !== "approved")
    throw new ApiError(409, `Cannot grant a request with status "${req.status}"`);

  const actorId = idOf(actorUser);
  const ownerId = idOf(req.tool.owner);

  // Rule 2
  if (idOf(req.user) === actorId)
    throw new ApiError(403, "You cannot grant your own request");

  // Rule 5
  if (!ownerId || ownerId !== actorId)
    throw new ApiError(403, "Only the tool owner can grant access");

  // Rule 7: refuse if the requested end date has already passed
  if (req.endDate < todayUTC())
    throw new ApiError(409, "Cannot grant access — the requested end date has already passed");

  req.status    = "granted";
  req.isActive  = true;   // enables the partial unique index
  req.grantedAt = new Date();
  req.decidedBy = actorUser._id;
  await req.save();

  await writeAudit({
    action:  "access_granted",
    actor:   actorUser,
    subject: req.user,
    tool:    req.tool,
    message: `${actorUser.name} granted ${req.user.name} access to "${req.tool.name}"`,
    meta:    { requestId: req._id, endDate: req.endDate },
  });

  return req;
};

// ── revokeRequest ─────────────────────────────────────────────────────────────

export const revokeRequest = async (requestId, actorUser) => {
  const req = await loadRequest(requestId);
  if (!req) throw new ApiError(404, "Request not found");
  if (!req.tool) throw new ApiError(404, "The tool for this request no longer exists");
  if (req.status !== "granted")
    throw new ApiError(409, `Cannot revoke a request with status "${req.status}"`);

  const actorId = idOf(actorUser);
  const ownerId = idOf(req.tool.owner);

  // Rule 5: owner or admin can revoke
  const isOwner = Boolean(ownerId) && ownerId === actorId;
  if (actorUser?.role !== "admin" && !isOwner)
    throw new ApiError(403, "Only the tool owner or an admin can revoke access");

  req.status    = "revoked";
  req.isActive  = false;
  req.revokedAt = new Date();
  await req.save();

  const subjectName = req.user?.name || "user";
  await writeAudit({
    action:  "access_revoked",
    actor:   actorUser,
    subject: req.user || undefined,
    tool:    req.tool,
    message: `${actorUser.name} revoked ${subjectName}'s access to "${req.tool.name}"`,
    meta:    { requestId: req._id },
  });

  return req;
};

// ── renewRequest ──────────────────────────────────────────────────────────────

export const renewRequest = async (requestId, actorUser, newEndDate) => {
  const req = await loadRequest(requestId);
  if (!req) throw new ApiError(404, "Request not found");
  if (!req.tool) throw new ApiError(404, "The tool for this request no longer exists");
  if (!req.user) throw new ApiError(404, "The user account for this access no longer exists");
  if (req.status !== "granted")
    throw new ApiError(409, "Only granted access can be renewed");

  // Rule 10: offboarding employees cannot renew
  if (req.user.status === "offboarding")
    throw new ApiError(403, "Cannot renew access for an employee who is being offboarded");

  const actorId = idOf(actorUser);
  const ownerId = idOf(req.tool.owner);

  // Rule 5: only the tool owner can renew
  if (!ownerId || ownerId !== actorId)
    throw new ApiError(403, "Only the tool owner can renew access");

  const newDate = new Date(newEndDate);

  // Rule 8: new date must be later than the current end date
  if (newDate <= req.endDate)
    throw new ApiError(400, "New end date must be later than the current end date");

  // Rule 1: still cannot exceed 365 days from today
  const max = new Date(todayUTC());
  max.setUTCDate(max.getUTCDate() + 365);
  if (newDate > max)
    throw new ApiError(400, "End date cannot be more than 365 days from today");

  // Record the renewal history
  req.renewals.push({
    previousEndDate: req.endDate,
    newEndDate:      newDate,
    renewedBy:       actorUser._id,
    renewedAt:       new Date(),
  });
  req.endDate = newDate;
  await req.save();

  await writeAudit({
    action:  "access_renewed",
    actor:   actorUser,
    subject: req.user,
    tool:    req.tool,
    message: `${actorUser.name} renewed ${req.user.name}'s access to "${req.tool.name}" until ${newEndDate}`,
    meta:    { requestId: req._id, newEndDate },
  });

  return req;
};
