import asyncHandler from "../utils/asyncHandler.js";
import AuditLog     from "../models/AuditLog.js";
import Tool         from "../models/Tool.js";
import User         from "../models/User.js";

// GET /api/audit-logs  (admin sees all; owner sees entries for their tools)
export const getAuditLogs = asyncHandler(async (req, res) => {
  const { action, actor, person, tool, from, to } = req.query;
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));

  const filter = {};
  if (action) filter.action = action;
  if (actor) filter.actor = actor;

  // Person filter matches either the actor or the subject of the log entry
  if (person) {
    filter.$or = [{ actor: person }, { subject: person }];
  }

  // Owners can only see audit entries for their own tools
  if (req.user.role === "owner") {
    const tools = await Tool.find({ owner: req.user._id, isActive: true }).select("_id");
    const ownedIds = tools.map((t) => t._id.toString());
    if (tool) {
      filter.tool = ownedIds.includes(tool.toString()) ? tool : { $in: [] };
    } else {
      filter.tool = { $in: tools.map((t) => t._id) };
    }
  } else if (tool) {
    filter.tool = tool;
  }

  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(from);
    if (to) {
      // Include the entire "to" calendar day in UTC
      const end = new Date(to);
      if (typeof to === "string" && /^\d{4}-\d{2}-\d{2}$/.test(to)) {
        end.setUTCHours(23, 59, 59, 999);
      }
      filter.createdAt.$lte = end;
    }
  }

  const skip = (page - 1) * limit;
  const [logs, total] = await Promise.all([
    AuditLog.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    AuditLog.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: logs,
    meta: { total, page, pages: Math.max(1, Math.ceil(total / limit)) },
  });
});

// GET /api/audit-logs/filters  (names & ids for filter dropdowns, role-scoped)
export const getAuditFilterOptions = asyncHandler(async (req, res) => {
  const toolQuery = req.user.role === "owner" ? { owner: req.user._id, isActive: true } : { isActive: true };
  const [tools, people] = await Promise.all([
    Tool.find(toolQuery).select("name").sort({ name: 1 }),
    User.find().select("name email role status").sort({ name: 1 }),
  ]);
  res.json({ success: true, data: { tools, people } });
});
