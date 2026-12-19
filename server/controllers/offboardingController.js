import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import Offboarding from "../models/Offboarding.js";
import AccessRequest from "../models/AccessRequest.js";
import User from "../models/User.js";
import writeAudit from "../utils/auditHelper.js";
import * as svc from "../services/accessService.js";

export const startOffboarding = asyncHandler(async (req, res) => {
  const { employeeId } = req.body;
  if (!employeeId) throw new ApiError(400, "employeeId is required");

  const employee = await User.findById(employeeId);
  if (!employee) throw new ApiError(404, "Employee not found");

  const existing = await Offboarding.findOne({ employee: employeeId, status: "open" });
  if (existing) throw new ApiError(409, "An open offboarding already exists for this employee");

  const offboarding = await Offboarding.create({
    employee: employeeId,
    initiatedBy: req.user._id,
  });

  await writeAudit(req.user._id, "offboarding_started", "Offboarding", offboarding._id, {
    employee: employee.name,
  });

  res.status(201).json({ success: true, data: offboarding, message: "Offboarding started" });
});

export const getOffboardings = asyncHandler(async (_req, res) => {
  const list = await Offboarding.find()
    .populate("employee", "name email department")
    .populate("initiatedBy", "name")
    .sort({ createdAt: -1 });
  res.json({ success: true, data: list });
});

export const getOffboardingById = asyncHandler(async (req, res) => {
  const offboarding = await Offboarding.findById(req.params.id)
    .populate("employee", "name email department")
    .populate("initiatedBy", "name");
  if (!offboarding) throw new ApiError(404, "Offboarding not found");

  // Live list of active granted accesses for this employee
  const activeAccesses = await AccessRequest.find({
    requester: offboarding.employee._id,
    status: "granted",
  }).populate("tool", "name category ownerUser");

  res.json({ success: true, data: { offboarding, activeAccesses } });
});

export const revokeOffboardingItem = asyncHandler(async (req, res) => {
  const { id, accessId } = req.params;
  const offboarding = await Offboarding.findById(id);
  if (!offboarding || offboarding.status !== "open")
    throw new ApiError(404, "Open offboarding not found");

  const request = await svc.revokeRequest(accessId, req.user._id, req.user.role);

  await writeAudit(req.user._id, "item_revoked", "AccessRequest", accessId, {
    offboardingId: id,
  });

  // Auto-complete: check if zero granted accesses remain
  const remaining = await AccessRequest.countDocuments({
    requester: offboarding.employee,
    status: "granted",
  });

  if (remaining === 0) {
    offboarding.status = "completed";
    offboarding.completedAt = new Date();
    await offboarding.save();
    await User.findByIdAndUpdate(offboarding.employee, { isActive: false });
    await writeAudit(req.user._id, "offboarding_completed", "Offboarding", offboarding._id);
  }

  res.json({ success: true, data: request, message: "Item revoked" });
});

export const completeOffboarding = asyncHandler(async (req, res) => {
  const offboarding = await Offboarding.findById(req.params.id);
  if (!offboarding || offboarding.status !== "open")
    throw new ApiError(404, "Open offboarding not found");

  const remaining = await AccessRequest.countDocuments({
    requester: offboarding.employee,
    status: "granted",
  });

  // Force-complete requires a note; normal complete requires zero remaining
  if (remaining > 0) {
    const { note } = req.body;
    if (!note) throw new ApiError(400, "A note is required to force-complete with active accesses");
    offboarding.note = note;
    await writeAudit(req.user._id, "force_completed", "Offboarding", offboarding._id, { note });
  } else {
    await writeAudit(req.user._id, "offboarding_completed", "Offboarding", offboarding._id);
  }

  offboarding.status = "completed";
  offboarding.completedAt = new Date();
  await offboarding.save();
  await User.findByIdAndUpdate(offboarding.employee, { isActive: false });

  res.json({ success: true, data: offboarding, message: "Offboarding completed" });
});
