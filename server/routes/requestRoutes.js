import { Router } from "express";
import protect   from "../middleware/protect.js";
import roleGuard from "../middleware/roleGuard.js";
import validate  from "../middleware/validate.js";
import { createRequestSchema, rejectSchema, renewSchema } from "../validation/schemas.js";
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

// All authenticated roles can request access to tools they don't own (rule 3 enforced in service)
router.post("/",                  roleGuard("employee", "owner", "admin"), validate(createRequestSchema), createRequest);
router.get("/mine",               getMyRequests);
router.get("/pending-approval",   roleGuard("owner", "admin"), getPendingApprovals);
router.get("/:id",                getRequestById);
router.patch("/:id/approve",      roleGuard("owner", "admin"), approveRequest);
router.patch("/:id/reject",       roleGuard("owner", "admin"), validate(rejectSchema), rejectRequest);
router.patch("/:id/grant",        roleGuard("owner", "admin"), grantRequest);
router.patch("/:id/revoke",       roleGuard("owner", "admin"), revokeRequest);
// Renew: only tool owner can renew (enforced in service), but admin may also call it
router.patch("/:id/renew",        roleGuard("owner", "admin"), validate(renewSchema), renewRequest);

export default router;
