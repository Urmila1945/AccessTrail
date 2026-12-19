import { Router }    from "express";
import rateLimit     from "express-rate-limit";
import { login, me, logout, changePassword } from "../controllers/authController.js";
import protect       from "../middleware/protect.js";
import validate      from "../middleware/validate.js";
import { loginSchema, changePasswordSchema } from "../validation/schemas.js";

// Stricter rate limit only for login — 10 attempts per 15 min per IP
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: { message: "Too many login attempts — try again in 15 minutes", details: [] } },
});

const router = Router();

router.post("/login",    loginLimiter, validate(loginSchema), login);
router.get("/me",        protect, me);
router.post("/logout",   protect, logout);
router.patch("/password", protect, validate(changePasswordSchema), changePassword);

export default router;
