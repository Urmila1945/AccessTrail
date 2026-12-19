import { Router } from "express";
import protect   from "../middleware/protect.js";
import roleGuard from "../middleware/roleGuard.js";
import validate  from "../middleware/validate.js";
import { auditQuerySchema } from "../validation/schemas.js";
import { getAuditLogs, getAuditFilterOptions } from "../controllers/auditController.js";

const router = Router();

// Admin sees all; owner sees their tools' entries (enforced in controller)
router.get("/filters", protect, roleGuard("admin", "owner"), getAuditFilterOptions);
router.get(
  "/",
  protect,
  roleGuard("admin", "owner"),
  validate(auditQuerySchema, "query"),
  getAuditLogs
);

export default router;
