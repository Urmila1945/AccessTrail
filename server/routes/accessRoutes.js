import { Router } from "express";
import protect   from "../middleware/protect.js";
import roleGuard from "../middleware/roleGuard.js";
import { getGranted, getExpiring, getOverdue } from "../controllers/accessController.js";

const router = Router();
router.use(protect);

// Owners see their tools; admins see all
router.get("/granted",  roleGuard("owner", "admin"), getGranted);
router.get("/expiring", roleGuard("owner", "admin"), getExpiring);
router.get("/overdue",  roleGuard("owner", "admin"), getOverdue);

export default router;
