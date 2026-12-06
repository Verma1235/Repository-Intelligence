
import { Router } from "express";
import { getDatabaseStatus } from "../controllers/database.controller.js";

const router = Router();

router.get("/status", getDatabaseStatus);

export default router;
