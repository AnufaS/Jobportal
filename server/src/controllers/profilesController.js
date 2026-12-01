import prisma, { safeProfileSelect } from "../config/prismaClient.js";

// Get all profiles (safe fields only, never expose password)
export const getProfiles = async (req, res) => {
  try {
    const profiles = await prisma.profile.findMany({
      select: safeProfileSelect,
    });
    res.json(profiles);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get profile by ID
export const getProfileById = async (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "Invalid profile ID" });
  }

  try {
    const profile = await prisma.profile.findUnique({
      where: { id },
      select: safeProfileSelect,
    });
    if (!profile) {
      return res.status(404).json({ error: "Profile not found" });
    }
    res.json(profile);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update current authenticated user's profile
export const updateMyProfile = async (req, res) => {
  const { name, resumeUrls } = req.body;
  const data = {};

  if (name !== undefined) {
    if (!name.trim()) {
      return res.status(400).json({ error: "Name cannot be empty" });
    }
    data.name = name.trim();
  }
  if (resumeUrls !== undefined) {
    data.resumeUrls = resumeUrls?.trim() || null;
  }

  try {
    const updated = await prisma.profile.update({
      where: { id: req.user.id },
      data,
      select: safeProfileSelect,
    });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
