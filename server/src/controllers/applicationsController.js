import prisma, { safeProfileSelect } from "../config/prismaClient.js";

const VALID_STATUSES = new Set(["PENDING", "ACCEPTED", "REJECTED"]);

const parseId = (raw) => {
  const num = Number.parseInt(raw, 10);
  return Number.isInteger(num) && num > 0 ? num : null;
};

// Get applications scoped to current user (Applicant sees own; Recruiter sees own jobs' applications)
export const getApplications = async (req, res) => {
  try {
    const where =
      req.user.role === "RECRUITER"
        ? { job: { postedById: req.user.id } }
        : { applicantId: req.user.id };

    const applications = await prisma.application.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        job: { include: { postedBy: { select: safeProfileSelect } } },
        applicant: { select: safeProfileSelect },
      },
    });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Create application (Applicant only)
export const createApplication = async (req, res) => {
  const jobId = parseId(req.body.jobId);
  const { resumeUrl, coverLetter } = req.body;

  if (!jobId) {
    return res.status(400).json({ error: "Valid jobId is required" });
  }

  try {
    const job = await prisma.job.findUnique({ where: { id: jobId } });
    if (!job) {
      return res.status(404).json({ error: "Job not found" });
    }
    if (!job.isActive) {
      return res.status(400).json({ error: "This job is no longer accepting applications" });
    }

    const existing = await prisma.application.findFirst({
      where: { jobId, applicantId: req.user.id },
    });
    if (existing) {
      return res.status(409).json({ error: "You have already applied to this job" });
    }

    const application = await prisma.application.create({
      data: {
        jobId,
        applicantId: req.user.id,
        resumeUrl: resumeUrl?.trim() || null,
        coverLetter: coverLetter?.trim() || null,
      },
      include: {
        job: { include: { postedBy: { select: safeProfileSelect } } },
        applicant: { select: safeProfileSelect },
      },
    });

    res.status(201).json(application);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update application status (Recruiter job owner only)
export const updateApplication = async (req, res) => {
  const applicationId = parseId(req.params.id);
  const { status } = req.body;

  if (!applicationId) {
    return res.status(400).json({ error: "Invalid application ID" });
  }
  if (!VALID_STATUSES.has(status)) {
    return res.status(400).json({ error: "Status must be PENDING, ACCEPTED, or REJECTED" });
  }

  try {
    const existing = await prisma.application.findUnique({
      where: { id: applicationId },
      include: { job: true },
    });
    if (!existing) {
      return res.status(404).json({ error: "Application not found" });
    }
    if (existing.job.postedById !== req.user.id) {
      return res.status(403).json({ error: "You can only review applications for your own jobs" });
    }

    const application = await prisma.application.update({
      where: { id: applicationId },
      data: { status },
      include: {
        job: true,
        applicant: { select: safeProfileSelect },
      },
    });
    res.json(application);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Withdraw a pending application (Applicant owner only)
export const deleteApplication = async (req, res) => {
  const applicationId = parseId(req.params.id);
  if (!applicationId) {
    return res.status(400).json({ error: "Invalid application ID" });
  }

  try {
    const existing = await prisma.application.findUnique({ where: { id: applicationId } });
    if (!existing) {
      return res.status(404).json({ error: "Application not found" });
    }
    if (existing.applicantId !== req.user.id) {
      return res.status(403).json({ error: "You can only withdraw your own applications" });
    }
    if (existing.status !== "PENDING") {
      return res.status(400).json({ error: "Only pending applications can be withdrawn" });
    }

    await prisma.application.delete({ where: { id: applicationId } });
    res.json({ message: "Application withdrawn", id: applicationId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
