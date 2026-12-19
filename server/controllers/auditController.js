import asyncHandler from "../utils/asyncHandler.js";
import AuditLog from "../models/AuditLog.js";

export const getAuditLogs = asyncHandler(async (req, res) => {
  const { action, actor, from, to, page = 1, limit = 20 } = req.query;
  const filter = {};

  if (action) filter.action = action;
  if (actor) filter.actor = actor;
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(from);
    if (to) filter.createdAt.$lte = new Date(to);
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [logs, total] = await Promise.all([
    AuditLog.find(filter)
      .populate("actor", "name email role")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    AuditLog.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: logs,
    meta: { total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) },
  });
});
