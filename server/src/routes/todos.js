import { Router } from "express";
import * as c from "../controllers/todos.js";

const router = Router();

router.get("/", c.list);
router.post("/", c.create);

// Specific paths BEFORE "/:id", or Express would treat
// "completed" and "reorder" as an id.
router.delete("/completed", c.removeCompleted);
router.put("/reorder", c.reorder);

router.patch("/:id", c.update);
router.delete("/:id", c.remove);

export default router;