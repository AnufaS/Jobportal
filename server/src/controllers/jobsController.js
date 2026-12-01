import prisma, { safeProfileSelect } from "../config/prismaClient.js";

const parseId = (raw) => {
  const num = Number.parseInt(raw, 10);
  return Number.isInteger(num) && num > 0 ? num : null;
};

// Get all jobs with optional search & filters
export const getJobs = async (req, res) => {
  const { q, category, location, level, postedById, includeInactive } = req.query;

  const where = {};
  if (includeInactive !== "true") {
    where.isActive = true;
  }
  if (category && category.trim()) {
    where.category = category.trim();
  }
  if (location && location.trim()) {
    where.location = location.trim();
  }
  if (level && level.trim()) {
    where.level = level.trim();
  }
  if (postedById) {
    const ownerId = parseId(postedById);
    if (!ownerId) return res.status(400).json({ error: "Invalid postedById" });
    where.postedById = ownerId;
  }
  if (q && q.trim()) {
    const term = q.trim();
    where.OR = [
      { title: { contains: term } },
      { company: { contains: term } },
      { description: { contains: term } },
      { category: { contains: term } },
      { location: { contains: term } },
    ];
  }

  try {
    const jobs = await prisma.job.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        postedBy: { select: safeProfileSelect },
        _count: { select: { applications: true } },
      },
    });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get job by ID
export const getJobById = async (req, res) => {
  const jobId = parseId(req.params.id);
  if (!jobId) {
    return res.status(400).json({ error: "Invalid job ID" });
  }

  try {
    const job = await prisma.job.findUnique({
      where: { id: jobId },
      include: {
        postedBy: { select: safeProfileSelect },
        _count: { select: { applications: true } },
      },
    });
    if (!job) {
      return res.status(404).json({ error: "Job not found" });
    }
    res.json(job);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Create a new job (Recruiter only)
export const createJob = async (req, res) => {
  const { title, company, category, location, level, description } = req.body;

  if (!title || !title.trim() || !description || !description.trim()) {
    return res.status(400).json({ error: "Title and description are required" });
  }

  try {
    const job = await prisma.job.create({
      data: {
        title: title.trim(),
        company: company?.trim() || null,
        category: category?.trim() || null,
        location: location?.trim() || null,
        level: level?.trim() || null,
        description: description.trim(),
        postedById: req.user.id,
      },
      include: {
        postedBy: { select: safeProfileSelect },
        _count: { select: { applications: true } },
      },
    });
    res.status(201).json(job);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update job details or active status (Recruiter owner only)
export const updateJob = async (req, res) => {
  const jobId = parseId(req.params.id);
  if (!jobId) {
    return res.status(400).json({ error: "Invalid job ID" });
  }

  try {
    const existing = await prisma.job.findUnique({ where: { id: jobId } });
    if (!existing) {
      return res.status(404).json({ error: "Job not found" });
    }
    if (existing.postedById !== req.user.id) {
      return res.status(403).json({ error: "You can only update your own jobs" });
    }

    const { title, company, category, location, level, description, isActive } = req.body;
    const data = {};
    if (title !== undefined) {
      if (!title.trim()) return res.status(400).json({ error: "Title cannot be empty" });
      data.title = title.trim();
    }
    if (company !== undefined) data.company = company?.trim() || null;
    if (category !== undefined) data.category = category?.trim() || null;
    if (location !== undefined) data.location = location?.trim() || null;
    if (level !== undefined) data.level = level?.trim() || null;
    if (description !== undefined) {
      if (!description.trim()) return res.status(400).json({ error: "Description cannot be empty" });
      data.description = description.trim();
    }
    if (typeof isActive === "boolean") data.isActive = isActive;

    const updated = await prisma.job.update({
      where: { id: jobId },
      data,
      include: {
        postedBy: { select: safeProfileSelect },
        _count: { select: { applications: true } },
      },
    });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Delete a job and its applications (Recruiter owner only)
export const deleteJob = async (req, res) => {
  const jobId = parseId(req.params.id);
  if (!jobId) {
    return res.status(400).json({ error: "Invalid job ID" });
  }

  try {
    const existing = await prisma.job.findUnique({ where: { id: jobId } });
    if (!existing) {
      return res.status(404).json({ error: "Job not found" });
    }
    if (existing.postedById !== req.user.id) {
      return res.status(403).json({ error: "You can only delete your own jobs" });
    }

    await prisma.$transaction([
      prisma.application.deleteMany({ where: { jobId } }),
      prisma.job.delete({ where: { id: jobId } }),
    ]);

    res.json({ message: "Job deleted", id: jobId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
