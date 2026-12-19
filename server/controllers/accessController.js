import asyncHandler from "../utils/asyncHandler.js";
import AccessRequest from "../models/AccessRequest.js";

export const getExpiring = asyncHandler(async (req, res) => {
  const days = parseInt(req.query.days) || 7;
  const now = new Date();
  const cutoff = new Date(now.getTime() + days * 86_400_000);

  const requests = await AccessRequest.find({
    status: "granted",
    endDate: { $gte: now, $lte: cutoff },
  })
    .populate("requester", "name email")
    .populate("tool", "name category ownerUser")
    .sort({ endDate: 1 });

  res.json({ success: true, data: requests });
});

export const getOverdue = asyncHandler(async (_req, res) => {
  const requests = await AccessRequest.find({
    status: "granted",
    endDate: { $lt: new Date() },
  })
    .populate("requester", "name email")
    .populate("tool", "name category ownerUser")
    .sort({ endDate: 1 });

  res.json({ success: true, data: requests });
});
