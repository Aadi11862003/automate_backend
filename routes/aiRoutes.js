// routes/aiRoutes.js
import express from "express";
import { processCommand } from "../controllers/aiController.js";

const router = express.Router();

router.post("/command", processCommand);

export default router;
