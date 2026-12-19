import { Router } from "express";
import { getTools, createTool, updateTool } from "../controllers/toolController.js";
import protect from "../middleware/protect.js";
import roleGuard from "../middleware/roleGuard.js";

const router = Router();

router.use(protect);
router.get("/", getTools);
router.post("/", roleGuard("admin"), createTool);
router.put("/:id", roleGuard("admin", "owner"), updateTool);

export default router;
