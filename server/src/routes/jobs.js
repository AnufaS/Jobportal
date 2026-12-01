import express from "express";
import {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
} from "../controllers/jobsController.js";
import { authenticate, requireRole } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getJobs);
router.get("/:id", getJobById);
router.post("/", authenticate, requireRole("RECRUITER"), createJob);
router.patch("/:id", authenticate, requireRole("RECRUITER"), updateJob);
router.delete("/:id", authenticate, requireRole("RECRUITER"), deleteJob);

export default router;
