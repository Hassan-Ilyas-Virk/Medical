import express from "express";
import multer from "multer";
import { processAudio } from "../controllers/deepgramController.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

// Single endpoint: upload audio, transcribe, and analyze (no database)
router.post("/process-audio", upload.single("audio"), processAudio);

export default router;
