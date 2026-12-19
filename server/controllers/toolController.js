import asyncHandler from "../utils/asyncHandler.js";
import ApiError     from "../utils/ApiError.js";
import Tool         from "../models/Tool.js";
import User         from "../models/User.js";
import writeAudit   from "../utils/auditHelper.js";

// GET /api/tools
export const getTools = asyncHandler(async (_req, res) => {
  const tools = await Tool.find({ isActive: true })
    .populate("owner", "name email")
    .sort({ name: 1 });
  res.json({ success: true, data: tools });
});

// POST /api/tools  (admin only)
export const createTool = asyncHandler(async (req, res) => {
  const { name, description, owner: ownerId } = req.body;

  // Verify the owner exists and has the owner role
  const ownerUser = await User.findById(ownerId);
  if (!ownerUser || ownerUser.role !== "owner")
    throw new ApiError(400, "Owner must be a user with the owner role");

  const tool = await Tool.create({ name, description, owner: ownerId });

  await writeAudit({
    action:  "tool_created",
    actor:   req.user,
    tool,
    message: `${req.user.name} created tool "${name}"`,
    meta:    { owner: ownerUser.name },
  });

  res.status(201).json({ success: true, data: tool });
});

// PUT /api/tools/:id  (admin or the tool's owner)
export const updateTool = asyncHandler(async (req, res) => {
  const tool = await Tool.findById(req.params.id);
  if (!tool) throw new ApiError(404, "Tool not found");

  const isOwner = Boolean(tool.owner) && tool.owner.toString() === String(req.user?._id || "");
  if (req.user.role !== "admin" && !isOwner)
    throw new ApiError(403, "Only admin or the tool owner can update this tool");

  // If changing owner, verify the new owner has the owner role
  if (req.body.owner) {
    const newOwner = await User.findById(req.body.owner);
    if (!newOwner || newOwner.role !== "owner")
      throw new ApiError(400, "New owner must be a user with the owner role");
  }

  Object.assign(tool, req.body);
  await tool.save();

  await writeAudit({
    action:  "tool_updated",
    actor:   req.user,
    tool,
    message: `${req.user.name} updated tool "${tool.name}"`,
    meta:    req.body,
  });

  res.json({ success: true, data: tool });
});
