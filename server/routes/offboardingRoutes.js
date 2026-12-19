import { Router } from "express";
import protect from "../middleware/protect.js";
import roleGuard from "../middleware/roleGuard.js";
import {
  startOffboarding,
  getOffboardings,
  getOffboardingById,
  revokeOffboardingItem,
  completeOffboarding,
} from "../controllers/offboardingController.js";

const router = Router();
router.use(protect);

router.post("/", roleGuard("admin"), startOffboarding);
router.get("/", roleGuard("admin"), getOffboardings);
router.get("/:id", roleGuard("admin"), getOffboardingById);
router.patch("/:id/items/:accessId/revoke", roleGuard("owner", "admin"), revokeOffboardingItem);
router.post("/:id/complete", roleGuard("admin"), completeOffboarding);

export default router;
