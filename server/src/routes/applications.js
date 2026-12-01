import express from "express";
import {
  getApplications,
  createApplication,
  updateApplication,
  deleteApplication,
} from "../controllers/applicationsController.js";
import { authenticate, requireRole } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", authenticate, getApplications);
router.post("/", authenticate, requireRole("APPLICANT"), createApplication);
router.patch("/:id", authenticate, requireRole("RECRUITER"), updateApplication);
router.delete("/:id", authenticate, requireRole("APPLICANT"), deleteApplication);

export default router;
