import { Router } from "express";
import * as actions from "../controllers/applications.js";
const router = Router();
router.route("/").get(actions.list).post(actions.create);
router.get("/stats", actions.stats);
router.route("/:id").put(actions.update).delete(actions.remove);
export default router;
