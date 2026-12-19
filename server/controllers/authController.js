import jwt      from "jsonwebtoken";
import bcrypt   from "bcryptjs";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError     from "../utils/ApiError.js";
import User         from "../models/User.js";
import writeAudit   from "../utils/auditHelper.js";

const isProd = process.env.NODE_ENV === "production";
const COOKIE_OPTS = {
  httpOnly: true,
  secure:   isProd,
  sameSite: isProd ? "none" : "lax",   // "none" required for cross-origin on Render
  maxAge:   7 * 24 * 60 * 60 * 1000,
};

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  // Use the same error for "not found" and "wrong password" to avoid enumeration
  if (!user) throw new ApiError(401, "Invalid email or password");

  // Offboarded users cannot log in
  if (user.status === "offboarded")
    throw new ApiError(401, "This account has been offboarded");

  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) throw new ApiError(401, "Invalid email or password");

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

  res.cookie("token", token, COOKIE_OPTS).json({
    success: true,
    data: {
      _id:        user._id,
      name:       user.name,
      email:      user.email,
      role:       user.role,
      status:     user.status,
      department: user.department,
    },
  });
});

// GET /api/auth/me
export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: req.user });
});

const CLEAR_COOKIE_OPTS = { httpOnly: true, secure: isProd, sameSite: isProd ? "none" : "lax" };

// POST /api/auth/logout
export const logout = asyncHandler(async (_req, res) => {
  res.clearCookie("token", CLEAR_COOKIE_OPTS).json({ success: true, message: "Logged out" });
});

// PATCH /api/auth/password
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  // Re-fetch with passwordHash (protect middleware strips it)
  const user = await User.findById(req.user._id);
  const match = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!match) throw new ApiError(400, "Current password is incorrect");

  user.passwordHash = await bcrypt.hash(newPassword, 10);
  await user.save();

  await writeAudit({
    action:  "password_changed",
    actor:   user,
    message: `${user.name} changed their password`,
  });

  // Invalidate the current session so they must log in again
  res.clearCookie("token", CLEAR_COOKIE_OPTS).json({ success: true, message: "Password changed — please sign in again" });
});
