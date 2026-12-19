import { Router } from "express";
import protect from "../middleware/protect.js";
import roleGuard from "../middleware/roleGuard.js";
import {
  createRequest,
  getMyRequests,
  getPendingApprovals,
  getRequestById,
  approveRequest,
  rejectRequest,
  grantRequest,
  revokeRequest,
  renewRequest,
} from "../controllers/requestController.js";

const router = Router();
router.use(protect);

router.post("/", roleGuard("employee"), createRequest);
router.get("/mine", getMyRequests);
router.get("/pending-approval", roleGuard("owner", "admin"), getPendingApprovals);
router.get("/:id", getRequestById);
router.patch("/:id/approve", roleGuard("owner", "admin"), approveRequest);
router.patch("/:id/reject", roleGuard("owner", "admin"), rejectRequest);
router.patch("/:id/grant", roleGuard("owner", "admin"), grantRequest);
router.patch("/:id/revoke", roleGuard("owner", "admin"), revokeRequest);
router.patch("/:id/renew", renewRequest);

export default router;
