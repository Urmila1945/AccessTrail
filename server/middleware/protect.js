import jwt       from "jsonwebtoken";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError     from "../utils/ApiError.js";
import User         from "../models/User.js";

// Reloads the user from DB on every request so that:
// - offboarded users are blocked immediately (rule 12)
// - role changes take effect without re-login
const protect = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.token;
  if (!token) throw new ApiError(401, "Not authenticated");

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new ApiError(401, "Session expired — please sign in again");
  }

  const user = await User.findById(decoded.id).select("-passwordHash");
  if (!user) throw new ApiError(401, "Account not found");

  // Block offboarded users immediately (rule 12)
  if (user.status === "offboarded")
    throw new ApiError(401, "This account has been offboarded");

  req.user = user;
  next();
});

export default protect;
