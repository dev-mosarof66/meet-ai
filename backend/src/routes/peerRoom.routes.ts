import { Router } from "express";
import {
    getAllPeerRooms,
    getPeerRoomById,
    createPeerRoom,
    joinPeerRoom
} from "../controllers/peerRoom.controller";
import { isAuthenticated } from "../config/middleware";
const router = Router();

// Publicly browse active peer rooms
router.get("/", getAllPeerRooms);
router.get("/:id", isAuthenticated, getPeerRoomById);

// Public routes (previously protected)
router.post("/", isAuthenticated, createPeerRoom);
router.put("/:id/join", isAuthenticated, joinPeerRoom);

export default router;
