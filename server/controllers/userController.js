import bcrypt     from "bcryptjs";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError     from "../utils/ApiError.js";
import User         from "../models/User.js";
import Tool         from "../models/Tool.js";
import writeAudit   from "../utils/auditHelper.js";

// GET /api/users
export const getUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().select("-passwordHash").sort({ createdAt: -1 });
  res.json({ success: true, data: users });
});

// POST /api/users
export const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, department } = req.body;

  const exists = await User.findOne({ email });
  if (exists) throw new ApiError(409, "Email is already in use");

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash, role, department });

  await writeAudit({
    action:  "user_created",
    actor:   req.user,
    subject: user,
    message: `${req.user.name} created user ${name} with role ${role}`,
    meta:    { email, role },
  });

  res.status(201).json({
    success: true,
    data: { _id: user._id, name: user.name, email: user.email, role: user.role, status: user.status },
  });
});

// PATCH /api/users/:id
export const updateUser = asyncHandler(async (req, res) => {
  const { name, role, department } = req.body;
  const target = await User.findById(req.params.id);
  if (!target) throw new ApiError(404, "User not found");

  // Rule 14a: admin cannot change their own role
  if (role && target._id.toString() === req.user._id.toString())
    throw new ApiError(403, "You cannot change your own role");

  // Rule 14b: cannot lower to employee while the person owns tools
  if (role === "employee" && target.role === "owner") {
    const ownsTools = await Tool.exists({ owner: target._id, isActive: true });
    if (ownsTools)
      throw new ApiError(409, "Cannot change role to employee while this person owns active tools");
  }

  if (name)       target.name       = name;
  if (role)       target.role       = role;
  if (department !== undefined) target.department = department;
  await target.save();

  await writeAudit({
    action:  "user_updated",
    actor:   req.user,
    subject: target,
    message: `${req.user.name} updated user ${target.name}`,
    meta:    req.body,
  });

  res.json({
    success: true,
    data: {
      _id: target._id,
      name: target.name,
      email: target.email,
      role: target.role,
      status: target.status,
      department: target.department,
    },
  });
});

// PATCH /api/users/:id/deactivate  (kept for backward compat)
export const deactivateUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { status: "offboarded" },
    { new: true }
  ).select("-passwordHash");
  if (!user) throw new ApiError(404, "User not found");

  await writeAudit({
    action:  "user_deactivated",
    actor:   req.user,
    subject: user,
    message: `${req.user.name} deactivated ${user.name}`,
  });

  res.json({ success: true, data: user });
});
