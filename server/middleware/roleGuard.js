import ApiError from "../utils/ApiError.js";

const roleGuard = (...roles) => (req, _res, next) => {
  if (!roles.includes(req.user.role))
    throw new ApiError(403, `Role '${req.user.role}' is not permitted for this action`);
  next();
};

export default roleGuard;
