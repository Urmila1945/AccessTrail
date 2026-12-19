import { Router } from "express";
import protect from "../middleware/protect.js";
import { getExpiring, getOverdue } from "../controllers/accessController.js";

const router = Router();
router.use(protect);

router.get("/expiring", getExpiring);
router.get("/overdue", getOverdue);

export default router;
