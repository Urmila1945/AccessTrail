import bcrypt from "bcryptjs";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import User from "../models/User.js";
import writeAudit from "../utils/auditHelper.js";

export const getUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().select("-passwordHash").sort({ createdAt: -1 });
  res.json({ success: true, data: users });
});

export const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, department } = req.body;
  const exists = await User.findOne({ email });
  if (exists) throw new ApiError(409, "Email already in use");

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash, role, department });

  await writeAudit(req.user._id, "user_created", "User", user._id, { name, email, role });

  res.status(201).json({
    success: true,
    data: { _id: user._id, name: user.name, email: user.email, role: user.role },
    message: "User created",
  });
});

export const deactivateUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    { new: true }
  ).select("-passwordHash");
  if (!user) throw new ApiError(404, "User not found");
  res.json({ success: true, data: user, message: "User deactivated" });
});
