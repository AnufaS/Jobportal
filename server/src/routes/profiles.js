import express from "express";
import {
  getProfiles,
  getProfileById,
  updateMyProfile,
} from "../controllers/profilesController.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", authenticate, getProfiles);
router.patch("/me", authenticate, updateMyProfile);
router.get("/:id", authenticate, getProfileById);

export default router;
