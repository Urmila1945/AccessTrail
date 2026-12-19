import { Router } from "express";
import protect from "../middleware/protect.js";
import roleGuard from "../middleware/roleGuard.js";
import { getAuditLogs } from "../controllers/auditController.js";

const router = Router();
router.get("/", protect, roleGuard("admin"), getAuditLogs);
export default router;
