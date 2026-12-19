import { Router } from "express";
import protect    from "../middleware/protect.js";
import roleGuard  from "../middleware/roleGuard.js";
import validate   from "../middleware/validate.js";
import { createUserSchema, updateUserSchema } from "../validation/schemas.js";
import { getUsers, createUser, updateUser, deactivateUser } from "../controllers/userController.js";

const router = Router();
router.use(protect);

router.get("/",                    roleGuard("admin"), getUsers);
router.post("/",                   roleGuard("admin"), validate(createUserSchema), createUser);
router.patch("/:id",               roleGuard("admin"), validate(updateUserSchema), updateUser);
router.patch("/:id/deactivate",    roleGuard("admin"), deactivateUser);

export default router;
