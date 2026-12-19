import { Router } from "express";
import protect    from "../middleware/protect.js";
import roleGuard  from "../middleware/roleGuard.js";
import validate   from "../middleware/validate.js";
import { createToolSchema, updateToolSchema } from "../validation/schemas.js";
import { getTools, createTool, updateTool } from "../controllers/toolController.js";

const router = Router();
router.use(protect);

router.get("/",     getTools);
router.post("/",    roleGuard("admin"), validate(createToolSchema), createTool);
router.put("/:id",  roleGuard("admin", "owner"), validate(updateToolSchema), updateTool);

export default router;
