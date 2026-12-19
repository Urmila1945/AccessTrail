import asyncHandler  from "../utils/asyncHandler.js";
import AccessRequest from "../models/AccessRequest.js";
import Tool          from "../models/Tool.js";

const scopeToOwner = async (user, filter) => {
  if (user.role === "owner") {
    const tools = await Tool.find({ owner: user._id, isActive: true }).select("_id");
    filter.tool = { $in: tools.map((t) => t._id) };
  }
  return filter;
};

// GET /api/access/granted?filter=all|expiring|overdue  (owner + admin)
export const getGranted = asyncHandler(async (req, res) => {
  const mode = (req.query.filter || "all").toLowerCase();
  const now = new Date();
  const soon = new Date(now.getTime() + 7 * 86_400_000);

  const filter = { status: "granted" };
  if (mode === "expiring") {
    filter.endDate = { $gte: now, $lte: soon };
  } else if (mode === "overdue") {
    filter.endDate = { $lt: now };
  }

  await scopeToOwner(req.user, filter);

  const requests = await AccessRequest.find(filter)
    .populate("user", "name email department status")
    .populate({ path: "tool", select: "name owner", populate: { path: "owner", select: "name" } })
    .sort({ endDate: 1 });

  res.json({ success: true, data: requests });
});

// GET /api/access/expiring?days=7  (owner + admin)
export const getExpiring = asyncHandler(async (req, res) => {
  const days = Math.max(1, parseInt(req.query.days, 10) || 7);
  const now = new Date();
  const cutoff = new Date(now.getTime() + days * 86_400_000);

  const filter = { status: "granted", endDate: { $gte: now, $lte: cutoff } };
  await scopeToOwner(req.user, filter);

  const requests = await AccessRequest.find(filter)
    .populate("user", "name email department status")
    .populate({ path: "tool", select: "name owner", populate: { path: "owner", select: "name" } })
    .sort({ endDate: 1 });

  res.json({ success: true, data: requests });
});

// GET /api/access/overdue  (owner + admin)
export const getOverdue = asyncHandler(async (req, res) => {
  const filter = { status: "granted", endDate: { $lt: new Date() } };
  await scopeToOwner(req.user, filter);

  const requests = await AccessRequest.find(filter)
    .populate("user", "name email department status")
    .populate({ path: "tool", select: "name owner", populate: { path: "owner", select: "name" } })
    .sort({ endDate: 1 });

  res.json({ success: true, data: requests });
});
