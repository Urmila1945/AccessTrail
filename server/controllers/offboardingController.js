import asyncHandler   from "../utils/asyncHandler.js";
import ApiError        from "../utils/ApiError.js";
import Offboarding     from "../models/Offboarding.js";
import AccessRequest   from "../models/AccessRequest.js";
import User            from "../models/User.js";
import Tool            from "../models/Tool.js";
import writeAudit      from "../utils/auditHelper.js";
import * as svc        from "../services/accessService.js";

// POST /api/offboardings  (admin only)
export const startOffboarding = asyncHandler(async (req, res) => {
  const { employeeId, notes } = req.body;

  const employee = await User.findById(employeeId);
  if (!employee) throw new ApiError(404, "Employee not found");

  // Rule 9a: admin cannot offboard themselves
  if (employee._id.toString() === req.user._id.toString())
    throw new ApiError(403, "You cannot start your own offboarding");

  // Rule 9b: cannot offboard someone who still owns tools
  const ownsTools = await Tool.exists({ owner: employeeId, isActive: true });
  if (ownsTools)
    throw new ApiError(409, "Cannot offboard this person — they still own active tools. Reassign the tools first.");

  // Rule 9c: only one open offboarding per employee (also enforced by DB index)
  const existing = await Offboarding.findOne({ employee: employeeId, status: "open" });
  if (existing)
    throw new ApiError(409, "An open offboarding already exists for this employee");

  // Build checklist snapshot from currently granted access
  const grantedAccess = await AccessRequest.find({ user: employeeId, status: "granted" })
    .populate("tool", "name");

  const items = grantedAccess.map((r) => ({
    accessRequest: r._id,
    toolName:      r.tool?.name ?? "Unknown tool",
  }));

  // Mark employee as offboarding
  employee.status = "offboarding";
  await employee.save();

  // Auto-reject all pending requests (rule 9)
  const pending = await AccessRequest.find({
    user:   employeeId,
    status: { $in: ["requested", "approved"] },
  }).populate("tool", "name");

  for (const r of pending) {
    r.status          = "rejected";
    r.rejectionReason = "Auto-rejected: employee offboarding started";
    await r.save();
    await writeAudit({
      action:  "access_rejected",
      actor:   req.user,
      subject: employee,
      tool:    r.tool,
      message: `Auto-rejected ${employee.name}'s request for "${r.tool?.name}" — offboarding started`,
      meta:    { requestId: r._id, autoRejected: true },
    });
  }

  const offboarding = await Offboarding.create({
    employee:  employeeId,
    startedBy: req.user._id,
    items,
    notes:     notes ?? "",
  });

  await writeAudit({
    action:  "offboarding_started",
    actor:   req.user,
    subject: employee,
    message: `${req.user.name} started offboarding for ${employee.name}`,
    meta:    { offboardingId: offboarding._id, itemCount: items.length },
  });

  res.status(201).json({ success: true, data: offboarding });
});

// GET /api/offboardings  (admin only)
export const getOffboardings = asyncHandler(async (_req, res) => {
  const list = await Offboarding.find()
    .populate("employee",  "name email status")
    .populate("startedBy", "name")
    .sort({ createdAt: -1 });
  res.json({ success: true, data: list });
});

// GET /api/offboardings/:id  (admin only)
export const getOffboardingById = asyncHandler(async (req, res) => {
  const offboarding = await Offboarding.findById(req.params.id)
    .populate("employee",  "name email status department")
    .populate("startedBy", "name");
  if (!offboarding) throw new ApiError(404, "Offboarding not found");
  if (!offboarding.employee?._id)
    return res.json({ success: true, data: { offboarding, activeAccess: [] } });

  // Live list of still-granted access (the source of truth for rule 11)
  const activeAccess = await AccessRequest.find({
    user:   offboarding.employee._id,
    status: "granted",
  }).populate({ path: "tool", populate: { path: "owner", select: "name" } });

  res.json({ success: true, data: { offboarding, activeAccess } });
});

// PATCH /api/offboardings/:id/items/:accessId/revoke  (owner | admin)
export const revokeOffboardingItem = asyncHandler(async (req, res) => {
  const { id, accessId } = req.params;

  const offboarding = await Offboarding.findById(id);
  if (!offboarding || offboarding.status !== "open")
    throw new ApiError(404, "Open offboarding not found");

  // Revoke via the service (enforces rule 5 — owner or admin)
  const request = await svc.revokeRequest(accessId, req.user);

  // Update the checklist snapshot item
  const item = offboarding.items.find(
    (i) => i.accessRequest?.toString() === accessId
  );
  if (item) {
    item.revokedAt = new Date();
    item.revokedBy = req.user._id;
    await offboarding.save();
  }

  res.json({ success: true, data: request });
});

// POST /api/offboardings/:id/close  (admin only)
export const closeOffboarding = asyncHandler(async (req, res) => {
  const offboarding = await Offboarding.findById(req.params.id)
    .populate("employee", "name email");
  if (!offboarding || offboarding.status !== "open")
    throw new ApiError(404, "Open offboarding not found");

  const employeeId = offboarding.employee?._id;
  if (!employeeId)
    throw new ApiError(404, "Employee record for this offboarding no longer exists");

  // Rule 11: hard block — check live data, not just the checklist
  const remaining = await AccessRequest.countDocuments({
    user:   employeeId,
    status: "granted",
  });
  if (remaining > 0)
    throw new ApiError(
      409,
      `Cannot close offboarding — ${remaining} access grant${remaining > 1 ? "s are" : " is"} still active. Revoke all access first.`
    );

  offboarding.status   = "closed";
  offboarding.closedAt = new Date();
  await offboarding.save();

  // Rule 12: mark employee as offboarded — their token stops working immediately
  // because protect.js reloads the user on every request
  await User.findByIdAndUpdate(employeeId, { status: "offboarded" });

  await writeAudit({
    action:  "offboarding_closed",
    actor:   req.user,
    subject: offboarding.employee,
    message: `${req.user.name} closed offboarding for ${offboarding.employee.name}`,
    meta:    { offboardingId: offboarding._id },
  });

  res.json({ success: true, data: offboarding });
});
