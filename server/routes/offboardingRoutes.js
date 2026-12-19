import { Router } from "express";
import protect from "../middleware/protect.js";
import roleGuard from "../middleware/roleGuard.js";
import validate from "../middleware/validate.js";
import { startOffboardingSchema } from "../validation/schemas.js";
import {
  startOffboarding,
  getOffboardings,
  getOffboardingById,
  revokeOffboardingItem,
  closeOffboarding,
} from "../controllers/offboardingController.js";

const router = Router();
router.use(protect);

router.post("/",                              roleGuard("admin"), validate(startOffboardingSchema), startOffboarding);
router.get("/",                               roleGuard("admin"), getOffboardings);
router.get("/:id",                            roleGuard("admin"), getOffboardingById);
router.patch("/:id/items/:accessId/revoke",   roleGuard("owner", "admin"), revokeOffboardingItem);
router.post("/:id/close",                     roleGuard("admin"), closeOffboarding);

export default router;
