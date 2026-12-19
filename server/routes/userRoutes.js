import { Router } from "express";
import { getUsers, createUser, deactivateUser } from "../controllers/userController.js";
import protect from "../middleware/protect.js";
import roleGuard from "../middleware/roleGuard.js";

const router = Router();

router.use(protect);
router.get("/", roleGuard("admin"), getUsers);
router.post("/", roleGuard("admin"), createUser);
router.patch("/:id/deactivate", roleGuard("admin"), deactivateUser);

export default router;
