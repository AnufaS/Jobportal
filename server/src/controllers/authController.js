import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma, { safeProfileSelect } from "../config/prismaClient.js";
import { JWT_SECRET } from "../middleware/authMiddleware.js";

const VALID_ROLES = new Set(["APPLICANT", "RECRUITER"]);

export const register = async (req, res) => {
  const { name, email, password, role = "APPLICANT" } = req.body;

  if (!name || !name.trim() || !email || !email.trim() || !password) {
    return res.status(400).json({ error: "Name, email, and password are required" });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters" });
  }
  if (!VALID_ROLES.has(role)) {
    return res.status(400).json({ error: "Role must be APPLICANT or RECRUITER" });
  }

  const normalizedEmail = email.trim().toLowerCase();

  try {
    const existing = await prisma.profile.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return res.status(400).json({ error: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const profile = await prisma.profile.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        role,
      },
      select: safeProfileSelect,
    });

    const token = jwt.sign(
      { id: profile.id, email: profile.email, role: profile.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({ ...profile, token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const normalizedEmail = email.trim().toLowerCase();

  try {
    const profile = await prisma.profile.findUnique({ where: { email: normalizedEmail } });
    if (!profile) {
      return res.status(404).json({ error: "User not found" });
    }

    const isValid = await bcrypt.compare(password, profile.password);
    if (!isValid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: profile.id, email: profile.email, role: profile.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      id: profile.id,
      name: profile.name,
      email: profile.email,
      role: profile.role,
      resumeUrls: profile.resumeUrls,
      token,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getCurrentUser = async (req, res) => {
  try {
    const profile = await prisma.profile.findUnique({
      where: { id: req.user.id },
      select: safeProfileSelect,
    });
    if (!profile) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(profile);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
