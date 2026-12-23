import express from "express";

import {
    registerUser,
    loginUser,
    getMyProfile,
    updateMyProfile,
    changePassword,
    deleteMyAccount
} from "../controllers/authController.js";

import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// Protected routes
router.get("/me", verifyToken, getMyProfile);
router.put("/me", verifyToken, updateMyProfile);
router.put("/change-password", verifyToken, changePassword);
router.delete("/me", verifyToken, deleteMyAccount);

export default router;