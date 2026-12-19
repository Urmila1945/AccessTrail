import asyncHandler  from "../utils/asyncHandler.js";
import AccessRequest  from "../models/AccessRequest.js";
import Tool           from "../models/Tool.js";
import AuditLog       from "../models/AuditLog.js";

// GET /api/dashboard/summary
export const getSummary = asyncHandler(async (req, res) => {
  const { _id: userId, role } = req.user;
  const now  = new Date();
  const soon = new Date(now.getTime() + 7 * 86_400_000);

  let data = {};

  if (role === "employee") {
    const [statuses, expiringSoon, overdue] = await Promise.all([
      AccessRequest.aggregate([
        { $match: { user: userId } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      AccessRequest.countDocuments({ user: userId, status: "granted", endDate: { $gte: now, $lte: soon } }),
      AccessRequest.countDocuments({ user: userId, status: "granted", endDate: { $lt: now } }),
    ]);
    data = { statuses, expiringSoon, overdue };
  }

  if (role === "owner") {
    const tools   = await Tool.find({ owner: userId, isActive: true }).select("_id");
    const toolIds = tools.map((t) => t._id);
    const [pendingApprovals, waitingGrant, grantedCount, expiringSoon, overdue, myRequests] = await Promise.all([
      AccessRequest.countDocuments({ tool: { $in: toolIds }, status: "requested" }),
      AccessRequest.countDocuments({ tool: { $in: toolIds }, status: "approved" }),
      AccessRequest.countDocuments({ tool: { $in: toolIds }, status: "granted" }),
      AccessRequest.countDocuments({ tool: { $in: toolIds }, status: "granted", endDate: { $gte: now, $lte: soon } }),
      AccessRequest.countDocuments({ tool: { $in: toolIds }, status: "granted", endDate: { $lt: now } }),
      AccessRequest.countDocuments({ user: userId, status: "granted" }),
    ]);
    data = { pendingApprovals, waitingGrant, grantedCount, expiringSoon, overdue, myRequests };
  }

  if (role === "admin") {
    const [statuses, expiringSoon, overdue, openOffboardings, recentAudit] = await Promise.all([
      AccessRequest.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      AccessRequest.countDocuments({ status: "granted", endDate: { $gte: now, $lte: soon } }),
      AccessRequest.countDocuments({ status: "granted", endDate: { $lt: now } }),
      (await import("../models/Offboarding.js")).default.countDocuments({ status: "open" }),
      AuditLog.find().sort({ createdAt: -1 }).limit(10),
    ]);
    data = { statuses, expiringSoon, overdue, openOffboardings, recentAudit };
  }

  res.json({ success: true, data });
});
