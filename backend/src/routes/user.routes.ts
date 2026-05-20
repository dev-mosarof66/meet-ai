import { Router } from "express";
import {
    updateProfile,
    updateAvatar,
    changePassword,
    deleteAccount,
    getUserStats
} from "../controllers/user.controller";
import { isAuthenticated } from "../config/middleware";

const router = Router();

// Secure all user endpoints with authentication middleware
router.use(isAuthenticated);

router.get("/stats", getUserStats);
router.put("/profile", updateProfile);
router.put("/avatar", updateAvatar);
router.put("/change-password", changePassword);
router.delete("/deactivate", deleteAccount);

export default router;
