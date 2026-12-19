import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import Tool from "../models/Tool.js";
import writeAudit from "../utils/auditHelper.js";

export const getTools = asyncHandler(async (_req, res) => {
  const tools = await Tool.find({ isActive: true }).populate("ownerUser", "name email");
  res.json({ success: true, data: tools });
});

export const createTool = asyncHandler(async (req, res) => {
  const tool = await Tool.create(req.body);
  await writeAudit(req.user._id, "tool_created", "Tool", tool._id, { name: tool.name });
  res.status(201).json({ success: true, data: tool, message: "Tool created" });
});

export const updateTool = asyncHandler(async (req, res) => {
  const tool = await Tool.findById(req.params.id);
  if (!tool) throw new ApiError(404, "Tool not found");

  // Only admin or the tool's owner may update
  const isOwner = tool.ownerUser.toString() === req.user._id.toString();
  if (req.user.role !== "admin" && !isOwner)
    throw new ApiError(403, "Only admin or the tool owner can update this tool");

  Object.assign(tool, req.body);
  await tool.save();
  res.json({ success: true, data: tool, message: "Tool updated" });
});
