import express from "express";

import {
    scanURL,
    getScanHistory
} from "../controllers/scanController.js";

import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", verifyToken, scanURL);

router.get("/history", verifyToken, getScanHistory);

export default router;